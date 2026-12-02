import React from 'react';

interface DecorativeElementSvgProps {
  catalogId: string;
  color: string;
  secondaryColor: string;
  lightOn?: boolean;
  className?: string;
}

export const DecorativeElementSvg: React.FC<DecorativeElementSvgProps> = ({
  catalogId,
  color,
  secondaryColor,
  lightOn = false,
  className = 'w-full h-full',
}) => {
  switch (catalogId) {
    case 'lamp-linear':
      return (
        <svg viewBox="0 0 260 140" width="260" height="140" className={className} fill="none">
          {lightOn && (
            <defs>
              <radialGradient id="glow-linear" cx="50%" cy="62%" r="50%">
                <stop offset="0%" stopColor={secondaryColor} stopOpacity="0.62" />
                <stop offset="65%" stopColor={secondaryColor} stopOpacity="0.18" />
                <stop offset="100%" stopColor={secondaryColor} stopOpacity="0" />
              </radialGradient>
            </defs>
          )}
          {lightOn && <ellipse cx="130" cy="94" rx="115" ry="44" fill="url(#glow-linear)" />}
          {/* Suspension cables */}
          <line x1="62" y1="4" x2="62" y2="54" stroke={color} strokeWidth="1.5" strokeOpacity="0.7" />
          <line x1="198" y1="4" x2="198" y2="54" stroke={color} strokeWidth="1.5" strokeOpacity="0.7" />
          {/* Ceiling canopy */}
          <rect x="54" y="2" width="16" height="4" rx="1.5" fill={color} />
          <rect x="190" y="2" width="16" height="4" rx="1.5" fill={color} />
          {/* Sleek horizontal bar */}
          <rect x="24" y="54" width="212" height="11" rx="5.5" fill={color} />
          {/* Diffuser strip */}
          <rect
            x="30"
            y="63"
            width="200"
            height="4"
            rx="2"
            fill={lightOn ? secondaryColor : '#E5E7EB'}
            opacity={lightOn ? 1 : 0.75}
          />
        </svg>
      );

    case 'lamp-arc':
      return (
        <svg viewBox="0 0 180 240" width="180" height="240" className={className} fill="none">
          {lightOn && (
            <defs>
              <radialGradient id="glow-arc" cx="70%" cy="40%" r="48%">
                <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.68" />
                <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0" />
              </radialGradient>
            </defs>
          )}
          {lightOn && <circle cx="128" cy="95" r="76" fill="url(#glow-arc)" />}
          {/* Marble / stone cylindrical base */}
          <ellipse cx="40" cy="224" rx="22" ry="7" fill={color} opacity="0.92" />
          <rect x="22" y="206" width="36" height="18" rx="3" fill={color} />
          {/* Graceful metallic arc stem */}
          <path
            d="M40 206 C38 110, 56 26, 128 32 C142 33, 148 42, 146 54"
            stroke={secondaryColor}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Dome shade */}
          <path
            d="M118 68 C118 46, 166 46, 166 68 Z"
            fill={color}
          />
          <ellipse
            cx="142"
            cy="68"
            rx="24"
            ry="5"
            fill={lightOn ? '#FEF08A' : '#E5E7EB'}
          />
        </svg>
      );

    case 'lamp-sconce':
      return (
        <svg viewBox="0 0 130 160" width="130" height="160" className={className} fill="none">
          {lightOn && (
            <defs>
              <linearGradient id="sconce-up" x1="50%" y1="100%" x2="50%" y2="0%">
                <stop offset="0%" stopColor={secondaryColor} stopOpacity="0.72" />
                <stop offset="100%" stopColor={secondaryColor} stopOpacity="0" />
              </linearGradient>
              <linearGradient id="sconce-down" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor={secondaryColor} stopOpacity="0.68" />
                <stop offset="100%" stopColor={secondaryColor} stopOpacity="0" />
              </linearGradient>
            </defs>
          )}
          {lightOn && (
            <>
              <polygon points="48,66 82,66 106,6 24,6" fill="url(#sconce-up)" />
              <polygon points="48,96 82,96 106,154 24,154" fill="url(#sconce-down)" />
            </>
          )}
          <rect x="47" y="64" width="36" height="34" rx="6" fill={color} />
          <rect x="52" y="64" width="26" height="3" fill={secondaryColor} opacity={lightOn ? 0.95 : 0.4} />
          <rect x="52" y="95" width="26" height="3" fill={secondaryColor} opacity={lightOn ? 0.95 : 0.4} />
          <line x1="65" y1="68" x2="65" y2="94" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" />
        </svg>
      );

    case 'lamp-globe':
      return (
        <svg viewBox="0 0 130 210" width="130" height="210" className={className} fill="none">
          {lightOn && (
            <defs>
              <radialGradient id="glow-globe" cx="50%" cy="62%" r="50%">
                <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.75" />
                <stop offset="60%" stopColor="#FDE68A" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
              </radialGradient>
            </defs>
          )}
          {lightOn && <circle cx="65" cy="130" r="64" fill="url(#glow-globe)" />}
          <line x1="65" y1="4" x2="65" y2="92" stroke={secondaryColor} strokeWidth="2" />
          <rect x="57" y="88" width="16" height="10" rx="2" fill={secondaryColor} />
          <circle cx="65" cy="130" r="34" fill={lightOn ? '#FFFBEB' : color} stroke="#000000" strokeOpacity="0.08" strokeWidth="1" />
          <ellipse cx="53" cy="117" rx="10" ry="6" transform="rotate(-25 53 117)" fill="#FFFFFF" fillOpacity="0.55" />
        </svg>
      );

    case 'wall-boiserie':
      return (
        <svg viewBox="0 0 200 240" width="200" height="240" className={className} fill="none">
          <rect x="6" y="6" width="188" height="228" rx="2" fill={secondaryColor} />
          {Array.from({ length: 14 }).map((_, idx) => {
            const x = 12 + idx * 13;
            return (
              <g key={idx}>
                <rect x={x} y="10" width="9" height="220" rx="1" fill={color} />
                <rect x={x + 6.5} y="10" width="2.5" height="220" fill="#000000" fillOpacity="0.14" />
                <rect x={x} y="10" width="1.5" height="220" fill="#FFFFFF" fillOpacity="0.12" />
              </g>
            );
          })}
        </svg>
      );

    case 'wall-art':
      return (
        <svg viewBox="0 0 190 230" width="190" height="230" className={className} fill="none">
          {/* Frame */}
          <rect x="6" y="6" width="178" height="218" rx="2" fill="#1E2024" />
          {/* Passe-partout */}
          <rect x="14" y="14" width="162" height="202" fill="#F4F1EA" />
          {/* Modernist geometric composition */}
          <rect x="26" y="28" width="138" height="174" fill={color} fillOpacity="0.14" />
          <path d="M26 150 A69 69 0 0 1 164 150 L164 202 L26 202 Z" fill={color} />
          <circle cx="118" cy="84" r="34" fill={secondaryColor} />
          <rect x="42" y="46" width="38" height="72" fill="#1E2024" fillOpacity="0.82" />
          <line x1="26" y1="138" x2="164" y2="138" stroke="#F4F1EA" strokeWidth="2.5" />
        </svg>
      );

    case 'wall-mirror':
      return (
        <svg viewBox="0 0 190 220" width="190" height="220" className={className} fill="none">
          <defs>
            <linearGradient id="mirror-glass" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
              <stop offset="48%" stopColor={color} stopOpacity="0.58" />
              <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.48" />
            </linearGradient>
            <filter id="mirror-halo" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="8" result="blur" />
            </filter>
          </defs>
          {lightOn && (
            <path
              d="M95 20 C145 20, 166 64, 162 118 C158 172, 132 200, 88 198 C44 196, 24 158, 28 106 C32 54, 52 20, 95 20 Z"
              stroke={secondaryColor}
              strokeWidth="12"
              strokeOpacity="0.78"
              filter="url(#mirror-halo)"
            />
          )}
          <path
            d="M95 22 C143 22, 164 64, 160 116 C156 168, 132 196, 88 194 C44 192, 26 156, 30 106 C34 56, 54 22, 95 22 Z"
            fill="url(#mirror-glass)"
            stroke="#334155"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          <path
            d="M52 70 L108 38 M48 92 L124 48"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'wall-shelf':
      return (
        <svg viewBox="0 0 240 110" width="240" height="110" className={className} fill="none">
          {/* Decorative books & ceramic objects on shelf */}
          <rect x="34" y="28" width="12" height="44" rx="1" fill={secondaryColor} />
          <rect x="48" y="34" width="10" height="38" rx="1" fill="#64748B" />
          <rect x="60" y="24" width="13" height="48" rx="1" fill="#9A7B5C" />
          {/* Ceramic sphere */}
          <circle cx="152" cy="56" r="16" fill={secondaryColor} />
          {/* Minimalist arch sculpture */}
          <path d="M180 72 L180 44 A14 14 0 0 1 208 44 L208 72 Z" fill="#C4B9A8" />
          {/* Cantilevered shelf plank */}
          <rect x="12" y="72" width="216" height="13" rx="2" fill={color} />
          <rect x="12" y="85" width="216" height="4" fill="#000000" fillOpacity="0.2" />
        </svg>
      );

    case 'furn-table':
      return (
        <svg viewBox="0 0 220 120" width="220" height="120" className={className} fill="none">
          {/* Monolithic travertine table top */}
          <ellipse cx="110" cy="48" rx="96" ry="26" fill={color} />
          <ellipse cx="110" cy="46" rx="94" ry="24" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.5" />
          {/* Table thickness */}
          <path
            d="M14 48 A96 26 0 0 0 206 48 L206 58 A96 26 0 0 1 14 58 Z"
            fill={secondaryColor}
          />
          {/* Sculptural cylindrical plinth legs */}
          <path d="M52 68 L52 104 A18 6 0 0 0 88 104 L88 72 Z" fill={secondaryColor} />
          <path d="M132 72 L132 104 A18 6 0 0 0 168 104 L168 68 Z" fill={secondaryColor} />
          {/* Small book on table */}
          <polygon points="82,42 126,38 134,50 90,54" fill="#334155" fillOpacity="0.82" />
        </svg>
      );

    case 'furn-plant':
      return (
        <svg viewBox="0 0 170 240" width="170" height="240" className={className} fill="none">
          {/* Matte architectural planter */}
          <path d="M54 166 L116 166 L108 226 L62 226 Z" fill={secondaryColor} />
          <ellipse cx="85" cy="166" rx="31" ry="6" fill="#44403C" fillOpacity="0.55" />
          {/* Organic trunks */}
          <path d="M85 166 C83 130, 74 102, 66 64" stroke="#5C4938" strokeWidth="4" strokeLinecap="round" />
          <path d="M85 166 C88 126, 98 98, 108 56" stroke="#5C4938" strokeWidth="3.5" strokeLinecap="round" />
          {/* Olive / Ficus foliage clusters */}
          <ellipse cx="64" cy="54" rx="28" ry="22" fill={color} />
          <ellipse cx="106" cy="48" rx="30" ry="24" fill={color} fillOpacity="0.9" />
          <ellipse cx="86" cy="84" rx="32" ry="22" fill={color} fillOpacity="0.95" />
          <ellipse cx="48" cy="88" rx="22" ry="16" fill={color} fillOpacity="0.82" />
          <ellipse cx="118" cy="86" rx="24" ry="18" fill={color} fillOpacity="0.86" />
          <ellipse cx="84" cy="36" rx="24" ry="18" fill={color} fillOpacity="0.88" />
        </svg>
      );

    case 'furn-vase':
      return (
        <svg viewBox="0 0 120 160" width="120" height="160" className={className} fill="none">
          {/* Dried botanical branch */}
          <path d="M60 54 C58 34, 48 22, 38 12" stroke="#6B5E51" strokeWidth="2" strokeLinecap="round" />
          <path d="M60 54 C64 32, 74 20, 86 14" stroke="#6B5E51" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="38" cy="12" r="4" fill={secondaryColor} />
          <circle cx="86" cy="14" r="3.5" fill={secondaryColor} />
          {/* Ceramic sculptural vessel */}
          <path
            d="M48 50 L72 50 L70 62 C88 74, 94 114, 80 144 L40 144 C26 114, 32 74, 50 62 Z"
            fill={color}
          />
          <ellipse cx="60" cy="50" rx="12" ry="3.5" fill={secondaryColor} />
          <path
            d="M44 82 C38 96, 38 118, 46 134"
            stroke="#FFFFFF"
            strokeOpacity="0.24"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'furn-rug':
    default:
      return (
        <svg viewBox="0 0 260 140" width="260" height="140" className={className} fill="none">
          <rect x="8" y="8" width="244" height="124" rx="2" fill={color} />
          <rect x="18" y="18" width="224" height="104" stroke={secondaryColor} strokeWidth="2" strokeOpacity="0.45" />
          <rect x="28" y="28" width="84" height="84" fill={secondaryColor} fillOpacity="0.16" />
          <line x1="126" y1="28" x2="232" y2="28" stroke={secondaryColor} strokeWidth="3" strokeOpacity="0.4" />
          <line x1="126" y1="56" x2="232" y2="56" stroke={secondaryColor} strokeWidth="1.5" strokeOpacity="0.3" />
          <line x1="126" y1="84" x2="232" y2="84" stroke={secondaryColor} strokeWidth="1.5" strokeOpacity="0.3" />
          <line x1="126" y1="112" x2="232" y2="112" stroke={secondaryColor} strokeWidth="3" strokeOpacity="0.4" />
        </svg>
      );
  }
};
