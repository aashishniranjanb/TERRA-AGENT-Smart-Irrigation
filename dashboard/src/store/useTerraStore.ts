import { create } from 'zustand';

// ── Interfaces ──
interface SensorData {
  soil_moisture: number;
  rain_prob: number;
  cwsi: number;
  temperature: number;
  humidity: number;
  leaf_wetness: number;
  soil_ec: number;
}

interface DecisionData {
  action: string;
  reason: string;
  loading: boolean;
}

interface HistoryData {
  time: string;
  moisture: number;
  stress: number;
}

interface AgentStatus {
  name: string;
  status: 'normal' | 'warning' | 'critical' | 'offline';
  message: string;
}

interface PredictionNode {
  label: string;        // "T+0 (Now)", "T+24h", etc.
  hour: number;         // 0, 24, 48, 72
  title: string;        // Short headline
  description: string;  // One-line explanation
  risk: 'low' | 'moderate' | 'high' | 'critical';
  mortality: number;    // 0-100 projected mortality %
  pestMultiplier: number;
  moistureProjected: number;
}

interface TerraState {
  // Core
  sensors: SensorData;
  decision: DecisionData;
  isLive: boolean;
  growth: number;
  growthSpeed: number;
  sunAngle: number;
  history: HistoryData[];
  lightningIntensity: number;
  showXAI: boolean;

  // Multi-Agent
  agents: AgentStatus[];
  autoIrrigate: boolean;
  showAdvanced: boolean;
  pumpHealth: number;

  // Predictive Engine
  predictions: PredictionNode[];
  whatIfAction: string;
  whatIfResult: PredictionNode[];
  activeScenario: string;
  lastSyncAgo: number; // seconds since last cloud sync (simulated)

  // Synthesised states (derived)
  plantHealthScore: number;
  soilStateLabel: string;
  diseasePressure: string;
  pestThreatLevel: string;

  // Actions
  setSensors: (sensors: Partial<SensorData>) => void;
  setDecision: (decision: Partial<DecisionData>) => void;
  setIsLive: (isLive: boolean) => void;
  setGrowth: (growth: number | ((prev: number) => number)) => void;
  setGrowthSpeed: (speed: number) => void;
  setSunAngle: (angle: number) => void;
  addHistoryPoint: (point: HistoryData) => void;
  setLightningIntensity: (intensity: number) => void;
  setShowXAI: (showXAI: boolean) => void;
  setAutoIrrigate: (auto: boolean) => void;
  setShowAdvanced: (show: boolean) => void;
  setActiveScenario: (scenario: string) => void;
  updateAgents: () => void;
  computePredictions: () => void;
}

