import { useEffect, useRef, useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, Stars, BakeShadows } from '@react-three/drei';
import * as THREE from 'three';
import {
  Sprout, Droplet, CloudRain, Thermometer, Zap, Sun, RefreshCw,
  Activity, Eye, Shield, Bug, Power,
  ChevronDown, ChevronUp, Leaf, Gauge, ToggleLeft, ToggleRight,
  Cpu, Wifi, BatteryCharging, Clock, Crosshair, MessageSquare
} from 'lucide-react';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { Toaster, toast } from 'sonner';
import './index.css';

// Store & Hooks
import { useTerraStore } from './store/useTerraStore';
import { useTerraSocket } from './hooks/useTerraSocket';

// 3D Components
import { Soil } from './components/3d/Soil';
import { PlotBoundary } from './components/3d/PlotBoundary';
import { Crop } from './components/3d/Crop';
import { Sprinkler } from './components/3d/Sprinkler';
import { WeatherSystem } from './components/3d/WeatherEffects';
import { WaterTank } from './components/3d/WaterTank';
import { SolarPanel } from './components/3d/SolarPanel';

// UI Components
import { ControlSlider } from './components/ui/ControlSlider';
import { ExplainabilityModal } from './components/ui/ExplainabilityModal';
import { PredictiveTimeline } from './components/ui/PredictiveTimeline';
import { WhatIfEngine } from './components/ui/WhatIfEngine';

// ════════════════════════════════════════════════
//  CROP GRID — 100 crops (10×10), tight spacing
// ════════════════════════════════════════════════
const ROWS = 10;
const COLS = 10;
const SPACING = 0.85;
const cropGrid = Array.from({ length: ROWS * COLS }).map((_, i) => {
  const row = Math.floor(i / COLS);
  const col = i % COLS;
  const rx = Math.sin(i * 12.3) * 0.1;
  const rz = Math.cos(i * 7.9) * 0.1;
  return {
    key: `crop-${i}`,
    position: [(col - (COLS - 1) / 2) * SPACING + rx, 0, (row - (ROWS - 1) / 2) * SPACING + rz] as [number, number, number],
    scale: 0.85 + Math.sin(i * 21.1) * 0.25,
    rotY: (i * 0.5) % (Math.PI * 2),
  };
});

// ════════════════════════════════════════════════
//  ZONE HEADER COMPONENT
// ════════════════════════════════════════════════
const ZoneHeader = ({ icon: Icon, label, tag, isOpen, onToggle, tagColor }: any) => (
  <button onClick={onToggle} className="zone-header">
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <Icon size={13} color="var(--text-secondary)" />
      <span style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-primary)' }}>{label}</span>
      {tag && <span className="zone-tag" style={{ background: tagColor || '#E5E7EB', color: tagColor ? '#fff' : '#6B7280' }}>{tag}</span>}
    </div>
    {isOpen ? <ChevronUp size={13} color="var(--text-muted)" /> : <ChevronDown size={13} color="var(--text-muted)" />}
  </button>
);

