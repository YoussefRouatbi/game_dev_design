import { SimulationKey } from '../../types';

export function LessonThumbnail({ simKey, accent }: { simKey: SimulationKey; accent: string }) {
  return (
    <div className="relative h-32 w-full overflow-hidden border-b border-border bg-[#070b14]">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.09) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full blur-2xl opacity-25 transition-opacity group-hover:opacity-45"
        style={{ backgroundColor: accent }}
      />
      <svg viewBox="0 0 240 110" className="relative z-10 h-full w-full">
        {simKey === 'game-loop' && (
          <g>
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i} transform={`translate(${24 + i * 42}, 42)`}>
                <rect width="30" height="24" rx="5" fill={i === 2 ? '#22d3ee33' : '#0f172a'} stroke={i === 2 ? '#22d3ee' : '#475569'} strokeWidth="1.5" />
                {i < 4 && <path d="M 32 12 L 40 12" stroke="#64748b" strokeWidth="1.5" />}
              </g>
            ))}
            <circle cx="123" cy="54" r="3" fill="#22d3ee">
              <animate attributeName="cx" values="39;81;123;165;207;39" dur="3.5s" repeatCount="indefinite" />
            </circle>
          </g>
        )}
        {simKey === 'delta-time' && (
          <g>
            <line x1="25" y1="38" x2="215" y2="38" stroke="#f43f5e33" strokeWidth="8" strokeLinecap="round" />
            <rect x="30" y="30" width="16" height="16" rx="4" fill="#f43f5e">
              <animate attributeName="x" values="30;190;30" dur="4.2s" repeatCount="indefinite" />
            </rect>
            <line x1="25" y1="74" x2="215" y2="74" stroke="#10b98133" strokeWidth="8" strokeLinecap="round" />
            <rect x="30" y="66" width="16" height="16" rx="4" fill="#10b981">
              <animate attributeName="x" values="30;190;30" dur="2.2s" repeatCount="indefinite" />
            </rect>
          </g>
        )}
        {simKey === 'vectors' && (
          <g strokeLinecap="round">
            <line x1="40" y1="88" x2="205" y2="88" stroke="#334155" strokeWidth="1" />
            <line x1="65" y1="15" x2="65" y2="98" stroke="#334155" strokeWidth="1" />
            <line x1="65" y1="88" x2="155" y2="32" stroke="#22d3ee" strokeWidth="2.5" />
            <line x1="65" y1="88" x2="168" y2="66" stroke="#8b5cf6" strokeWidth="2.5" />
            <line x1="155" y1="32" x2="168" y2="66" stroke="#fbbf24" strokeDasharray="3 3" strokeWidth="1.5" />
            <circle cx="155" cy="32" r="4.5" fill="#22d3ee" />
            <circle cx="168" cy="66" r="4.5" fill="#8b5cf6" />
          </g>
        )}
        {simKey === 'lerp' && (
          <g>
            <path d="M 35 84 Q 100 84 125 55 T 205 26" fill="none" stroke="#8b5cf6" strokeWidth="2.2" />
            <line x1="35" y1="84" x2="205" y2="26" stroke="#475569" strokeDasharray="4 4" strokeWidth="1.2" />
            <circle cx="35" cy="84" r="4" fill="#64748b" />
            <circle cx="205" cy="26" r="4" fill="#8b5cf6" />
            <circle cx="120" cy="55" r="6" fill="#22d3ee">
              <animate attributeName="cx" values="35;120;205;120;35" dur="3.4s" repeatCount="indefinite" />
              <animate attributeName="cy" values="84;55;26;55;84" dur="3.4s" repeatCount="indefinite" />
            </circle>
          </g>
        )}
        {simKey === 'collision' && (
          <g>
            <rect x="70" y="30" width="56" height="44" rx="4" fill="#22d3ee22" stroke="#22d3ee" strokeWidth="2" />
            <rect x="114" y="40" width="56" height="44" rx="4" fill="#f59e0b22" stroke="#f59e0b" strokeWidth="2">
              <animate attributeName="x" values="114;102;114" dur="2.8s" repeatCount="indefinite" />
            </rect>
            <circle cx="120" cy="56" r="4" fill="#10b981" />
          </g>
        )}
        {simKey === 'physics' && (
          <g>
            <path d="M 32 82 Q 95 10 158 82 Q 186 44 212 82" fill="none" stroke="#f59e0b55" strokeDasharray="3 3" strokeWidth="1.5" />
            <line x1="20" y1="88" x2="220" y2="88" stroke="#475569" strokeWidth="2" />
            <circle cx="95" cy="36" r="8" fill="#f59e0b">
              <animate attributeName="cy" values="28;80;48;80;28" dur="2.2s" repeatCount="indefinite" />
            </circle>
          </g>
        )}
        {simKey === 'pathfinding' && (
          <g transform="translate(46, 17)">
            {Array.from({ length: 4 }).map((_, r) =>
              Array.from({ length: 7 }).map((__, c) => {
                const wall = (c === 2 && r < 3) || (c === 4 && r > 0);
                const start = c === 0 && r === 1;
                const end = c === 6 && r === 2;
                const path = (c === 1 && r === 1) || (c === 1 && r === 2) || (c === 1 && r === 3) || (c === 2 && r === 3) || (c === 3 && r === 3) || (c === 3 && r === 2) || (c === 3 && r === 1) || (c === 3 && r === 0) || (c === 4 && r === 0) || (c === 5 && r === 0) || (c === 5 && r === 1) || (c === 5 && r === 2);
                const fill = start ? '#10b981' : end ? '#f43f5e' : wall ? '#334155' : path ? '#f59e0b' : '#1e293b';
                return <rect key={`${r}-${c}`} x={c * 21} y={r * 19} width="18" height="16" rx="3" fill={fill} opacity={path ? 0.85 : 1} />;
              })
            )}
          </g>
        )}
        {simKey === 'state-machine' && (
          <g>
            <line x1="65" y1="55" x2="115" y2="55" stroke="#475569" strokeWidth="1.5" />
            <line x1="145" y1="55" x2="180" y2="38" stroke="#22d3ee" strokeWidth="1.8" />
            <rect x="26" y="42" width="44" height="26" rx="6" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
            <rect x="98" y="42" width="48" height="26" rx="6" fill="#22d3ee25" stroke="#22d3ee" strokeWidth="2" />
            <rect x="172" y="24" width="44" height="26" rx="6" fill="#0f172a" stroke="#10b981" strokeWidth="1.5" />
          </g>
        )}
        {simKey === 'ecs' && (
          <g transform="translate(38, 22)">
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => {
                const on = (r + c) % 3 !== 0;
                return (
                  <rect
                    key={`${r}-${c}`}
                    x={c * 42}
                    y={r * 23}
                    width="34"
                    height="17"
                    rx="4"
                    fill={on ? '#22d3ee28' : '#0f172a'}
                    stroke={on ? '#22d3ee' : '#334155'}
                    strokeWidth="1.2"
                  />
                );
              })
            )}
          </g>
        )}
        {simKey === 'raycasting' && (
          <g>
            <line x1="168" y1="18" x2="145" y2="92" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
            <line x1="36" y1="62" x2="156" y2="54" stroke="#f59e0b" strokeWidth="2.2" />
            <line x1="156" y1="54" x2="122" y2="42" stroke="#10b981" strokeWidth="2" />
            <circle cx="36" cy="62" r="6" fill="#22d3ee" />
            <circle cx="156" cy="54" r="5" fill="#f43f5e" />
          </g>
        )}
        {simKey === 'particles' && (
          <g>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <circle
                key={i}
                cx={102 + (i % 3) * 16 - (i % 2) * 8}
                cy={76 - i * 8}
                r={3 + (i % 3) * 2}
                fill={i < 3 ? '#fef08a' : i < 5 ? '#f97316' : '#dc2626'}
                opacity={0.9 - i * 0.1}
              >
                <animate attributeName="cy" values={`${80};${24 + i * 4}`} dur={`${1.2 + i * 0.18}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0" dur={`${1.2 + i * 0.18}s`} repeatCount="indefinite" />
              </circle>
            ))}
          </g>
        )}
        {simKey === 'terrain' && (
          <g>
            <path d="M 16 90 L 16 62 L 48 48 L 76 58 L 112 28 L 146 46 L 176 36 L 208 56 L 224 52 L 224 90 Z" fill="#14b8a62a" stroke="#14b8a6" strokeWidth="2" />
            <path d="M 16 90 L 16 74 L 62 66 L 106 54 L 154 68 L 194 60 L 224 70 L 224 90 Z" fill="#3b82f62a" stroke="#3b82f6" strokeWidth="1.4" />
          </g>
        )}
        {simKey === 'rendering-pipeline' && (
          <g>
            <polygon points="120,18 66,86 174,86" fill="#3b82f624" stroke="#3b82f6" strokeWidth="2" />
            <circle cx="120" cy="18" r="4" fill="#22d3ee" />
            <circle cx="66" cy="86" r="4" fill="#8b5cf6" />
            <circle cx="174" cy="86" r="4" fill="#f43f5e" />
          </g>
        )}
        {simKey === 'spatial-partitioning' && (
          <g stroke="#8b5cf6" strokeWidth="1.2" fill="none">
            <rect x="44" y="14" width="152" height="82" strokeOpacity="0.6" />
            <line x1="120" y1="14" x2="120" y2="96" strokeOpacity="0.5" />
            <line x1="44" y1="55" x2="196" y2="55" strokeOpacity="0.5" />
            <line x1="158" y1="14" x2="158" y2="55" strokeOpacity="0.5" />
            <line x1="120" y1="34" x2="196" y2="34" strokeOpacity="0.5" />
            <circle cx="144" cy="24" r="3" fill="#22d3ee" stroke="none" />
            <circle cx="168" cy="26" r="3" fill="#22d3ee" stroke="none" />
            <circle cx="75" cy="70" r="3" fill="#a78bfa" stroke="none" />
            <circle cx="152" cy="75" r="3" fill="#a78bfa" stroke="none" />
          </g>
        )}
      </svg>
    </div>
  );
}