// ── Prediction Helper: deterministic projection model ──
function projectTimeline(sensors: SensorData): { predictions: PredictionNode[]; whatIfAction: string; whatIfResult: PredictionNode[] } {
  const isDiseaseRisk = sensors.humidity > 70 && sensors.leaf_wetness > 0.5;
  const isDrought = sensors.soil_moisture < 0.35;
  const isStorm = sensors.rain_prob > 0.6;
  const isPest = sensors.temperature > 25 && sensors.humidity > 60;
  const isStressed = sensors.cwsi > 0.5;

  // ── Moisture depletion model ──
  const dailyEvap = 0.08 + (sensors.temperature - 20) * 0.004; // evap rate per 24h
  const moist0 = sensors.soil_moisture;
  const moist24 = Math.max(0, moist0 - dailyEvap + (isStorm ? 0.15 : 0));
  const moist48 = Math.max(0, moist24 - dailyEvap * 0.9);
  const moist72 = Math.max(0, moist48 - dailyEvap * 0.8);

  // ── Pest growth model ──
  const pestBase = isPest ? 1.8 : 1.0;
  const pest24 = isPest ? pestBase * 1.3 : 1.0;
  const pest48 = isPest ? pest24 * 1.4 : 1.0;
  const pest72 = isPest ? pest48 * 1.2 : 1.0;

  // ── Mortality model (compound stressors) ──
  const diseaseFactor = isDiseaseRisk ? 0.15 : 0.01;
  const droughtFactor = isDrought ? 0.12 : 0.02;
  const pestFactor = isPest ? 0.08 : 0.01;
  const stressFactor = isStressed ? 0.05 : 0.0;

  const mort0 = Math.min(100, Math.round((diseaseFactor + droughtFactor + pestFactor + stressFactor) * 30));
  const mort24 = Math.min(100, Math.round(mort0 + (diseaseFactor * 80 + droughtFactor * 40 + pestFactor * 30)));
  const mort48 = Math.min(100, Math.round(mort24 + (diseaseFactor * 100 + droughtFactor * 50 + pestFactor * 40)));
  const mort72 = Math.min(100, Math.round(mort48 + (diseaseFactor * 60 + droughtFactor * 30 + pestFactor * 20)));

  const riskForMort = (m: number): 'low' | 'moderate' | 'high' | 'critical' =>
    m < 5 ? 'low' : m < 15 ? 'moderate' : m < 35 ? 'high' : 'critical';

  // ── T+0 description ──
  let t0Desc = 'All systems nominal. No visible damage.';
  if (isDrought) t0Desc = 'Soil moisture critically low. Wilting onset.';
  else if (isDiseaseRisk) t0Desc = 'High humidity + leaf wetness detected. Spore conditions active.';
  else if (isPest) t0Desc = 'Warm, humid microclimate. Pest growth baseline elevated.';
  else if (isStressed) t0Desc = 'Canopy temperature elevated. Moderate water stress.';

  // ── T+24h ──
  let t24Title = 'Stable outlook';
  let t24Desc = 'Conditions expected to remain within safe range.';
  if (isStorm) { t24Title = 'Rain incoming'; t24Desc = `Weather API: ${(sensors.rain_prob * 100).toFixed(0)}% precip. Humidity spike projected.`; }
  else if (isDrought) { t24Title = 'Soil depletion accelerating'; t24Desc = `Moisture → ${(moist24 * 100).toFixed(0)}%. Root zone stress increasing.`; }
  else if (isDiseaseRisk) { t24Title = 'Fungal window active'; t24Desc = `Spore germination likely. Pest multiplier: ${pest24.toFixed(1)}x.`; }
  else if (isPest) { t24Title = 'Pest multiplier rising'; t24Desc = `Population growth rate: ${pest24.toFixed(1)}x baseline.`; }

  // ── T+48h ──
  let t48Title = 'Continued stability';
  let t48Desc = 'No critical threshold breaches expected.';
  if (isDiseaseRisk) { t48Title = '⚠ Outbreak threshold'; t48Desc = `Critical spore density reached. Visible lesions expected within 12h.`; }
  else if (isDrought) { t48Title = 'Severe dehydration zone'; t48Desc = `Moisture → ${(moist48 * 100).toFixed(0)}%. Permanent wilting point approaching.`; }
  else if (isPest && isStorm) { t48Title = 'Compound threat'; t48Desc = 'Post-rain humidity + pest population = accelerated damage.'; }
  else if (isPest) { t48Title = 'Pest critical mass'; t48Desc = `Population at ${pest48.toFixed(1)}x. Leaf damage visible.`; }

  // ── T+72h ──
  let t72Title = 'Safe projection';
  let t72Desc = 'Projected crop mortality negligible. System healthy.';
  if (mort72 > 25) { t72Title = `⛔ Mortality: ${mort72}%`; t72Desc = `Projected ${mort72}% crop loss if no intervention taken.`; }
  else if (mort72 > 10) { t72Title = `⚠ Mortality: ${mort72}%`; t72Desc = `Moderate yield reduction expected without action.`; }
  else if (mort72 > 3) { t72Title = `Low risk: ${mort72}%`; t72Desc = 'Minor stress. Monitor closely.'; }

  const predictions: PredictionNode[] = [
    { label: 'T+0 (Now)', hour: 0, title: 'Current State', description: t0Desc, risk: riskForMort(mort0), mortality: mort0, pestMultiplier: pestBase, moistureProjected: moist0 },
    { label: 'T+24h', hour: 24, title: t24Title, description: t24Desc, risk: riskForMort(mort24), mortality: mort24, pestMultiplier: pest24, moistureProjected: moist24 },
    { label: 'T+48h', hour: 48, title: t48Title, description: t48Desc, risk: riskForMort(mort48), mortality: mort48, pestMultiplier: pest48, moistureProjected: moist48 },
    { label: 'T+72h', hour: 72, title: t72Title, description: t72Desc, risk: riskForMort(mort72), mortality: mort72, pestMultiplier: pest72, moistureProjected: moist72 },
  ];

  // ── What-If: simulate intervention ──
  let whatIfAction = 'No intervention required';
  if (isDiseaseRisk && isDrought) whatIfAction = 'APPLY FUNGICIDE + IRRIGATE 15min';
  else if (isDiseaseRisk) whatIfAction = 'APPLY FUNGICIDE + DELAY IRRIGATION 24h';
  else if (isDrought) whatIfAction = 'IRRIGATE 20min + REDUCE EVAPORATION (mulch)';
  else if (isPest) whatIfAction = 'DEPLOY BIO-CONTROL + MONITOR 48h';
  else if (isStorm) whatIfAction = 'DELAY IRRIGATION + OPEN DRAINAGE';
  else if (isStressed) whatIfAction = 'LIGHT IRRIGATION 10min + SHADE CANOPY';

  // Intervention reduces mortality drastically
  const interventionFactor = 0.08; // reduces mortality to ~8% of no-action
  const whatIfResult: PredictionNode[] = predictions.map(p => ({
    ...p,
    mortality: p.hour === 0 ? p.mortality : Math.max(0, Math.round(p.mortality * interventionFactor)),
    risk: p.hour === 0 ? p.risk : riskForMort(Math.round(p.mortality * interventionFactor)),
    title: p.hour === 0 ? p.title : (Math.round(p.mortality * interventionFactor) < 3 ? '✓ Controlled' : `Reduced: ${Math.round(p.mortality * interventionFactor)}%`),
    description: p.hour === 0 ? p.description : `Post-intervention: mortality risk → ${Math.round(p.mortality * interventionFactor)}%`,
  }));

  return { predictions, whatIfAction, whatIfResult };
}

