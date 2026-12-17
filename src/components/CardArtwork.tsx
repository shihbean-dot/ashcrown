import React from 'react';

interface CardArtworkProps {
  cardId: string;
  className?: string;
}

/**
 * Cohesive dark-fantasy SVG illustration suite for every card in the 17-card database.
 * Designed with dark silhouettes, layered radial lighting, and crisp iconic shapes so
 * cards remain unmistakable at both hand and board scales.
 */
export const CardArtwork: React.FC<CardArtworkProps> = ({ cardId, className = 'w-full h-full' }) => {
  switch (cardId) {
    case 'goblin_scout':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-gs" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#14532d" />
              <stop offset="100%" stopColor="#09120e" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-gs)" />
          {/* Speed streaks */}
          <path d="M8 24H42M4 38H34M12 56H38" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
          {/* Goblin hooded silhouette + pointed ears */}
          <path d="M36 30L52 36L46 44Z" fill="#22c55e" stroke="#052e16" strokeWidth="1.5" />
          <path d="M84 30L68 36L74 44Z" fill="#22c55e" stroke="#052e16" strokeWidth="1.5" />
          <circle cx="60" cy="40" r="14" fill="#16a34a" stroke="#052e16" strokeWidth="2" />
          <path d="M44 40C44 26 52 20 60 20C68 20 76 26 76 40C72 32 48 32 44 40Z" fill="#1f2937" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="55" cy="40" r="2.2" fill="#fef08a" />
          <circle cx="65" cy="40" r="2.2" fill="#fef08a" />
          {/* Twin daggers */}
          <path d="M74 52L102 28L82 58Z" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.5" />
          <path d="M46 56L26 72L42 66Z" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.5" />
          <path d="M45 55H75L80 78H40Z" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
        </svg>
      );

    case 'shieldbearer':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-sb" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#78350f" />
              <stop offset="100%" stopColor="#120e0a" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-sb)" />
          {/* Tower shield */}
          <path
            d="M60 10L90 20V46C90 62 77 72 60 77C43 72 30 62 30 46V20L60 10Z"
            fill="#475569"
            stroke="#f59e0b"
            strokeWidth="3"
          />
          <path
            d="M60 17L82 24.5V45.5C82 57.5 72.5 65.5 60 69.5C47.5 65.5 38 57.5 38 45.5V24.5L60 17Z"
            fill="#1e293b"
          />
          <path d="M60 22V64M44 41H76" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="60" cy="41" r="6" fill="#f59e0b" stroke="#1e293b" strokeWidth="2" />
        </svg>
      );

    case 'arcane_bolt':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-ab" cx="55%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#0369a1" />
              <stop offset="100%" stopColor="#07111e" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-ab)" />
          <circle cx="64" cy="42" r="28" fill="#38bdf8" opacity="0.18" />
          <path
            d="M16 64L56 36L46 28L102 18L68 48L78 56L16 64Z"
            fill="#38bdf8"
            stroke="#e0f2fe"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M34 54L86 24" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
          <circle cx="92" cy="22" r="4" fill="#ffffff" />
          <circle cx="32" cy="24" r="2" fill="#7dd3fc" />
          <circle cx="96" cy="60" r="2.2" fill="#7dd3fc" />
        </svg>
      );

    case 'field_medic':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-fm" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#065f46" />
              <stop offset="100%" stopColor="#071411" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-fm)" />
          {/* Radiant halo */}
          <circle cx="60" cy="42" r="26" fill="#34d399" opacity="0.2" />
          {/* Alchemical Chalice / Cross */}
          <rect x="52" y="16" width="16" height="52" rx="3" fill="#ecfdf5" stroke="#064e3b" strokeWidth="2" />
          <rect x="34" y="34" width="52" height="16" rx="3" fill="#ecfdf5" stroke="#064e3b" strokeWidth="2" />
          <circle cx="60" cy="42" r="7" fill="#10b981" />
          <path d="M24 22L28 26M96 22L92 26M24 62L28 58M96 62L92 58" stroke="#6ee7b7" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'loot_hoarder':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-lh" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#4c1d95" />
              <stop offset="100%" stopColor="#0f0a1a" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-lh)" />
          {/* Treasure chest & spectral card */}
          <rect x="32" y="36" width="56" height="34" rx="4" fill="#78350f" stroke="#f59e0b" strokeWidth="2.2" />
          <path d="M32 48H88" stroke="#fbbf24" strokeWidth="2.5" />
          <rect x="55" y="43" width="10" height="10" rx="2" fill="#fbbf24" />
          {/* Glowing spectral card rising out */}
          <rect x="48" y="10" width="24" height="32" rx="3" fill="#c4b5fd" stroke="#2e1065" strokeWidth="2" transform="rotate(-8 60 26)" />
          <path d="M60 17L65 25L60 33L55 25Z" fill="#6d28d9" transform="rotate(-8 60 26)" />
        </svg>
      );

    case 'flame_imp':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-fi" cx="50%" cy="55%" r="65%">
              <stop offset="0%" stopColor="#991b1b" />
              <stop offset="100%" stopColor="#160708" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-fi)" />
          {/* Outer flame aura */}
          <path d="M60 8C74 22 86 38 78 62C72 74 48 74 42 62C34 38 46 22 60 8Z" fill="#f97316" opacity="0.4" />
          {/* Imp horns & head */}
          <path d="M44 32L32 14L52 26Z" fill="#ef4444" stroke="#450a0a" strokeWidth="1.5" />
          <path d="M76 32L88 14L68 26Z" fill="#ef4444" stroke="#450a0a" strokeWidth="1.5" />
          <circle cx="60" cy="44" r="16" fill="#dc2626" stroke="#450a0a" strokeWidth="2" />
          <path d="M51 40L57 44L51 46Z" fill="#fef08a" />
          <path d="M69 40L63 44L69 46Z" fill="#fef08a" />
          <path d="M52 52Q60 58 68 52" stroke="#fef08a" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'ironfur_grizzly':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-ig" cx="50%" cy="48%" r="65%">
              <stop offset="0%" stopColor="#713f12" />
              <stop offset="100%" stopColor="#110d08" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-ig)" />
          {/* Armored Grizzly shoulders & head */}
          <path d="M22 78C24 52 38 44 60 44C82 44 96 52 98 78Z" fill="#475569" stroke="#f59e0b" strokeWidth="2" />
          <circle cx="43" cy="24" r="7" fill="#78350f" stroke="#271406" strokeWidth="2" />
          <circle cx="77" cy="24" r="7" fill="#78350f" stroke="#271406" strokeWidth="2" />
          <ellipse cx="60" cy="40" rx="20" ry="18" fill="#92400e" stroke="#271406" strokeWidth="2" />
          <ellipse cx="60" cy="46" rx="10" ry="7" fill="#d6b48c" />
          <ellipse cx="60" cy="43" rx="4.5" ry="3" fill="#1c1917" />
          <circle cx="51" cy="35" r="2.2" fill="#fde047" />
          <circle cx="69" cy="35" r="2.2" fill="#fde047" />
          {/* Iron brow plate */}
          <path d="M43 30Q60 22 77 30L74 34Q60 28 46 34Z" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.2" />
        </svg>
      );

    case 'ember_archer':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-ea" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#9a3412" />
              <stop offset="100%" stopColor="#140906" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-ea)" />
          {/* Curved warbow */}
          <path d="M44 12C72 22 72 62 44 72" fill="none" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
          <line x1="44" y1="14" x2="32" y2="42" stroke="#cbd5e1" strokeWidth="1.4" />
          <line x1="44" y1="70" x2="32" y2="42" stroke="#cbd5e1" strokeWidth="1.4" />
          {/* Flaming arrow */}
          <line x1="30" y1="42" x2="94" y2="42" stroke="#e2e8f0" strokeWidth="2.5" />
          <path d="M98 42L84 35L87 42L84 49Z" fill="#fb923c" stroke="#fef08a" strokeWidth="1" />
          <circle cx="92" cy="42" r="9" fill="#f97316" opacity="0.35" />
        </svg>
      );

    case 'arcane_scholar':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-as" cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#080e1f" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-as)" />
          {/* Open spellbook */}
          <path d="M22 60Q42 50 60 58Q78 50 98 60L94 34Q76 26 60 34Q44 26 26 34Z" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2" />
          <line x1="60" y1="34" x2="60" y2="58" stroke="#64748b" strokeWidth="1.8" />
          {/* Floating rune crystal */}
          <path d="M60 8L70 20L60 30L50 20Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />
          <circle cx="38" cy="18" r="2" fill="#7dd3fc" />
          <circle cx="82" cy="18" r="2" fill="#7dd3fc" />
        </svg>
      );

    case 'fireball':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-fb" cx="55%" cy="48%" r="65%">
              <stop offset="0%" stopColor="#b91c1c" />
              <stop offset="100%" stopColor="#170606" />
            </radialGradient>
            <radialGradient id="core-fb" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#dc2626" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-fb)" />
          {/* Trailing meteor tail */}
          <path d="M12 68C28 56 42 40 62 24C74 16 96 28 84 48C72 68 38 72 12 68Z" fill="#ea580c" opacity="0.55" />
          <circle cx="70" cy="40" r="21" fill="url(#core-fb)" />
          <circle cx="73" cy="38" r="10" fill="#fef08a" opacity="0.9" />
          <circle cx="28" cy="24" r="2.5" fill="#fb923c" />
          <circle cx="98" cy="22" r="2" fill="#fde047" />
          <circle cx="94" cy="64" r="2.5" fill="#f97316" />
        </svg>
      );

    case 'pack_leader':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-pl" cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#365314" />
              <stop offset="100%" stopColor="#0a1207" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-pl)" />
          {/* Full moon */}
          <circle cx="60" cy="28" r="18" fill="#fef3c7" opacity="0.22" />
          {/* Alpha wolf head silhouette */}
          <path
            d="M42 66L45 34L38 18L52 28H68L82 18L75 34L78 66L60 76Z"
            fill="#475569"
            stroke="#0f172a"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M50 42L56 45L50 47Z" fill="#a3e635" />
          <path d="M70 42L64 45L70 47Z" fill="#a3e635" />
          {/* Two flanking pack shadows */}
          <path d="M16 74L22 48L29 54L34 74Z" fill="#1e293b" />
          <path d="M104 74L98 48L91 54L86 74Z" fill="#1e293b" />
        </svg>
      );

    case 'bone_sentinel':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-bs" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#090d14" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-bs)" />
          {/* Spectral shield & skull */}
          <path d="M60 12L86 22V48C86 62 74 71 60 76C46 71 34 62 34 48V22L60 12Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="2.4" />
          <circle cx="60" cy="40" r="13" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.8" />
          <rect x="53" y="49" width="14" height="9" rx="2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="55" cy="40" r="2.8" fill="#38bdf8" />
          <circle cx="65" cy="40" r="2.8" fill="#38bdf8" />
        </svg>
      );

    case 'sunfire_cleric':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-sc" cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#160d05" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-sc)" />
          {/* Sunburst rays */}
          <g stroke="#fde68a" strokeWidth="2" opacity="0.65">
            <line x1="60" y1="8" x2="60" y2="20" />
            <line x1="60" y1="64" x2="60" y2="76" />
            <line x1="26" y1="42" x2="38" y2="42" />
            <line x1="82" y1="42" x2="94" y2="42" />
            <line x1="36" y1="18" x2="44" y2="26" />
            <line x1="84" y1="18" x2="76" y2="26" />
          </g>
          <circle cx="60" cy="42" r="16" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
          <circle cx="60" cy="42" r="8" fill="#fef9c3" />
        </svg>
      );

    case 'boulderfist_ogre':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-bo" cx="50%" cy="48%" r="65%">
              <stop offset="0%" stopColor="#57534e" />
              <stop offset="100%" stopColor="#12100e" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-bo)" />
          {/* Massive stone fist & club */}
          <path d="M18 78L28 40L44 34L76 34L92 40L102 78Z" fill="#78716c" stroke="#1c1917" strokeWidth="2.2" />
          <circle cx="60" cy="26" r="14" fill="#a8a29e" stroke="#1c1917" strokeWidth="2" />
          <path d="M51 24H57M63 24H69" stroke="#1c1917" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M54 32L56 28L58 32M62 32L64 28L66 32" fill="#f5f5f4" />
          {/* Spiked iron gauntlet */}
          <rect x="74" y="46" width="22" height="22" rx="5" fill="#44403c" stroke="#f59e0b" strokeWidth="2" />
        </svg>
      );

    case 'mana_crystal':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="bg-mc" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#07111e" />
            </radialGradient>
          </defs>
          <rect width="120" height="84" fill="url(#bg-mc)" />
          <path d="M60 10L82 40L60 74L38 40Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
          <path d="M60 16L74 40L60 64L46 40Z" fill="#7dd3fc" opacity="0.6" />
        </svg>
      );

    case 'wolf_token':
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <rect width="120" height="84" fill="#131f10" />
          <path d="M44 64L48 36L42 22L54 32H66L78 22L72 36L76 64L60 72Z" fill="#64748b" stroke="#0f172a" strokeWidth="2" />
          <circle cx="54" cy="44" r="2.2" fill="#bef264" />
          <circle cx="66" cy="44" r="2.2" fill="#bef264" />
        </svg>
      );

    case 'skeleton_token':
    default:
      return (
        <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
          <rect width="120" height="84" fill="#111622" />
          <circle cx="60" cy="36" r="14" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />
          <rect x="52" y="46" width="16" height="10" rx="2" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="55" cy="36" r="2.5" fill="#0f172a" />
          <circle cx="65" cy="36" r="2.5" fill="#0f172a" />
          <path d="M36 68L84 68" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
};
