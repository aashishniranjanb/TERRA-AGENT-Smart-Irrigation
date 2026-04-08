import { Suspense } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis } from 'recharts';
import { Terminal, Shield, Droplet, Sprout, CloudRain, Bug, Skull, Wrench, AlertTriangle } from 'lucide-react';
import { useTerraStore } from '../../store/useTerraStore';

interface ExplainabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  sensors: any; // Kept for backwards compatibility if passed, but we use store mostly now
}

export const ExplainabilityModal = ({ isOpen, onClose }: ExplainabilityModalProps) => {
  const { sensors, agents, decision } = useTerraStore();

  // Mapping string names to icons
  const agentIcons: Record<string, any> = {
    'Plant Health': Sprout,
    'Soil Health': Droplet,
    'Weather': CloudRain,
    'Disease': Shield,
    'Pest': Bug,
    'Mortality': Skull,
    'Pump': Wrench,
  };

  const statusColors: Record<string, string> = {
    normal: '#22C55E',
    warning: '#F59E0B',
    critical: '#EF4444',
  };

  const statusBgColors: Record<string, string> = {
    normal: '#DCFCE7', // green-100
    warning: '#FEF3C7', // amber-100
    critical: '#FEE2E2', // red-100
  };

  // Mock semantic weights to show which factors are driving the decision right now
  const isDiseaseRisk = sensors.humidity > 70 && sensors.leaf_wetness > 0.5;
  const isDrought = sensors.soil_moisture < 0.3;
  const isStorm = sensors.rain_prob > 0.7;

  const radarData = [
    { subject: 'Soil Agent', factor: isDrought ? 95 : 20, fullMark: 100 },
    { subject: 'Weather Agent', factor: isStorm ? 95 : sensors.rain_prob * 100, fullMark: 100 },
    { subject: 'Plant Agent', factor: sensors.cwsi * 100, fullMark: 100 },
    { subject: 'Disease Agent', factor: isDiseaseRisk ? 90 : 10, fullMark: 100 },
    { subject: 'Pest Agent', factor: (sensors.temperature > 25 && sensors.humidity > 60) ? 80 : 15, fullMark: 100 },
  ];

  return (
    <Transition show={isOpen} as={Suspense} fallback={null}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Dialog.Panel className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col md:flex-row">
            
            {/* ── Left Column: Multi-Agent Neural Logic ── */}
            <div className="w-full md:w-[55%] p-6 bg-[#FAFAFA] border-r border-[#E5E7EB]">
              <Dialog.Title className="text-lg font-bold mb-1 flex items-center gap-2 text-gray-900">
                <Terminal size={18} className="text-blue-600" /> Multi-Agent Consensus
              </Dialog.Title>
              <p className="text-xs text-gray-500 mb-5">AI Agents analyze heterogeneous farm data to predict risks and prescribe actions.</p>
              
              <div className="flex flex-col gap-3 max-h-[340px] overflow-y-auto pr-2">
                {agents.map((agent) => {
                  const Icon = agentIcons[agent.name] || Terminal;
                  const isAlert = agent.status === 'warning' || agent.status === 'critical';
                  return (
                    <div 
                      key={agent.name} 
                      className={`p-3 rounded-lg border flex items-start gap-3 transition-all ${isAlert ? 'shadow-md border-transparent bg-white' : 'border-gray-200 bg-gray-50'}`}
                    >
                      <div className="p-2 rounded-full" style={{ backgroundColor: statusBgColors[agent.status], color: statusColors[agent.status] }}>
                        <Icon size={16} strokeWidth={2.5} />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-0.5">
                          <span className="text-sm font-bold text-gray-800">{agent.name}</span>
                          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full`} style={{ color: statusColors[agent.status], backgroundColor: statusBgColors[agent.status] }}>
                            {agent.status}
                          </span>
                        </div>
                        <p className={`text-xs ${isAlert ? 'font-medium text-gray-700' : 'text-gray-500'}`}>
                          {agent.message}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── Right Column: Master Decision Engine ── */}
            <div className="w-full md:w-[45%] p-6 flex flex-col bg-white">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Master Decision Engine</h3>
              
              {/* Radar Chart (Feature Weights) */}
              <div className="h-48 w-full -ml-4 mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                    <PolarGrid stroke="#E5E7EB" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#6B7280', fontWeight: 600 }} />
                    <Radar
                      name="Activation Logic"
                      dataKey="factor"
                      stroke="#3B82F6"
                      fill="#3B82F6"
                      fillOpacity={0.3}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="flex bg-gray-50 rounded-xl p-4 border border-gray-100 flex-col gap-2 mt-auto">
                <div className="text-xs text-gray-500 font-bold mb-1">FINAL SYSTEM OUTPUT:</div>
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-blue-100 text-blue-700`}>
                    {decision.action === 'IRRIGATE_NOW' ? <Droplet size={18} /> : 
                     decision.action === 'ALERT' ? <AlertTriangle size={18} className="text-red-600" /> : 
                     <Shield size={18} />}
                  </div>
                  <span className="text-xl font-bold tracking-tight">{decision.action}</span>
                </div>
                <div className="text-sm text-gray-600 italic border-l-2 border-gray-300 pl-3 py-1 mt-2">
                  "{decision.reason}"
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full mt-4 py-3 rounded-xl bg-gray-900 text-white text-sm font-bold active:scale-95 transition-all shadow-md hover:bg-gray-800"
              >
                Acknowledge
              </button>
            </div>

          </Dialog.Panel>
        </div>
      </Dialog>
    </Transition>
  );
};