// ── Synthesis helpers ──
function computeSynthesis(sensors: SensorData) {
  // Plant health: inverse of CWSI weighted by mortality agent
  const plantHealthScore = Math.round(Math.max(0, Math.min(100, (1 - sensors.cwsi) * 100 - (sensors.soil_moisture < 0.2 ? 20 : 0))));

  // Soil state
  let soilStateLabel = 'Optimal — roots healthy';
  if (sensors.soil_moisture < 0.15) soilStateLabel = 'Critical Drought — permanent wilting imminent';
  else if (sensors.soil_moisture < 0.3) soilStateLabel = 'Dry — water stress building';
  else if (sensors.soil_moisture > 0.85) soilStateLabel = 'Waterlogged — roots suffocating';
  else if (sensors.soil_moisture > 0.7) soilStateLabel = 'Slightly wet — monitor drainage';

  // Disease pressure
  let diseasePressure = 'Low — no active threat';
  if (sensors.humidity > 75 && sensors.leaf_wetness > 0.7 && sensors.temperature > 22 && sensors.temperature < 30) {
    diseasePressure = 'CRITICAL — Fungal outbreak window (48h)';
  } else if (sensors.humidity > 65 && sensors.leaf_wetness > 0.5) {
    diseasePressure = 'Moderate — spore conditions developing';
  }

  // Pest threat
  let pestThreatLevel = 'Low — population suppressed';
  if (sensors.temperature > 30 && sensors.humidity > 70) pestThreatLevel = 'HIGH — explosive growth conditions';
  else if (sensors.temperature > 25 && sensors.humidity > 60) pestThreatLevel = 'Elevated — favorable conditions';

  return { plantHealthScore, soilStateLabel, diseasePressure, pestThreatLevel };
}

