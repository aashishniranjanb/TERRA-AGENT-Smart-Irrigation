import { useTerraStore } from '../../store/useTerraStore';
import { Zap, ArrowRight, MessageSquare, TrendingDown, Shield } from 'lucide-react';

const riskColors: Record<string, string> = {
  low: '#22C55E',
  moderate: '#F59E0B',
  high: '#F97316',
  critical: '#EF4444',
};

export const WhatIfEngine = () => {
  const predictions = useTerraStore(s => s.predictions);
  const whatIfAction = useTerraStore(s => s.whatIfAction);
  const whatIfResult = useTerraStore(s => s.whatIfResult);

  if (predictions.length === 0 || whatIfAction === 'No intervention required') return null;

  const noActionMort = predictions[predictions.length - 1]?.mortality || 0;
  const withActionMort = whatIfResult[whatIfResult.length - 1]?.mortality || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>

      {/* Recommended Action Card */}
      <div style={{
        padding: '10px 14px', borderRadius: 10,
        background: 'linear-gradient(135deg, #EFF6FF, #F0FDF4)',
        border: '1px solid #BFDBFE',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
          <Zap size={12} color="#3B82F6" />
          <span style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#3B82F6' }}>
            Recommended Action
          </span>
        </div>
        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1E3A5F' }}>
          {whatIfAction}
        </div>
      </div>

      {/* Mortality Comparison */}
      <div style={{ display: 'flex', gap: 8 }}>
        {/* No Action */}
        <div style={{
          flex: 1, padding: '10px 12px', borderRadius: 10,
          background: '#FEF2F2', border: '1px solid #FECACA', textAlign: 'center',
        }}>
          <div style={{ fontSize: '0.55rem', fontWeight: 600, color: '#B91C1C', textTransform: 'uppercase', marginBottom: 4 }}>
            No Action
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: riskColors[predictions[predictions.length - 1]?.risk || 'critical'] }}>
            {noActionMort}%
          </div>
          <div style={{ fontSize: '0.55rem', color: '#B91C1C' }}>T+72h Mortality</div>
        </div>

        {/* Arrow */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <ArrowRight size={16} color="var(--text-muted)" />
        </div>

        {/* With Action */}
        <div style={{
          flex: 1, padding: '10px 12px', borderRadius: 10,
          background: '#F0FDF4', border: '1px solid #BBF7D0', textAlign: 'center',
        }}>
          <div style={{ fontSize: '0.55rem', fontWeight: 600, color: '#166534', textTransform: 'uppercase', marginBottom: 4 }}>
            <Shield size={9} style={{ verticalAlign: 'middle', marginRight: 3 }} />
            With Action
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#22C55E' }}>
            {withActionMort}%
          </div>
          <div style={{ fontSize: '0.55rem', color: '#166534' }}>T+72h Mortality</div>
        </div>
      </div>

      {/* Reduction badge */}
      {noActionMort > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          padding: '6px 0', borderRadius: 8,
          background: '#ECFDF5', border: '1px solid #A7F3D0',
        }}>
          <TrendingDown size={12} color="#059669" />
          <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#059669' }}>
            {noActionMort - withActionMort}% reduction in projected crop loss
          </span>
        </div>
      )}

      {/* SMS Preview */}
      <div style={{
        padding: '10px 14px', borderRadius: 10,
        background: '#F9FAFB', border: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
          <MessageSquare size={11} color="var(--text-muted)" />
          <span style={{ fontSize: '0.55rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Farmer SMS Preview
          </span>
        </div>
        <div className="sms-preview">
          🌾 TERRA-AGENT: {whatIfAction}. Risk drops from {noActionMort}% → {withActionMort}%. Act before 6PM today. —Field 01
        </div>
      </div>
    </div>
  );
};