// ════════════════════════════════════════════════
//  MAIN APP — 4-PILLAR DIGITAL TWIN
// ════════════════════════════════════════════════
export default function App() {
  const {
    sensors, setSensors, decision, setDecision,
    isLive, setIsLive, growth, setGrowth,
    growthSpeed, setGrowthSpeed, sunAngle, setSunAngle,
    addHistoryPoint, showXAI, setShowXAI,
    autoIrrigate, setAutoIrrigate,
    showAdvanced, setShowAdvanced, updateAgents,
    computePredictions, predictions,
    plantHealthScore, soilStateLabel, diseasePressure, pestThreatLevel,
    setActiveScenario, lastSyncAgo,
  } = useTerraStore();

  const { sendCommand } = useTerraSocket();

  // Zone visibility
  const [zone1, setZone1] = useState(true);
  const [zone2, setZone2] = useState(true);
  const [zone3, setZone3] = useState(true);
  const [zone4, setZone4] = useState(true);

  // Toast alerts
  const prevDecision = useRef(decision.action);
  useEffect(() => {
    if (decision.action !== prevDecision.current) {
      if (decision.action === 'IRRIGATE_NOW') toast.success('🌊 Irrigation Started', { description: decision.reason });
      else if (decision.action === 'ALERT') toast.error('⚠️ System Alert', { description: decision.reason });
      prevDecision.current = decision.action;
    }
  }, [decision]);

  // Update agents + predictions whenever sensors change
  useEffect(() => { updateAgents(); computePredictions(); }, [sensors, updateAgents, computePredictions]);

  // Auto-Irrigation
  useEffect(() => {
    if (!autoIrrigate || isLive) return;
    if (sensors.soil_moisture < 0.3) {
      setDecision({ action: 'IRRIGATE_NOW', reason: 'Auto: Soil moisture below 30% threshold', loading: false });
    }
  }, [sensors.soil_moisture, autoIrrigate, isLive, setDecision]);

  // Backend Decision Fetch
  useEffect(() => {
    if (isLive) return;
    if (autoIrrigate && sensors.soil_moisture < 0.3) return;
    const fetchDecision = async () => {
      setDecision({ loading: true });
      try {
        const r = await fetch('http://localhost:8000/api/decide', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sensors) });
        const data = await r.json();
        setDecision({ ...data, loading: false });
      } catch { setDecision({ loading: false }); }
    };
    const timer = setTimeout(fetchDecision, 500);
    return () => clearTimeout(timer);
  }, [sensors, isLive, setDecision, autoIrrigate]);

  // Growth Engine
  useEffect(() => {
    if (isLive) return;
    const interval = setInterval(() => {
      setGrowth((prev: number) => {
        if (prev >= 1) return 1;
        const mf = Math.max(0, 1 - Math.abs(sensors.soil_moisture - 0.5) * 2);
        const sf = Math.max(0, 1 - sensors.cwsi);
        return Math.min(1, prev + 0.005 * mf * sf * growthSpeed);
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [sensors, growthSpeed, isLive, setGrowth]);

  // History
  useEffect(() => {
    const t = setInterval(() => {
      addHistoryPoint({
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        moisture: Math.round(sensors.soil_moisture * 100),
        stress: Math.round(sensors.cwsi * 100),
      });
    }, 5000);
    return () => clearInterval(t);
  }, [sensors, addHistoryPoint]);

  const isIrrigating = decision.action === 'IRRIGATE_NOW';

  // Helpers
  const formatSync = (s: number) => s < 60 ? `${s}s ago` : `${Math.floor(s / 60)}m ago`;

  const runScenario = (name: string, vals: any) => {
    setSensors(vals);
    setActiveScenario(name);
  };

  return (
    <div className="app-layout">
      {/* ═══════════════════════════════════════════ */}
      {/*  LEFT PANEL — 4-PILLAR DIGITAL TWIN       */}
      {/* ═══════════════════════════════════════════ */}
      <div className="left-panel">

        {/* ── Brand Header ── */}
        <div style={{ padding: '20px 20px 14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
            <Sprout size={20} style={{ color: 'var(--accent-green)' }} />
            <h1 style={{ fontSize: '1.2rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
              TERRA<span className="gradient-text">-AGENT</span>
            </h1>
            <span style={{ fontSize: '0.5rem', background: '#3B82F6', color: '#fff', padding: '1px 6px', borderRadius: 10, fontWeight: 700, marginLeft: 'auto' }}>DIGITAL TWIN</span>
          </div>
          <p style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>
            Edge AI · Multi-Agent · Predictive Agriculture
          </p>
        </div>

        <div className="divider" />

        {/* ═══ ZONE 1: GROUND TRUTH ═══ */}
        <div className="zone">
          <ZoneHeader icon={Cpu} label="Ground Truth" tag="LIVE" isOpen={zone1} onToggle={() => setZone1(!zone1)} tagColor="#22C55E" />
          {zone1 && (
            <div className="zone-body">
              {/* Hardware chips */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                <span className="chip chip-green"><Wifi size={9} /> ESP32: Online</span>
                <span className={`chip ${isIrrigating ? 'chip-blue' : 'chip-gray'}`}>
                  <Power size={9} /> Pump: {isIrrigating ? 'ON' : 'OFF'}
                </span>
                <span className="chip chip-amber"><BatteryCharging size={9} /> Solar: Charging</span>
                <span className="chip chip-gray"><Clock size={9} /> Sync: {formatSync(lastSyncAgo)}</span>
              </div>

              {/* Live sensor readouts */}
              <div className="sensor-grid">
                <div className="sensor-readout">
                  <Droplet size={12} color="var(--accent-blue)" />
                  <div>
                    <div className="sensor-val">{(sensors.soil_moisture * 100).toFixed(0)}%</div>
                    <div className="sensor-lbl">Soil Moisture</div>
                  </div>
                </div>
                <div className="sensor-readout">
                  <Thermometer size={12} color="var(--accent-amber)" />
                  <div>
                    <div className="sensor-val">{sensors.temperature.toFixed(0)}°C</div>
                    <div className="sensor-lbl">Canopy Temp</div>
                  </div>
                </div>
                <div className="sensor-readout">
                  <CloudRain size={12} color="#6366F1" />
                  <div>
                    <div className="sensor-val">{sensors.humidity.toFixed(0)}%</div>
                    <div className="sensor-lbl">Humidity</div>
                  </div>
                </div>
                <div className="sensor-readout">
                  <Activity size={12} color="var(--accent-red)" />
                  <div>
                    <div className="sensor-val">{(sensors.cwsi * 100).toFixed(0)}%</div>
                    <div className="sensor-lbl">CWSI Stress</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="divider" />

        {/* ═══ ZONE 2: MULTI-AGENT SYNTHESIS ═══ */}
        <div className="zone">
          <ZoneHeader icon={Shield} label="Agent Synthesis" tag="7 AGENTS" isOpen={zone2} onToggle={() => setZone2(!zone2)} tagColor="#6366F1" />
          {zone2 && (
            <div className="zone-body">
              <div className="synthesis-grid">
                <div className="synthesis-card">
                  <div className="synthesis-score" style={{ color: plantHealthScore > 60 ? '#22C55E' : plantHealthScore > 30 ? '#F59E0B' : '#EF4444' }}>
                    {plantHealthScore}
                  </div>
                  <div className="synthesis-label">Plant Health</div>
                  <div className="synthesis-sub">Score (0-100)</div>
                </div>
                <div className="synthesis-card">
                  <Sprout size={16} color="var(--accent-green)" />
                  <div className="synthesis-label">{(growth * 100).toFixed(0)}%</div>
                  <div className="synthesis-sub">Maturity</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                <div className="synthesis-row">
                  <Droplet size={11} color="var(--accent-blue)" />
                  <div>
                    <div style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-primary)' }}>Soil State</div>
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>{soilStateLabel}</div>
                  </div>
                </div>
                <div className="synthesis-row">
                  <Shield size={11} color="#6366F1" />
                  <div>
                    <div style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-primary)' }}>Disease Pressure</div>
                    <div style={{ fontSize: '0.6rem', color: diseasePressure.includes('CRITICAL') ? '#EF4444' : 'var(--text-secondary)' }}>{diseasePressure}</div>
                  </div>
                </div>
                <div className="synthesis-row">
                  <Bug size={11} color="#F59E0B" />
                  <div>
                    <div style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-primary)' }}>Pest Threat</div>
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>{pestThreatLevel}</div>
                  </div>
                </div>
              </div>

              <button onClick={() => setShowXAI(true)} style={{
                marginTop: 8, width: '100%', padding: '6px 0', borderRadius: 8,
                background: 'none', border: '1px solid var(--border)', cursor: 'pointer',
                fontSize: '0.6rem', fontWeight: 600, color: 'var(--accent-blue)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
              }}>
                <Eye size={10} /> View Agent Details & XAI
              </button>
            </div>
          )}
        </div>

        <div className="divider" />

        {/* ═══ ZONE 3: PREDICTIVE TIMELINE 🔥 ═══ */}
        <div className="zone">
          <ZoneHeader
            icon={Crosshair}
            label="Predictive Timeline"
            tag={predictions.length > 0 && predictions[3]?.mortality > 10 ? `${predictions[3].mortality}% RISK` : 'SAFE'}
            isOpen={zone3}
            onToggle={() => setZone3(!zone3)}
            tagColor={predictions.length > 0 && predictions[3]?.mortality > 25 ? '#EF4444' : predictions[3]?.mortality > 10 ? '#F59E0B' : '#22C55E'}
          />
          {zone3 && (
            <div className="zone-body">
              <PredictiveTimeline />
            </div>
          )}
        </div>

        <div className="divider" />

        {/* ═══ ZONE 4: WHAT-IF ENGINE ═══ */}
        <div className="zone">
          <ZoneHeader icon={MessageSquare} label="What-If Engine" tag="SIM" isOpen={zone4} onToggle={() => setZone4(!zone4)} tagColor="#3B82F6" />
          {zone4 && (
            <div className="zone-body">
              <WhatIfEngine />
            </div>
          )}
        </div>

        <div className="divider" />

        {/* ── Controls (collapsible) ── */}
        <div className="zone">
          <ZoneHeader icon={Zap} label="Simulation Controls" isOpen={!isLive} onToggle={() => setIsLive(!isLive)} />
          {!isLive && (
            <div className="zone-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <ControlSlider label="Soil Moisture" value={sensors.soil_moisture} onChange={(v) => setSensors({ soil_moisture: v })} icon={Droplet} />
              <ControlSlider label="Rain Forecast" value={sensors.rain_prob} onChange={(v) => setSensors({ rain_prob: v })} icon={CloudRain} />
              <ControlSlider label="Plant Stress" value={sensors.cwsi} onChange={(v) => setSensors({ cwsi: v })} icon={Thermometer} />
              <ControlSlider label="Growth Speed" value={growthSpeed / 5} onChange={(v) => setGrowthSpeed(v * 5)} icon={Zap} />
              <ControlSlider label="Time of Day" value={sunAngle / Math.PI} onChange={(v) => setSunAngle(v * Math.PI)} icon={Sun} />

              <button onClick={() => setShowAdvanced(!showAdvanced)}
                style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.62rem', color: 'var(--accent-blue)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, padding: '2px 0' }}>
                {showAdvanced ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                {showAdvanced ? 'Hide' : 'Show'} Advanced
              </button>

              {showAdvanced && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingLeft: 8, borderLeft: '2px solid var(--border)' }}>
                  <ControlSlider label="Temperature" value={(sensors.temperature - 10) / 40} onChange={(v) => setSensors({ temperature: 10 + v * 40 })} icon={Thermometer} />
                  <ControlSlider label="Humidity" value={sensors.humidity / 100} onChange={(v) => setSensors({ humidity: v * 100 })} icon={CloudRain} />
                  <ControlSlider label="Leaf Wetness" value={sensors.leaf_wetness} onChange={(v) => setSensors({ leaf_wetness: v })} icon={Leaf} />
                  <ControlSlider label="Soil EC" value={sensors.soil_ec / 4} onChange={(v) => setSensors({ soil_ec: v * 4 })} icon={Gauge} />
                </div>
              )}

              {/* Scenarios */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginTop: 4 }}>
                <button className="scenario-btn drought" onClick={() => runScenario('Drought', { soil_moisture: 0.15, rain_prob: 0.1, cwsi: 0.8, humidity: 30, leaf_wetness: 0.1, temperature: 34 })}>
                  <Activity size={10} /> Drought
                </button>
                <button className="scenario-btn storm" onClick={() => runScenario('Storm', { soil_moisture: 0.5, rain_prob: 0.85, cwsi: 0.3, humidity: 88, leaf_wetness: 0.9, temperature: 24 })}>
                  <CloudRain size={10} /> Storm
                </button>
                <button className="scenario-btn optimal" onClick={() => runScenario('Optimal', { soil_moisture: 0.45, rain_prob: 0.1, cwsi: 0.15, humidity: 50, leaf_wetness: 0.2, temperature: 26 })}>
                  <Sun size={10} /> Optimal
                </button>
                <button className="scenario-btn reset" onClick={() => { runScenario('Disease Risk', { soil_moisture: 0.45, rain_prob: 0.4, cwsi: 0.3, humidity: 82, leaf_wetness: 0.8, temperature: 27 }); setShowXAI(true); }}>
                  <Bug size={10} /> Disease
                </button>
              </div>

              {/* Irrigation */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                <button onClick={() => sendCommand('FORCE_IRRIGATION')} style={{
                  flex: 1, padding: '10px 0', borderRadius: 10,
                  background: isIrrigating ? '#22C55E' : '#3B82F6', color: '#fff', fontWeight: 700, fontSize: '0.72rem',
                  border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  transition: 'all 0.2s', boxShadow: '0 2px 8px rgba(59,130,246,0.15)',
                }}>
                  <Power size={13} /> {isIrrigating ? '● IRRIGATING' : 'IRRIGATE'}
                </button>
                <button onClick={() => setAutoIrrigate(!autoIrrigate)} style={{
                  padding: '10px', borderRadius: 10, border: '1px solid var(--border)',
                  background: autoIrrigate ? '#F0FDF4' : '#fff', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.6rem', fontWeight: 700,
                  color: autoIrrigate ? '#22C55E' : '#9CA3AF',
                }}>
                  {autoIrrigate ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                  AUTO
                </button>
              </div>

              <button className="scenario-btn reset" onClick={() => setGrowth(0.1)}>
                <RefreshCw size={10} /> Re-Plant Field
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          marginTop: 'auto', padding: '10px 20px', borderTop: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          fontSize: '0.58rem', color: 'var(--text-muted)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div className="status-dot active" />
            <span>TERRA-AGENT v4.0</span>
          </div>
          <span>{ROWS * COLS} crops · 7 agents · 72h foresight</span>
        </div>
      </div>

      {/* ═══════════════════════════════════════════ */}
      {/*  3D VIEWPORT                              */}
      {/* ═══════════════════════════════════════════ */}
      <div className="viewport">
        <Canvas shadows dpr={[1, 1.5]} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}>
          <Suspense fallback={null}>
            <SceneContent />
            <EffectComposer multisampling={0}>
              <Bloom intensity={0.5} luminanceThreshold={0.9} luminanceSmoothing={0.03} resolutionScale={0.4} />
            </EffectComposer>
          </Suspense>
        </Canvas>
        <div className="viewport-badge">
          <Eye size={10} />
          <span>3D Digital Twin · {ROWS * COLS} Plants · Predictive Engine</span>
        </div>
      </div>

      <ExplainabilityModal isOpen={showXAI} onClose={() => setShowXAI(false)} sensors={sensors} />
      <Toaster position="top-right" richColors />
    </div>
  );
}

// ════════════════════════════════════════════════
//  3D SCENE
// ════════════════════════════════════════════════
function SceneContent() {
  const sensors = useTerraStore(s => s.sensors);
  const decision = useTerraStore(s => s.decision);
  const growth = useTerraStore(s => s.growth);
  const sunAngle = useTerraStore(s => s.sunAngle);
  const lightningIntensity = useTerraStore(s => s.lightningIntensity);

  const isNight = sunAngle < 0 || sunAngle > Math.PI;
  const isGoldenHour = (sunAngle >= 0 && sunAngle < 0.4) || (sunAngle > 2.7 && sunAngle <= Math.PI);
  const skyColor = isNight ? '#080818' : isGoldenHour ? '#FFB87A' : '#C8DDF0';

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 25, 80]} />

      <PerspectiveCamera makeDefault position={[10, 8, 10]} fov={40} />
      <OrbitControls enablePan={false} maxPolarAngle={Math.PI / 2.1} minDistance={6} maxDistance={22} enableDamping dampingFactor={0.05} />

      <Environment preset={isNight ? 'night' : 'city'} />
      <ambientLight intensity={THREE.MathUtils.lerp(0.15, 0.6, Math.sin(sunAngle)) + lightningIntensity * 0.3} color="#FFF8F0" />
      <directionalLight
        position={[Math.cos(sunAngle) * 12, Math.sin(sunAngle) * 12, 5]}
        intensity={THREE.MathUtils.lerp(0.2, 1.8, Math.sin(sunAngle)) + lightningIntensity}
        color={lightningIntensity > 0 ? '#E0E8FF' : (isGoldenHour ? '#FFAA66' : '#FFFAE8')}
        castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024}
        shadow-camera-far={25} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10}
      />
      <hemisphereLight args={['#87CEEB', '#8B7355', 0.25]} />

      {isNight && <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />}

      <Soil moisture={sensors.soil_moisture} />
      <PlotBoundary />

      <group>
        {cropGrid.map(crop => (
          <group key={crop.key} position={crop.position} scale={crop.scale} rotation={[0, crop.rotY, 0]}>
            <Crop position={[0, 0, 0]} cwsi={sensors.cwsi} growth={growth} />
          </group>
        ))}
      </group>

      <Sprinkler active={decision.action === 'IRRIGATE_NOW'} />
      <WaterTank position={[-6, 0, 0]} />
      <SolarPanel position={[6, 0, 0]} />
      <WeatherSystem />

      <ContactShadows opacity={0.35} scale={20} blur={12} far={8} color="#3A2A18" />
      <BakeShadows />
    </>
  );
}
