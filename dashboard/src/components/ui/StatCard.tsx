interface StatCardProps {
  icon: any;
  label: string;
  value: string;
  unit: string;
  accentColor: string;
  bgColor: string;
}

export const StatCard = ({ icon: Icon, label, value, unit, accentColor, bgColor }: StatCardProps) => (
  <div className="card stat-card">
    <div className="stat-icon" style={{ background: bgColor, color: accentColor }}>
      <Icon size={18} />
    </div>
    <div>
      <div className="stat-value">
        {value}
        <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-muted)', marginLeft: 2 }}>
          {unit}
        </span>
      </div>
      <div className="stat-label">{label}</div>
    </div>
  </div>
);
