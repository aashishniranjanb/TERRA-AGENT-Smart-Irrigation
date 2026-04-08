interface ControlSliderProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  icon: any;
  disabled?: boolean;
}

export const ControlSlider = ({
  label,
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0.01,
  icon: Icon,
  disabled = false,
}: ControlSliderProps) => (
  <div className={`slider-group ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
    <div className="slider-header">
      <div className="slider-label">
        <Icon size={14} />
        <span>{label}</span>
      </div>
      <span className="slider-value">{(value * 100).toFixed(0)}%</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      disabled={disabled}
    />
  </div>
);
