import React from 'react';

interface IconProps {
  className?: string;
}

export const ManaGemIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M12 2L20 9.5L12 22L4 9.5L12 2Z"
      fill="#0284c7"
      stroke="#0c1929"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M12 4.4L17.6 9.5L12 19L6.4 9.5L12 4.4Z" fill="#38bdf8" />
    <path d="M12 4.4L15 9.5L12 11.2L9 9.5L12 4.4Z" fill="#bae6fd" opacity="0.85" />
  </svg>
);

export const SwordIcon: React.FC<IconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M19.5 4.5L14 6L6.5 13.5L4.5 11.5L3 13L6.5 16.5L4 19L5 20L7.5 17.5L11 21L12.5 19.5L10.5 17.5L18 10L19.5 4.5Z"
      fill="#fbbf24"
      stroke="#1c1917"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const HeartDropIcon: React.FC<IconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M12 21C12 21 4.5 15.6 4.5 9.8C4.5 6.8 6.8 4.5 9.5 4.5C11 4.5 12 5.4 12 6.2C12 5.4 13 4.5 14.5 4.5C17.2 4.5 19.5 6.8 19.5 9.8C19.5 15.6 12 21 12 21Z"
      fill="#ef4444"
      stroke="#1f1114"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M8.3 8.2C7.4 8.7 7 9.7 7.3 10.7" stroke="#fecaca" strokeWidth="1.4" strokeLinecap="round" fill="none" />
  </svg>
);

export const TauntShieldIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M12 2.5L20 5.8V11.8C20 16.9 16.6 20.6 12 22C7.4 20.6 4 16.9 4 11.8V5.8L12 2.5Z"
      fill="#d97706"
      stroke="#1c140c"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M12 5.2L17.4 7.4V11.7C17.4 15.3 15.1 18.1 12 19.3C8.9 18.1 6.6 15.3 6.6 11.7V7.4L12 5.2Z"
      fill="#fbbf24"
    />
    <path d="M12 7.5V16.8M8.8 11.5H15.2" stroke="#78350f" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const ChargeBoltIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M13.5 2L5 13.5H11.5L10.5 22L19 10.5H12.5L13.5 2Z"
      fill="#22c55e"
      stroke="#091a10"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
  </svg>
);

export const BattlecryIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M12 2L14.5 8.5L21 9.5L16 14L17.5 21L12 17.5L6.5 21L8 14L3 9.5L9.5 8.5L12 2Z"
      fill="#38bdf8"
      stroke="#0c1929"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const DeathrattleIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M12 3C7.6 3 4.5 6.1 4.5 10.2C4.5 12.8 5.8 14.9 7.8 16.1V19.5H16.2V16.1C18.2 14.9 19.5 12.8 19.5 10.2C19.5 6.1 16.4 3 12 3Z"
      fill="#c4b5fd"
      stroke="#1e1333"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <circle cx="9.3" cy="10.8" r="1.5" fill="#1e1333" />
    <circle cx="14.7" cy="10.8" r="1.5" fill="#1e1333" />
    <path d="M10.5 16.5V19.2M13.5 16.5V19.2" stroke="#1e1333" strokeWidth="1.4" />
  </svg>
);

export const SleepZzzIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 28 24" className={className} aria-hidden="true">
    <text
      x="2"
      y="18"
      fill="#cbd5e1"
      stroke="#0f172a"
      strokeWidth="2.5"
      paintOrder="stroke fill"
      fontSize="12"
      fontWeight="800"
      fontFamily="JetBrains Mono, monospace"
    >
      Z
    </text>
    <text
      x="11"
      y="13"
      fill="#94a3b8"
      stroke="#0f172a"
      strokeWidth="2.2"
      paintOrder="stroke fill"
      fontSize="9.5"
      fontWeight="800"
      fontFamily="JetBrains Mono, monospace"
    >
      z
    </text>
    <text
      x="18.5"
      y="9"
      fill="#64748b"
      stroke="#0f172a"
      strokeWidth="2"
      paintOrder="stroke fill"
      fontSize="7.5"
      fontWeight="800"
      fontFamily="JetBrains Mono, monospace"
    >
      z
    </text>
  </svg>
);

export const DeckStackIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="6" y="3" width="13" height="16" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
    <rect x="4" y="6" width="13" height="16" rx="2" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
    <path d="M10.5 11L13 14L10.5 17L8 14L10.5 11Z" fill="#f59e0b" />
  </svg>
);

export const GraveyardIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M6 20V11C6 7.5 8.7 5 12 5C15.3 5 18 7.5 18 11V20H6Z"
      fill="#1e293b"
      stroke="#94a3b8"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M4 20H20" stroke="#cbd5e1" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M12 8.5V14.5M9.5 11H14.5" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const AshcrownEmblem: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="crownGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fde68a" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
      <linearGradient id="crystalBlue" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7dd3fc" />
        <stop offset="100%" stopColor="#0369a1" />
      </linearGradient>
    </defs>
    <path
      d="M32 6L54 18V36C54 48 44.5 55.8 32 60C19.5 55.8 10 48 10 36V18L32 6Z"
      fill="#111622"
      stroke="url(#crownGold)"
      strokeWidth="2.5"
    />
    <path
      d="M18 37L21 22L28 29L32 17L36 29L43 22L46 37H18Z"
      fill="url(#crownGold)"
      stroke="#1c140c"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M32 39L37 46L32 53L27 46L32 39Z" fill="url(#crystalBlue)" stroke="#0c1929" strokeWidth="1.4" />
  </svg>
);