export const useTerraStore = create<TerraState>((set, get) => ({
  sensors: {
    soil_moisture: 0.35,
    rain_prob: 0.2,
    cwsi: 0.4,
    temperature: 28,
    humidity: 55,
    leaf_wetness: 0.3,
    soil_ec: 1.2,
  },
  decision: { action: 'SKIP', reason: 'Stable conditions', loading: false },
  isLive: false,
  growth: 0.2,
  growthSpeed: 1.0,
  sunAngle: Math.PI / 4,
  history: [],
  lightningIntensity: 0,
  showXAI: false,

  // Multi-Agent defaults
  agents: [
    { name: 'Plant Health', status: 'normal', message: 'CWSI within range' },
    { name: 'Soil Health', status: 'normal', message: 'Moisture adequate' },
    { name: 'Weather', status: 'normal', message: 'Clear forecast' },
    { name: 'Disease', status: 'normal', message: 'No risk detected' },
    { name: 'Pest', status: 'normal', message: 'Population low' },
    { name: 'Mortality', status: 'normal', message: 'No anomalies' },
    { name: 'Pump', status: 'normal', message: 'System ready' },
  ],
  autoIrrigate: true,
  showAdvanced: false,
  pumpHealth: 95,

  // Prediction defaults
  predictions: [],
  whatIfAction: 'No intervention required',
  whatIfResult: [],
  activeScenario: 'Default',
  lastSyncAgo: 120,

  // Synthesis defaults
  plantHealthScore: 60,
  soilStateLabel: 'Optimal — roots healthy',
  diseasePressure: 'Low — no active threat',
  pestThreatLevel: 'Low — population suppressed',

  setSensors: (partial) => set((state) => ({
    sensors: { ...state.sensors, ...partial }
  })),

  setDecision: (partial) => set((state) => ({
    decision: { ...state.decision, ...partial }
  })),

  setIsLive: (isLive) => set({ isLive }),

  setGrowth: (growth) => set((state) => ({
    growth: typeof growth === 'function' ? growth(state.growth) : growth
  })),

  setGrowthSpeed: (growthSpeed) => set({ growthSpeed }),
  setSunAngle: (sunAngle) => set({ sunAngle }),

  addHistoryPoint: (point) => set((state) => ({
    history: [...state.history.slice(-29), point]
  })),

  setLightningIntensity: (lightningIntensity) => set({ lightningIntensity }),
  setShowXAI: (showXAI) => set({ showXAI }),
  setAutoIrrigate: (autoIrrigate) => set({ autoIrrigate }),
  setShowAdvanced: (showAdvanced) => set({ showAdvanced }),
  setActiveScenario: (activeScenario) => set({ activeScenario }),

  // Recalculate agent statuses + synthesis from sensor data
  updateAgents: () => {
    const { sensors } = get();
    const agents: AgentStatus[] = [
      {
        name: 'Plant Health',
        status: sensors.cwsi > 0.7 ? 'critical' : sensors.cwsi > 0.4 ? 'warning' : 'normal',
        message: sensors.cwsi > 0.7 ? 'SEVERE STRESS — immediate action' :
          sensors.cwsi > 0.4 ? 'Moderate stress detected' : 'Healthy canopy',
      },
      {
        name: 'Soil Health',
        status: sensors.soil_moisture < 0.2 ? 'critical' : sensors.soil_moisture < 0.35 ? 'warning' :
          sensors.soil_moisture > 0.85 ? 'warning' : 'normal',
        message: sensors.soil_moisture < 0.2 ? 'CRITICAL DRY' :
          sensors.soil_moisture < 0.35 ? 'Below optimal' :
          sensors.soil_moisture > 0.85 ? 'Waterlogging risk' : 'Optimal',
      },
      {
        name: 'Weather',
        status: sensors.rain_prob > 0.7 ? 'warning' : 'normal',
        message: sensors.rain_prob > 0.7 ? `Storm likely (${(sensors.rain_prob * 100).toFixed(0)}%)` : 'Clear',
      },
      {
        name: 'Disease',
        status: (sensors.humidity > 75 && sensors.leaf_wetness > 0.7 && sensors.temperature > 22 && sensors.temperature < 30) ? 'critical' :
          (sensors.humidity > 65 && sensors.leaf_wetness > 0.5) ? 'warning' : 'normal',
        message: (sensors.humidity > 75 && sensors.leaf_wetness > 0.7) ? 'FUNGAL RISK — 48h' :
          (sensors.humidity > 65 && sensors.leaf_wetness > 0.5) ? 'Moderate conditions' : 'Low risk',
      },
      {
        name: 'Pest',
        status: (sensors.temperature > 25 && sensors.humidity > 60) ? 'warning' : 'normal',
        message: (sensors.temperature > 25 && sensors.humidity > 60) ? 'Favorable pest conditions' : 'Suppressed',
      },
      {
        name: 'Mortality',
        status: (sensors.soil_moisture > 0.3 && sensors.cwsi > 0.7) ? 'critical' :
          (sensors.cwsi > 0.6 && sensors.soil_moisture > 0.4) ? 'warning' : 'normal',
        message: (sensors.soil_moisture > 0.3 && sensors.cwsi > 0.7) ? 'ANOMALY — root/disease' :
          (sensors.cwsi > 0.6 && sensors.soil_moisture > 0.4) ? 'Unusual pattern' : 'Nominal',
      },
      { name: 'Pump', status: 'normal', message: 'Operational' },
    ];

    const synthesis = computeSynthesis(sensors);
    set({ agents, ...synthesis });
  },

  // Run predictive model
  computePredictions: () => {
    const { sensors } = get();
    const { predictions, whatIfAction, whatIfResult } = projectTimeline(sensors);
    set({ predictions, whatIfAction, whatIfResult });
  },
}));
