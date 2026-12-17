import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { RoomManager, normalizeRoomCode } from './src/game/multiplayerRoom.ts';
import type { ClientWsMessage, ServerWsMessage } from './src/game/multiplayerTypes.ts';
import type { PlayerId } from './src/game/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const MAX_WS_PAYLOAD = 16 * 1024;
const DISCONNECT_FORFEIT_MS = 45_000;

interface SocketSession {
  roomCode: string;
  seat: PlayerId;
  token: string;
  alive: boolean;
}

const roomManager = new RoomManager();
const socketSessions = new Map<WebSocket, SocketSession>();
// roomCode -> seat -> WebSocket
const roomSockets = new Map<string, Partial<Record<PlayerId, WebSocket>>>();
// `${roomCode}:${seat}` -> timeout
const disconnectTimers = new Map<string, ReturnType<typeof setTimeout>>();

function sendJson(ws: WebSocket | undefined, payload: ServerWsMessage): void {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify(payload));
}

function clearDisconnectTimer(code: string, seat: PlayerId): void {
  const key = `${code}:${seat}`;
  const timer = disconnectTimers.get(key);
  if (timer) {
    clearTimeout(timer);
    disconnectTimers.delete(key);
  }
}

function attachSocketToRoom(ws: WebSocket, code: string, seat: PlayerId, token: string): void {
  clearDisconnectTimer(code, seat);
  const existingMap = roomSockets.get(code) ?? {};
  const previousWs = existingMap[seat];
  if (previousWs && previousWs !== ws) {
    socketSessions.delete(previousWs);
    try {
      previousWs.close(4001, 'Replaced by reconnected session');
    } catch {
      // ignore
    }
  }
  existingMap[seat] = ws;
  roomSockets.set(code, existingMap);
  socketSessions.set(ws, { roomCode: code, seat, token, alive: true });
}

function broadcastRoomState(code: string): void {
  const sockets = roomSockets.get(code);
  if (!sockets) return;
  for (const seat of ['player', 'ai'] as const) {
    const ws = sockets[seat];
    if (!ws) continue;
    const view = roomManager.getRoomView(code, seat);
    if (view) {
      sendJson(ws, { type: 'match_state', room: view });
    }
  }
}

function detachSocket(ws: WebSocket, intentionalLeave: boolean): void {
  const session = socketSessions.get(ws);
  if (!session) return;
  socketSessions.delete(ws);

  const { roomCode, seat } = session;
  const sockets = roomSockets.get(roomCode);
  if (sockets && sockets[seat] === ws) {
    delete sockets[seat];
    if (!sockets.player && !sockets.ai) {
      roomSockets.delete(roomCode);
    }
  }

  if (intentionalLeave) {
    clearDisconnectTimer(roomCode, seat);
    const result = roomManager.leaveRoom(roomCode, seat);
    if (result.roomClosed) {
      const remaining = roomSockets.get(roomCode);
      if (remaining) {
        for (const s of ['player', 'ai'] as const) {
          if (remaining[s]) {
            sendJson(remaining[s], {
              type: 'room_closed',
              reason: seat === 'player' ? 'host_left' : 'opponent_left',
            });
            socketSessions.delete(remaining[s]!);
          }
        }
        roomSockets.delete(roomCode);
      }
    } else {
      broadcastRoomState(roomCode);
    }
    return;
  }

  // Unexpected network disconnect: keep room alive briefly so player can auto-rejoin
  const room = roomManager.markDisconnected(roomCode, seat);
  if (!room) return;
  broadcastRoomState(roomCode);

  clearDisconnectTimer(roomCode, seat);
  const key = `${roomCode}:${seat}`;
  const timer = setTimeout(() => {
    disconnectTimers.delete(key);
    const currentRoom = roomManager.getRoom(roomCode);
    if (!currentRoom) return;
    const seatRec = currentRoom.seats[seat];
    if (!seatRec || seatRec.connected) return;

    if (currentRoom.status === 'waiting') {
      roomManager.deleteRoom(roomCode);
      roomSockets.delete(roomCode);
      return;
    }

    if (currentRoom.status === 'playing') {
      roomManager.handleSurrender(roomCode, seat, 'disconnect');
      broadcastRoomState(roomCode);
    }
  }, DISCONNECT_FORFEIT_MS);
  disconnectTimers.set(key, timer);
}

