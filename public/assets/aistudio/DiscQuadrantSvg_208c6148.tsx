import React, { useRef } from 'react';
import { DISC_PROFILES } from '../data/discSpinData';
import { DiscKey } from '../types';

interface DiscQuadrantSvgProps {
  selectedProfile: DiscKey | null;
  highlightedProfiles?: DiscKey[];
  onSelectProfile?: (profile: DiscKey) => void;
  isDark: boolean;
  markerPoint?: { x: number; y: number } | null;
}

const QUADRANTS: Array<{
  key: DiscKey;
  x: number;
  y: number;
  cx: number;
  cy: number;
}> = [
  { key: 'D', x: 118, y: 52, cx: 214, cy: 114 },
  { key: 'I', x: 350, y: 52, cx: 446, cy: 114 },
  { key: 'C', x: 118, y: 212, cx: 214, cy: 274 },
  { key: 'S', x: 350, y: 212, cx: 446, cy: 274 },
];

export const DiscQuadrantSvg: React.FC<DiscQuadrantSvgProps> = ({
  selectedProfile,
  highlightedProfiles,
  onSelectProfile,
  isDark,
  markerPoint,
}) => {
  const quadrantRefs = useRef<Partial<Record<DiscKey, SVGGElement | null>>>({});
  const isInteractive = Boolean(onSelectProfile);

  const axisColor = isDark ? '#94A3B8' : '#475569';
  const labelMuted = isDark ? '#9CA3AF' : '#64748B';
  const titleColor = isDark ? '#F1F5F9' : '#111318';

  const handleKeyDown = (e: React.KeyboardEvent, key: DiscKey) => {
    if (!onSelectProfile) return;

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectProfile(key);
      return;
    }

    const navMap: Record<DiscKey, Partial<Record<string, DiscKey>>> = {
      D: { ArrowRight: 'I', ArrowDown: 'C' },
      I: { ArrowLeft: 'D', ArrowDown: 'S' },
      C: { ArrowRight: 'S', ArrowUp: 'D' },
      S: { ArrowLeft: 'C', ArrowUp: 'I' },
    };
    const next = navMap[key][e.key];
    if (next) {
      e.preventDefault();
      onSelectProfile(next);
      quadrantRefs.current[next]?.focus();
    }
  };

  // Map normalized markerPoint (-1..+1) onto SVG quadrant coordinates,
  // safely clamped inside the quadrant bounds [134..526] x [68..320].
  const markerCoords = markerPoint
    ? {
        cx: 330 + Math.max(-1, Math.min(1, markerPoint.x)) * 184,
        cy: 194 + Math.max(-1, Math.min(1, markerPoint.y)) * 120,
      }
    : null;

  return (
    <div className="w-full overflow-hidden">
      <svg
        viewBox="0 0 660 392"
        role="group"
        aria-label="Diagrama de quadrantes DISC com eixos Ativo versus Reflexivo e Tarefas versus Pessoas"
        className="mx-auto block h-auto w-full max-w-[640px] select-none"
      >
        <defs>
          <marker
            id="disc-caret-end"
            viewBox="0 0 10 10"
            refX="7.5"
            refY="5"
            markerUnits="userSpaceOnUse"
            markerWidth="9"
            markerHeight="9"
            orient="auto"
          >
            <path
              d="M 3 1.5 L 7.5 5 L 3 8.5"
              fill="none"
              stroke={axisColor}
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
          <marker
            id="disc-caret-start"
            viewBox="0 0 10 10"
            refX="2.5"
            refY="5"
            markerUnits="userSpaceOnUse"
            markerWidth="9"
            markerHeight="9"
            orient="auto"
          >
            <path
              d="M 7 1.5 L 2.5 5 L 7 8.5"
              fill="none"
              stroke={axisColor}
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
        </defs>

        {/* Crosshair Axes */}
        <line
          x1="330"
          y1="38"
          x2="330"
          y2="350"
          stroke={axisColor}
          strokeWidth="1.15"
          strokeOpacity="0.65"
          markerStart="url(#disc-caret-start)"
          markerEnd="url(#disc-caret-end)"
          pointerEvents="none"
        />
        <line
          x1="102"
          y1="194"
          x2="558"
          y2="194"
          stroke={axisColor}
          strokeWidth="1.15"
          strokeOpacity="0.65"
          markerStart="url(#disc-caret-start)"
          markerEnd="url(#disc-caret-end)"
          pointerEvents="none"
        />

        {/* Axis Labels */}
        <text
          x="330"
          y="22"
          textAnchor="middle"
          fontFamily="var(--font-mono)"
          fontSize="11.5"
          fontWeight="500"
          letterSpacing="0.14em"
          fill={labelMuted}
        >
          ATIVO
        </text>
        <text
          x="330"
          y="376"
          textAnchor="middle"
          fontFamily="var(--font-mono)"
          fontSize="11.5"
          fontWeight="500"
          letterSpacing="0.14em"
          fill={labelMuted}
        >
          REFLEXIVO
        </text>
        <text
          x="90"
          y="198"
          textAnchor="end"
          fontFamily="var(--font-mono)"
          fontSize="11.5"
          fontWeight="500"
          letterSpacing="0.14em"
          fill={labelMuted}
        >
          TAREFAS
        </text>
        <text
          x="570"
          y="198"
          textAnchor="start"
          fontFamily="var(--font-mono)"
          fontSize="11.5"
          fontWeight="500"
          letterSpacing="0.14em"
          fill={labelMuted}
        >
          PESSOAS
        </text>

        {/* Quadrants */}
        {QUADRANTS.map(({ key, x, y, cx }) => {
          const profile = DISC_PROFILES[key];
          const isPrimary = selectedProfile === key;
          const isTiedHighlight = Boolean(highlightedProfiles?.includes(key));
          const isHighlighted = isPrimary || isTiedHighlight;
          const accent = isDark ? profile.colors.hexDark : profile.colors.hexLight;

          return (
            <g
              key={key}
              ref={(el) => {
                quadrantRefs.current[key] = el;
              }}
              role={isInteractive ? 'button' : undefined}
              tabIndex={isInteractive ? 0 : undefined}
              aria-pressed={isInteractive ? isPrimary : undefined}
              aria-label={`Perfil ${profile.nomeCompleto} (${profile.eixo})`}
              onClick={isInteractive ? () => onSelectProfile?.(key) : undefined}
              onKeyDown={isInteractive ? (e) => handleKeyDown(e, key) : undefined}
              className={isInteractive ? 'cursor-pointer outline-none group' : 'outline-none'}
            >
              <rect
                x={x}
                y={y}
                width="192"
                height="124"
                rx="20"
                fill={accent}
                fillOpacity={
                  isPrimary
                    ? isDark
                      ? 0.22
                      : 0.14
                    : isTiedHighlight
                      ? isDark
                        ? 0.14
                        : 0.09
                      : isDark
                        ? 0.06
                        : 0.045
                }
                stroke={accent}
                strokeOpacity={
                  isPrimary
                    ? 0.95
                    : isTiedHighlight
                      ? 0.72
                      : isDark
                        ? 0.35
                        : 0.28
                }
                strokeWidth={isPrimary ? 2.1 : isTiedHighlight ? 1.65 : 1.15}
                strokeDasharray={!isPrimary && isTiedHighlight ? '5 4' : undefined}
                style={{ transition: 'fill-opacity 180ms ease, stroke-opacity 180ms ease' }}
              />
              <text
                x={cx}
                y={y + 44}
                textAnchor="middle"
                fontFamily="var(--font-sans)"
                fontSize="24"
                fontWeight="700"
                fill={accent}
              >
                {profile.letra}
              </text>
              <text
                x={cx}
                y={y + 72}
                textAnchor="middle"
                fontFamily="var(--font-sans)"
                fontSize="15"
                fontWeight="600"
                fill={titleColor}
              >
                {profile.nomeCurto}
              </text>
              <text
                x={cx}
                y={y + 95}
                textAnchor="middle"
                fontFamily="var(--font-mono)"
                fontSize="11.5"
                fontStyle="italic"
                fill={labelMuted}
              >
                {profile.eixoCurto}
              </text>
            </g>
          );
        })}

        {/* Optional Live Prospect Coordinate Plotter (used in Diagnostic view) */}
        {markerCoords && (
          <g pointerEvents="none">
            {/* Subtle axis projections */}
            <line
              x1={markerCoords.cx}
              y1={markerCoords.cy}
              x2={markerCoords.cx}
              y2="194"
              stroke={isDark ? '#E2E8F0' : '#111318'}
              strokeOpacity="0.22"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <line
              x1={markerCoords.cx}
              y1={markerCoords.cy}
              x2="330"
              y2={markerCoords.cy}
              stroke={isDark ? '#E2E8F0' : '#111318'}
              strokeOpacity="0.22"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <g
              style={{
                transform: `translate(${markerCoords.cx}px, ${markerCoords.cy}px)`,
                transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <circle
                cx="0"
                cy="0"
                r="13"
                fill={isDark ? '#F8FAFC' : '#111318'}
                fillOpacity="0.14"
              />
              <circle
                cx="0"
                cy="0"
                r="6"
                fill={isDark ? '#F8FAFC' : '#111318'}
                stroke={isDark ? '#0D0F13' : '#FFFFFF'}
                strokeWidth="2.2"
              />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};
