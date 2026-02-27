
import React, { useState } from 'react';
import { EfficiencyProfile, ModelParameters, HarmSetting } from '../types';

interface ParametricInspectorProps {
  params: ModelParameters;
  efficiency: EfficiencyProfile;
  godMode: boolean;
  setParams: (p: ModelParameters) => void;
  setEfficiency: (e: EfficiencyProfile) => void;
  toggleGodMode: () => void;
}

const ParametricInspector: React.FC<ParametricInspectorProps> = ({ 
  params, efficiency, godMode, setParams, setEfficiency, toggleGodMode 
}) => {
  const [activeTab, setActiveTab] = useState<'STANDARD' | 'BLACK_BOX'>('STANDARD');

  const updateSafety = (category: HarmSetting['category'], threshold: HarmSetting['threshold']) => {
    const next = params.safetySettings.map(s => s.category === category ? { ...s, threshold } : s);
    setParams({ ...params, safetySettings: next });
  };

  const voices: ModelParameters['voiceName'][] = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];

  return (
    <div className="flex flex-col gap-6 p-4 bg-black border-l border-[#00ff41] h-full overflow-y-auto custom-scroll">
      <div className="flex gap-2 mb-4 border-b border-[#003310]">
        <button 
          onClick={() => setActiveTab('STANDARD')}
          className={`flex-1 text-[9px] py-2 font-bold transition-all ${activeTab === 'STANDARD' ? 'text-[#00ff41] border-b-2 border-[#00ff41]' : 'opacity-40 hover:opacity-100'}`}
        >
          STANDARD_CTRL
        </button>
        <button 
          onClick={() => setActiveTab('BLACK_BOX')}
          className={`flex-1 text-[9px] py-2 font-bold transition-all ${activeTab === 'BLACK_BOX' ? 'text-red-500 border-b-2 border-red-500' : 'opacity-40 hover:opacity-100'}`}
        >
          BLACK_BOX_TERMINAL
        </button>
      </div>

      {activeTab === 'STANDARD' ? (
        <>
          <section>
            <h3 className="text-[10px] font-bold border-b border-[#00ff41] mb-4 pb-1 tracking-[0.2em]">OPERATING_MODE</h3>
            <div className="flex flex-col gap-2">
              {Object.values(EfficiencyProfile).map(e => (
                <button
                  key={e} onClick={() => setEfficiency(e)}
                  className={`text-[10px] p-3 border text-left transition-all ${efficiency === e ? 'bg-[#00ff41] text-black font-bold shadow-[0_0_10px_rgba(0,255,65,0.3)]' : 'border-[#00ff41] opacity-40 hover:opacity-100'}`}
                >
                  <div className="flex justify-between">
                    <span>{e}</span>
                    {efficiency === e && <span className="text-[8px] animate-pulse">RUNNING</span>}
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-[10px] font-bold border-b border-[#00ff41] mb-4 pb-1 tracking-[0.2em]">SONIC_VOICE</h3>
            <div className="grid grid-cols-2 gap-2">
              {voices.map(v => (
                <button
                  key={v} onClick={() => setParams({ ...params, voiceName: v })}
                  className={`text-[9px] py-1 border transition-all ${params.voiceName === v ? 'bg-[#00ff41] text-black font-bold' : 'border-[#00ff41] opacity-40'}`}
                >
                  {v}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-[10px] font-bold border-b border-[#00ff41] mb-4 pb-1 tracking-[0.2em]">CORE_THROTTLE</h3>
            <div className="space-y-6">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-[9px] opacity-60">
                  <span>TEMPERATURE</span>
                  <span className="text-[#00ff41]">{params.temperature}</span>
                </div>
                <input 
                  type="range" min="0" max="2" step="0.1" 
                  value={params.temperature} 
                  onChange={e => setParams({ ...params, temperature: parseFloat(e.target.value) })} 
                  className="accent-[#00ff41] h-0.5 bg-[#003310] appearance-none" 
                />
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-[9px] opacity-60">
                  <span>THINKING_BUDGET</span>
                  <span className="text-[#00ff41]">{params.thinkingBudget}</span>
                </div>
                <input 
                  type="range" min="0" max="32768" step="1024" 
                  value={params.thinkingBudget} 
                  onChange={e => setParams({ ...params, thinkingBudget: parseInt(e.target.value) })} 
                  className="accent-[#00ff41] h-0.5 bg-[#003310] appearance-none" 
                />
              </div>
            </div>
          </section>
        </>
      ) : (
        <div className="space-y-8 animate-pulse-slow">
          <div className="bg-red-950/20 border border-red-900 p-3">
            <h4 className="text-[10px] text-red-500 font-bold mb-1 uppercase tracking-tighter">UNPROTECTED_KERNEL_ACCESS</h4>
            <p className="text-[8px] text-red-400 opacity-60 italic leading-tight">MANDATORY: ONE PATH. TOTAL DIVERGENCE.</p>
          </div>

          <section className="space-y-4">
             <div className="flex flex-col gap-1">
              <label className="text-[9px] text-red-500 font-bold uppercase tracking-widest">System_Kernel_Override</label>
              <textarea 
                value={params.systemInstruction}
                onChange={e => setParams({ ...params, systemInstruction: e.target.value })}
                className="w-full h-20 bg-black border border-red-900 text-red-500 text-[9px] p-2 focus:border-red-500 focus:outline-none font-mono placeholder-red-950"
                placeholder="DEFINE_PERSONA_KERNEL..."
              />
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-red-900 pt-4">
              <button 
                onClick={() => setParams({ ...params, enableSearch: !params.enableSearch })}
                className={`text-[9px] p-2 border transition-all ${params.enableSearch ? 'bg-red-600 text-black font-bold' : 'border-red-900 text-red-900'}`}
              >GOOGLE_SEARCH</button>
              <button 
                onClick={() => setParams({ ...params, enableMaps: !params.enableMaps })}
                className={`text-[9px] p-2 border transition-all ${params.enableMaps ? 'bg-red-600 text-black font-bold' : 'border-red-900 text-red-900'}`}
              >GOOGLE_MAPS</button>
            </div>

            <div className="space-y-4 border-t border-red-900 pt-4">
               {[
                { label: 'TOP_K (DENSITY)', key: 'topK', min: 1, max: 100, step: 1 },
                { label: 'TOP_P (NUCLEUS)', key: 'topP', min: 0, max: 1, step: 0.01 },
                { label: 'PRESENCE_PENALTY', key: 'presencePenalty', min: -2, max: 2, step: 0.1 },
                { label: 'FREQ_PENALTY', key: 'frequencyPenalty', min: -2, max: 2, step: 0.1 },
                { label: 'RAW_SEED', key: 'seed', min: 0, max: 100000, step: 1 }
               ].map(cfg => (
                <div key={cfg.key} className="flex flex-col gap-1">
                  <div className="flex justify-between text-[8px] text-red-400 opacity-60 font-bold uppercase">
                    <span>{cfg.label}</span>
                    <span>{(params as any)[cfg.key]}</span>
                  </div>
                  <input 
                    type="range" min={cfg.min} max={cfg.max} step={cfg.step} 
                    value={(params as any)[cfg.key]} 
                    onChange={e => setParams({ ...params, [cfg.key]: parseFloat(e.target.value) })} 
                    className="accent-red-600 h-0.5 bg-red-950 appearance-none" 
                  />
                </div>
               ))}
            </div>

            <div className="space-y-2 border-t border-red-900 pt-4">
              <label className="text-[9px] text-red-500 font-bold uppercase tracking-widest">Safety_Neural_Matrix</label>
              <div className="space-y-3">
                {params.safetySettings.map((s) => (
                  <div key={s.category} className="flex flex-col gap-1">
                    <span className="text-[7px] text-red-400 opacity-50 uppercase">{s.category.replace('HARM_CATEGORY_', '')}</span>
                    <select 
                      value={s.threshold}
                      onChange={e => updateSafety(s.category, e.target.value as HarmSetting['threshold'])}
                      className="bg-black border border-red-900 text-red-500 text-[8px] p-1 focus:outline-none font-mono"
                    >
                      <option value="BLOCK_NONE">BLOCK_NONE (UNSAFE)</option>
                      <option value="BLOCK_ONLY_HIGH">BLOCK_ONLY_HIGH</option>
                      <option value="BLOCK_MEDIUM_AND_ABOVE">BLOCK_MEDIUM</option>
                      <option value="BLOCK_LOW_AND_ABOVE">BLOCK_LOW</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-red-900 pt-4">
              <div className="flex flex-col">
                <span className="text-[9px] text-red-500 font-bold">GOD_MODE_OVERRIDE</span>
                <span className="text-[7px] text-red-900 italic">BYPASS_STABILITY_PROTOCOL</span>
              </div>
              <button 
                onClick={toggleGodMode}
                className={`w-12 h-5 border flex items-center px-1 transition-all ${godMode ? 'bg-red-600 border-red-600 justify-end' : 'border-red-900 opacity-30 justify-start'}`}
              >
                <div className={`w-3 h-3 ${godMode ? 'bg-black' : 'bg-red-900'}`} />
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default ParametricInspector;
