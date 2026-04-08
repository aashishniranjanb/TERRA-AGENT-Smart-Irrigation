import { useTerraStore } from '../../store/useTerraStore';
import { Clock, TrendingUp, AlertTriangle, CheckCircle, Skull } from 'lucide-react';

const riskColors: Record<string, string> = {
  low: '#22C55E',
  moderate: '#F59E0B',
  high: '#F97316',
  critical: '#EF4444',
};

const riskBg: Record<string, string> = {
  low: '#F0FDF4',
  moderate: '#FFFBEB',
  high: '#FFF7ED',
  critical: '#FEF2F2',
};

const riskIcons: Record<string, any> = {
  low: CheckCircle,
  moderate: TrendingUp,
  high: AlertTriangle,
  critical: Skull,
};

export const PredictiveTimeline = () => {
  const predictions = useTerraStore(s => s.predictions);

  if (predictions.length === 0) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* Connecting track line */}
      <div style={{ position: 'relative' }}>
        {predictions.map((node, i) => {
          const Icon = riskIcons[node.risk] || TrendingUp;
          const isLast = i === predictions.length - 1;
          const isCritical = node.risk === 'critical';

          return (
            <div key={node.label} style={{ display: 'flex', gap: 12, position: 'relative', paddingBottom: isLast ? 0 : 16 }}>
              {/* Timeline rail */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 28, flexShrink: 0 }}>
                <div style={{
                  width: 20, height: 20, borderRadius: '50%',
                  background: riskBg[node.risk],
                  border: `2px solid ${riskColors[node.risk]}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: isCritical ? `0 0 8px ${riskColors[node.risk]}60` : 'none',
                  zIndex: 2,
                }}>
                  <Icon size={10} color={riskColors[node.risk]} />
                </div>
                {!isLast && (
                  <div style={{ width: 2, flex: 1, background: `linear-gradient(${riskColors[node.risk]}, ${riskColors[predictions[i + 1]?.risk] || '#E5E7EB'})`, marginTop: 2 }} />
                )}
              </div>

              {/* Content card */}
              <div style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: 8,
                border: `1px solid ${isCritical ? riskColors[node.risk] + '40' : '#F3F4F6'}`,
                background: isCritical ? riskBg[node.risk] : '#FAFAFA',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={9} color="var(--text-muted)" />
                    <span style={{ fontSize: '0.6rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>{node.label}</span>
                  </div>
                  <span style={{ fontSize: '0.55rem', fontWeight: 700, color: riskColors[node.risk], textTransform: 'uppercase' }}>
                    {node.mortality > 0 ? `${node.mortality}% mort.` : 'SAFE'}
                  </span>
                </div>
                <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 1 }}>
                  {node.title}
                </div>
                <div style={{ fontSize: '0.62rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {node.description}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