function handleClientMessage(ws: WebSocket, raw: string): void {
  let msg: ClientWsMessage;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || typeof parsed.type !== 'string') {
      return;
    }
    msg = parsed as ClientWsMessage;
  } catch {
    sendJson(ws, { type: 'action_error', code: 'invalid_action', message: 'Malformed message.' });
    return;
  }

  if (msg.type === 'ping') {
    const sess = socketSessions.get(ws);
    if (sess) sess.alive = true;
    sendJson(ws, { type: 'pong' });
    return;
  }

  if (msg.type === 'create_room') {
    detachSocket(ws, true);
    const created = roomManager.createRoom(msg.playerName);
    if (!created.ok) {
      sendJson(ws, { type: 'action_error', code: created.code, message: created.message });
      return;
    }
    const { code, token, seat } = created.data;
    attachSocketToRoom(ws, code, seat, token);
    const view = roomManager.getRoomView(code, seat);
    if (view) {
      sendJson(ws, { type: 'room_created', token, room: view });
    }
    return;
  }

  if (msg.type === 'join_room') {
    detachSocket(ws, true);
    const joined = roomManager.joinRoom(msg.code, msg.playerName);
    if (!joined.ok) {
      sendJson(ws, { type: 'action_error', code: joined.code, message: joined.message });
      return;
    }
    const { code, token, seat } = joined.data;
    attachSocketToRoom(ws, code, seat, token);
    const view = roomManager.getRoomView(code, seat);
    if (view) {
      sendJson(ws, { type: 'room_joined', token, room: view });
    }
    // Notify host that guest joined and match started
    const hostWs = roomSockets.get(code)?.player;
    const hostView = roomManager.getRoomView(code, 'player');
    if (hostWs && hostView) {
      sendJson(hostWs, { type: 'match_state', room: hostView });
    }
    return;
  }

  if (msg.type === 'rejoin_room') {
    const rejoined = roomManager.rejoinRoom(msg.code, msg.token);
    if (!rejoined.ok) {
      sendJson(ws, { type: 'action_error', code: rejoined.code, message: rejoined.message });
      return;
    }
    const { code, seat } = rejoined.data;
    attachSocketToRoom(ws, code, seat, msg.token);
    broadcastRoomState(code);
    return;
  }

  const session = socketSessions.get(ws);
  if (!session) {
    sendJson(ws, {
      type: 'action_error',
      code: 'not_in_room',
      message: 'You are not connected to an active battle room.',
    });
    return;
  }

  if (msg.type === 'leave_room') {
    detachSocket(ws, true);
    return;
  }

  if (msg.type === 'play_card') {
    const res = roomManager.handlePlayCard(session.roomCode, session.seat, msg.cardUid, msg.target);
    if (!res.ok) {
      sendJson(ws, { type: 'action_error', code: res.code, message: res.message });
      return;
    }
    broadcastRoomState(session.roomCode);
    return;
  }

  if (msg.type === 'attack') {
    const res = roomManager.handleAttack(session.roomCode, session.seat, msg.attackerUid, msg.target);
    if (!res.ok) {
      sendJson(ws, { type: 'action_error', code: res.code, message: res.message });
      return;
    }
    broadcastRoomState(session.roomCode);
    return;
  }

  if (msg.type === 'end_turn') {
    const res = roomManager.handleEndTurn(session.roomCode, session.seat);
    if (!res.ok) {
      sendJson(ws, { type: 'action_error', code: res.code, message: res.message });
      return;
    }
    broadcastRoomState(session.roomCode);
    return;
  }

  if (msg.type === 'surrender') {
    const res = roomManager.handleSurrender(session.roomCode, session.seat, 'surrender');
    if (!res.ok) {
      sendJson(ws, { type: 'action_error', code: res.code, message: res.message });
      return;
    }
    broadcastRoomState(session.roomCode);
    return;
  }

  if (msg.type === 'rematch') {
    const res = roomManager.handleRematch(session.roomCode, session.seat);
    if (!res.ok) {
      sendJson(ws, { type: 'action_error', code: res.code, message: res.message });
      return;
    }
    if (res.data.swappedSeats) {
      // Swap socket seat bindings to match swapped canonical seats
      const sockets = roomSockets.get(session.roomCode);
      if (sockets) {
        const prevPlayerWs = sockets.player;
        const prevAiWs = sockets.ai;
        sockets.player = prevAiWs;
        sockets.ai = prevPlayerWs;
        if (sockets.player) {
          const s = socketSessions.get(sockets.player);
          if (s) s.seat = 'player';
        }
        if (sockets.ai) {
          const s = socketSessions.get(sockets.ai);
          if (s) s.seat = 'ai';
        }
      }
    }
    broadcastRoomState(session.roomCode);
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: roomManager.getRoomCount() });
  });

  app.get('/api/rooms/:code', (req, res) => {
    const normalized = normalizeRoomCode(req.params.code);
    if (!normalized) {
      res.json({ exists: false, joinable: false });
      return;
    }
    res.json(roomManager.peekRoom(normalized));
  });

  const server = http.createServer(app);

  // WebSocket server mounted strictly on /ws via manual upgrade routing
  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_WS_PAYLOAD });

  wss.on('connection', (ws: WebSocket) => {
    ws.on('message', (data) => {
      handleClientMessage(ws, data.toString());
    });
    ws.on('close', () => {
      detachSocket(ws, false);
    });
    ws.on('error', () => {
      detachSocket(ws, false);
    });
  });

  server.on('upgrade', (request, socket, head) => {
    const urlPath = (request.url ?? '').split('?')[0];
    if (urlPath === '/ws') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
      return;
    }
    // Reject unknown upgrade requests cleanly when HMR is disabled
    if (process.env.DISABLE_HMR === 'true') {
      socket.destroy();
    }
  });

  // Periodic stale room cleanup
  setInterval(() => {
    const removed = roomManager.cleanupExpired();
    for (const code of removed) {
      roomSockets.delete(code);
    }
  }, 60_000);

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Ashcrown server listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'prod' : 'dev'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Ashcrown server:', err);
  process.exit(1);
});
