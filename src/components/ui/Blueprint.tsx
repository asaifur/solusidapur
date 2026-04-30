/**
 * Industrial blueprint — clean technical line drawing on a light plate.
 * Strokes in ink, dotted grid in muted-soft. Used as the resting state
 * on a model-card photo plate; on hover the sibling photo crossfades in.
 * Server Component.
 */
import styles from './Blueprint.module.css';

export interface Props {
  kind:
    | 'workTable'
    | 'sink'
    | 'stove'
    | 'oven'
    | 'bar'
    | 'gas'
    | 'freshAir'
    | 'duct'
    | 'hood'
    | 'kitchen';
  className?: string;
  ariaLabel?: string;
  showFrame?: boolean;
}

const kindLabel: Record<Props['kind'], string> = {
  workTable: 'WORK TABLE',
  sink:      'SINK',
  stove:     'COOKING',
  oven:      'OVEN',
  bar:       'BAR',
  gas:       'GAS',
  freshAir:  'FRESH AIR',
  duct:      'DUCTING',
  hood:      'HOOD',
  kitchen:   'LAYOUT',
};

export function Blueprint({
  kind,
  className = '',
  ariaLabel = 'Blueprint drawing',
  showFrame = true,
}: Props) {
  const cls = [styles.blueprint, className].filter(Boolean).join(' ');

  return (
    <svg
      className={cls}
      viewBox="0 0 400 280"
      fill="none"
      role="img"
      aria-label={ariaLabel}
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Dotted grid */}
      <g className={styles.bpGrid}>
        {Array.from({ length: 13 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 33.33} y1="0" x2={i * 33.33} y2="280" strokeDasharray="1 5" />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 35} x2="400" y2={i * 35} strokeDasharray="1 5" />
        ))}
      </g>

      {/* Frame / title bar */}
      {showFrame && (
        <g className={styles.bpFrame}>
          <line x1="20" y1="22" x2="380" y2="22" />
          <text x="20" y="17" className={styles.bpText}>
            SDR · {kindLabel[kind] ?? kind.toUpperCase()}
          </text>
          <text x="380" y="17" className={`${styles.bpText} ${styles.bpTextEnd}`}>
            SCALE 1:24
          </text>
        </g>
      )}

      {/* Subject drawing */}
      <g
        className={styles.bpSubject}
        transform="translate(60, 60)"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        {kind === 'workTable' && (
          <g>
            <rect x="20" y="60" width="240" height="14" />
            <line x1="20" y1="74" x2="260" y2="74" />
            <line x1="40" y1="74" x2="40" y2="160" />
            <line x1="240" y1="74" x2="240" y2="160" />
            <line x1="40" y1="120" x2="240" y2="120" />
            <line x1="40" y1="160" x2="240" y2="160" />
            <circle cx="40" cy="166" r="4" />
            <circle cx="240" cy="166" r="4" />
            <line x1="20" y1="50" x2="20" y2="58" />
            <line x1="260" y1="50" x2="260" y2="58" />
            <line x1="20" y1="54" x2="260" y2="54" />
            <text x="140" y="50" className={styles.bpText} textAnchor="middle">
              1800 mm
            </text>
          </g>
        )}

        {kind === 'sink' && (
          <g>
            <rect x="20" y="50" width="240" height="120" />
            <rect x="40" y="68" width="80" height="80" />
            <rect x="140" y="68" width="80" height="80" />
            <line x1="60" y1="100" x2="100" y2="100" strokeDasharray="3 3" />
            <line x1="160" y1="100" x2="200" y2="100" strokeDasharray="3 3" />
            <circle cx="80" cy="108" r="3" />
            <circle cx="180" cy="108" r="3" />
            <line x1="240" y1="40" x2="240" y2="50" />
            <path d="M232 38 Q 240 30 248 38" />
            <line x1="240" y1="38" x2="240" y2="20" />
            <line x1="232" y1="20" x2="248" y2="20" />
          </g>
        )}

        {kind === 'stove' && (
          <g>
            <rect x="20" y="40" width="240" height="140" />
            <line x1="20" y1="40" x2="20" y2="180" />
            {[60, 120, 180, 240].map((x) => (
              <g key={x}>
                <circle cx={x} cy="80" r="22" />
                <circle cx={x} cy="80" r="14" strokeDasharray="3 3" />
                <line x1={x - 6} y1="80" x2={x + 6} y2="80" />
                <line x1={x} y1="74" x2={x} y2="86" />
              </g>
            ))}
            <rect x="40" y="120" width="200" height="50" />
            <line x1="40" y1="135" x2="240" y2="135" />
            <circle cx="60" cy="148" r="5" />
            <line x1="60" y1="143" x2="60" y2="153" />
            <line x1="55" y1="148" x2="65" y2="148" />
          </g>
        )}

        {kind === 'oven' && (
          <g>
            <rect x="30" y="30" width="220" height="170" />
            <rect x="40" y="40" width="200" height="50" />
            <line x1="40" y1="45" x2="240" y2="45" />
            <circle cx="225" cy="65" r="6" />
            <line x1="221" y1="65" x2="229" y2="65" />
            <rect x="40" y="100" width="200" height="90" />
            <line x1="40" y1="120" x2="240" y2="120" strokeDasharray="2 4" />
            <line x1="40" y1="145" x2="240" y2="145" strokeDasharray="2 4" />
            <line x1="40" y1="170" x2="240" y2="170" strokeDasharray="2 4" />
            <rect x="60" y="100" width="160" height="3" />
            <line x1="50" y1="190" x2="230" y2="190" strokeWidth="2" />
          </g>
        )}

        {kind === 'bar' && (
          <g>
            <path d="M10 60 L60 30 L260 30 L280 60 Z" />
            <line x1="60" y1="30" x2="280" y2="60" />
            <line x1="60" y1="30" x2="60" y2="170" />
            <line x1="280" y1="60" x2="280" y2="170" />
            <line x1="60" y1="170" x2="280" y2="170" />
            <rect x="80" y="80" width="40" height="70" />
            <rect x="135" y="80" width="40" height="70" />
            <rect x="190" y="80" width="40" height="70" />
            <line x1="80" y1="105" x2="120" y2="105" strokeDasharray="2 3" />
            <line x1="135" y1="105" x2="175" y2="105" strokeDasharray="2 3" />
            <line x1="190" y1="105" x2="230" y2="105" strokeDasharray="2 3" />
          </g>
        )}

        {kind === 'gas' && (
          <g>
            <line x1="20" y1="60" x2="280" y2="60" strokeWidth="1.6" />
            <line x1="20" y1="63" x2="280" y2="63" />
            <circle cx="60" cy="60" r="8" />
            <line x1="60" y1="52" x2="60" y2="68" />
            <line x1="120" y1="52" x2="120" y2="80" />
            <rect x="115" y="80" width="10" height="20" />
            <line x1="115" y1="90" x2="125" y2="90" strokeDasharray="2 2" />
            <circle cx="180" cy="60" r="10" />
            <text x="180" y="63" className={styles.bpText} textAnchor="middle">
              M
            </text>
            <line x1="240" y1="60" x2="240" y2="120" />
            <rect x="220" y="120" width="40" height="35" />
            <text x="240" y="142" className={styles.bpText} textAnchor="middle">
              REG.
            </text>
            <line x1="60" y1="140" x2="60" y2="180" />
            <text x="50" y="170" className={styles.bpText}>
              SCH 40
            </text>
          </g>
        )}

        {kind === 'freshAir' && (
          <g>
            <rect x="20" y="40" width="100" height="60" />
            <text x="70" y="74" className={styles.bpText} textAnchor="middle">
              MAU UNIT
            </text>
            <line x1="120" y1="70" x2="200" y2="70" strokeWidth="1.6" />
            <line x1="120" y1="73" x2="200" y2="73" />
            <circle cx="220" cy="70" r="20" />
            <line x1="200" y1="70" x2="220" y2="70" />
            <g transform="translate(220 70)">
              <line x1="0" y1="-12" x2="0" y2="12" />
              <line x1="-12" y1="0" x2="12" y2="0" />
              <line x1="-9" y1="-9" x2="9" y2="9" />
              <line x1="-9" y1="9" x2="9" y2="-9" />
            </g>
            <line x1="240" y1="70" x2="280" y2="70" />
            <polyline points="270 60 280 70 270 80" />
            <line x1="40" y1="120" x2="40" y2="155" />
            <text x="40" y="170" className={styles.bpText} textAnchor="middle">
              FILTER
            </text>
          </g>
        )}

        {kind === 'duct' && (
          <g>
            <rect x="20" y="50" width="100" height="40" />
            <line x1="120" y1="50" x2="160" y2="30" />
            <line x1="120" y1="90" x2="160" y2="70" />
            <line x1="160" y1="30" x2="160" y2="70" />
            <rect x="160" y="30" width="100" height="40" />
            <line x1="160" y1="50" x2="260" y2="50" strokeDasharray="3 3" />
            <line x1="80" y1="50" x2="80" y2="90" strokeDasharray="2 4" />
            <line x1="40" y1="50" x2="40" y2="90" strokeDasharray="2 4" />
            <text x="70" y="110" className={styles.bpText} textAnchor="middle">
              12&quot; Ø
            </text>
            <text x="210" y="22" className={styles.bpText} textAnchor="middle">
              10&quot; Ø
            </text>
            <line x1="20" y1="100" x2="20" y2="140" />
            <line x1="260" y1="80" x2="260" y2="140" />
            <line x1="20" y1="140" x2="260" y2="140" strokeWidth="1.6" />
          </g>
        )}

        {kind === 'hood' && (
          <g>
            <path d="M40 30 L240 30 L260 60 L260 110 L20 110 L20 60 Z" />
            <line x1="20" y1="60" x2="260" y2="60" />
            <line x1="20" y1="80" x2="260" y2="80" strokeDasharray="2 4" />
            {[60, 105, 150, 195, 240].map((x) => (
              <rect key={x} x={x - 12} y="65" width="24" height="40" />
            ))}
            <line x1="140" y1="30" x2="140" y2="20" />
            <line x1="120" y1="20" x2="160" y2="20" />
            <text x="140" y="13" className={styles.bpText} textAnchor="middle">
              EXHAUST 16&quot; Ø
            </text>
            <line x1="20" y1="130" x2="260" y2="130" />
            <text x="140" y="148" className={styles.bpText} textAnchor="middle">
              2400 mm
            </text>
          </g>
        )}

        {kind === 'kitchen' && (
          <g>
            <rect x="0" y="0" width="280" height="160" />
            <rect x="10" y="10" width="100" height="40" />
            <text x="60" y="34" className={styles.bpText} textAnchor="middle">
              PREP
            </text>
            <rect x="120" y="10" width="60" height="40" />
            <text x="150" y="34" className={styles.bpText} textAnchor="middle">
              SINK
            </text>
            <rect x="190" y="10" width="80" height="40" />
            <text x="230" y="34" className={styles.bpText} textAnchor="middle">
              COOK
            </text>
            <line x1="10" y1="80" x2="270" y2="80" strokeDasharray="3 3" />
            <rect x="10" y="100" width="160" height="50" />
            <text x="90" y="130" className={styles.bpText} textAnchor="middle">
              PASS / SERVICE
            </text>
            <rect x="180" y="100" width="90" height="50" />
            <text x="225" y="130" className={styles.bpText} textAnchor="middle">
              WASH
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}
