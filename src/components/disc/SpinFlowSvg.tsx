import React, { useRef } from 'react';
import { getDiscProfilesByMode } from '../../data/personalDiscSpinData';
import type { DiscKey } from '../../types/discSpin';
import type { AppMode } from '../../types/strategy';

interface SpinFlowSvgProps {
  mode?: AppMode;
  profileKey: DiscKey;
  activeStepIndex: number;
  onSelectStep: (idx: number) => void;
  isDark: boolean;
}

const NODE_POSITIONS = [16, 186, 356, 526];

export const SpinFlowSvg: React.FC<SpinFlowSvgProps> = ({
  mode = 'commercial',
  profileKey,
  activeStepIndex,
  onSelectStep,
  isDark,
}) => {
  const nodeRefs = useRef<Array<SVGGElement | null>>([]);
  const profile = getDiscProfilesByMode(mode)[profileKey];
  const accent = isDark ? profile.colors.hexDark : profile.colors.hexLight;
  const surfaceDefault = isDark ? '#0F172A' : '#FFFFFF';
  const strokeDefault = isDark ? '#334155' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#64748B';
  const pipEmpty = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.09)';
  const connectorColor = isDark ? '#64748B' : '#94A3B8';

  const focusStep = (nextIdx: number) => {
    onSelectStep(nextIdx);
    nodeRefs.current[nextIdx]?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectStep(idx);
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      focusStep((idx + 1) % 4);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      focusStep((idx + 3) % 4);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusStep(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusStep(3);
    }
  };

  return (
    <div className="w-full overflow-hidden">
      <svg
        viewBox="0 0 680 140"
        role="group"
        aria-label="Fluxo SPIN Selling: Situação, Problema, Implicação e Necessidade de Solução"
        className="mx-auto block h-auto w-full max-w-[760px] select-none"
      >
        <defs>
          <marker
            id="spin-caret"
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
              stroke={connectorColor}
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
        </defs>

        {[160, 330, 500].map((xStart) => (
          <line
            key={xStart}
            x1={xStart}
            y1="70"
            x2={xStart + 20}
            y2="70"
            fill="none"
            stroke={connectorColor}
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeDasharray="1 4"
            markerEnd="url(#spin-caret)"
            pointerEvents="none"
          />
        ))}

        {profile.etapas.map((etapa, idx) => {
          const isActive = idx === activeStepIndex;
          const x = NODE_POSITIONS[idx];

          return (
            <g
              key={etapa.codigo}
              ref={(el) => {
                nodeRefs.current[idx] = el;
              }}
              transform={`translate(${x}, 18)`}
              role="button"
              tabIndex={isActive ? 0 : -1}
              aria-pressed={isActive}
              aria-label={`Etapa ${etapa.etapa} — Intensidade ${etapa.intensidade}`}
              onClick={() => onSelectStep(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className="cursor-pointer outline-none"
            >
              <rect
                x="0"
                y="0"
                width="138"
                height="104"
                rx="20"
                fill={isActive ? accent : surfaceDefault}
                fillOpacity={isActive ? (isDark ? 0.18 : 0.11) : 1}
                stroke={isActive ? accent : strokeDefault}
                strokeWidth={isActive ? 1.85 : 1.2}
                style={{ transition: 'fill 180ms ease, stroke 180ms ease' }}
              />
              <text
                x="69"
                y="35"
                textAnchor="middle"
                fontFamily="var(--font-display)"
                fontSize="14.5"
                fontWeight={isActive ? '600' : '500'}
                fill={textPrimary}
              >
                {etapa.tituloCurto}
              </text>
              <text
                x="69"
                y="57"
                textAnchor="middle"
                fontFamily="var(--font-mono)"
                fontSize="12"
                fontStyle="italic"
                fill={isActive ? accent : textMuted}
              >
                {etapa.intensidade}
              </text>

              {[0, 1, 2].map((pipIdx) => {
                const filled = pipIdx < etapa.nivelNumerico;
                return (
                  <rect
                    key={pipIdx}
                    x={43 + pipIdx * 19}
                    y="75"
                    width="14"
                    height="6"
                    rx="3"
                    fill={filled ? (isActive ? accent : textMuted) : pipEmpty}
                    style={{ transition: 'fill 180ms ease' }}
                  />
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
