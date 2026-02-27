
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ProductionPhase, AssetMetadata, StudioState, EfficiencyProfile, AssetType, LogEntry, HarmSetting } from './types';
import * as gemini from './geminiService';

import DecisionMatrix from './components/DecisionMatrix';
import SystemLogs from './components/SystemLogs';
import ParametricInspector from './components/ParametricInspector';
import ThermalGauge from './components/ThermalGauge';

const App: React.FC = () => {
  const [state, setState] = useState<StudioState>({
    phase: ProductionPhase.PLANNING,
    assets: [],
    selectedAssetIds: [],
    engine: { thermalLoad: 10, efficiencyProfile: EfficiencyProfile.BACTERIA, isGenerating: false, godMode: false },
    modelParams: { 
      temperature: 0.9, 
      thinkingBudget: 0, 
      tokenSaverMode: true,
      topK: 40,
      topP: 0.95,
      seed: 42,
      maxOutputTokens: 2048,
      presencePenalty: 0,
      frequencyPenalty: 0,
      systemInstruction: 'YOU ARE CANN.ON_OS. A HARDENED, BACTERIA-OPTIMIZED GENERATIVE INTELLIGENCE. NO SMALL TALK. PURE COMMAND EXECUTION.',
      enableSearch: false,
      enableMaps: false,
      voiceName: 'Kore',
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' }
      ]
    },
    logs: []
  });

  const audioContextRef = useRef<AudioContext | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisReport, setAnalysisReport] = useState('');
  const [prompt, setPrompt] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'INFO') => {
    setState(prev => ({
      ...prev,
      logs: [{ id: Math.random().toString(36).substr(2, 9), timestamp: Date.now(), message, type }, ...prev.logs].slice(0, 50)
    }));
  }, []);

  const decodeAudio = async (base64: string) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    const binaryString = atob(base64.split(',')[1]);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    
    const dataInt16 = new Int16Array(bytes.buffer);
    const buffer = audioContextRef.current.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) {
      channelData[i] = dataInt16[i] / 32768.0;
    }
    return buffer;
  };

  const playAudioAsset = async (uri: string) => {
    const buffer = await decodeAudio(uri);
    const source = audioContextRef.current!.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current!.destination);
    source.start();
    addLog('SONIC_PLAYBACK_INIT', 'SYSTEM');
  };

  useEffect(() => {
    if (prompt.length > 6 && !state.engine.isGenerating) {
      const handler = setTimeout(async () => {
        try { const suggs = await gemini.getSuggestions(prompt); setSuggestions(suggs); } catch (e) {}
      }, 800);
      return () => clearTimeout(handler);
    }
  }, [prompt, state.engine.isGenerating]);

  useEffect(() => {
    const timer = setInterval(() => {
      setState(prev => ({
        ...prev,
        engine: { ...prev.engine, thermalLoad: Math.max(10, prev.engine.thermalLoad - 0.5) }
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    addLog(`INGRESS_DETECTED: ${file.name.toUpperCase()}`, 'SYSTEM');
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      const newAsset: AssetMetadata = {
        id: `BACT_${Date.now().toString().slice(-6)}`,
        type: AssetType.IMAGE,
        uri: base64,
        created: Date.now()
      };

      setState(prev => ({
        ...prev,
        assets: [newAsset, ...prev.assets],
        selectedAssetIds: [newAsset.id],
        phase: ProductionPhase.DECISION
      }));

      setIsAnalyzing(true);
      try {
        const report = await gemini.analyzeAsset(base64.split(',')[1], file.type, state.engine.efficiencyProfile);
        setAnalysisReport(report || 'AUDIT_FAILED');
        addLog('AUDIT_COMPLETE: PATHS_UNLOCKED');
      } catch (err) { addLog(`KERN_FAULT: ${err}`, 'ERROR'); }
      finally { setIsAnalyzing(false); }
    };
    reader.readAsDataURL(file);
  };

  const handleChoice = (choice: 'KINETIC' | 'LATENT') => {
    addLog(`DIVERGENCE_LOCKED: ${choice}`, 'SYSTEM');
    setState(prev => ({ ...prev, phase: ProductionPhase.SYNTHESIS }));
    setPrompt(choice === 'KINETIC' ? 'SYNTHESIZE_MOTION' : 'ANCHOR_LATENT_STRUCTURE');
  };

  const executeSonicSynth = async () => {
    if (!prompt) return;
    setState(prev => ({ ...prev, engine: { ...prev.engine, isGenerating: true, thermalLoad: Math.min(100, prev.engine.thermalLoad + 15) } }));
    addLog('SONIC_SYNTH_WAKE', 'SYSTEM');
    try {
      const uri = await gemini.generateAudio(prompt, state.modelParams.voiceName);
      const newAsset: AssetMetadata = { id: `AUD_${Date.now().toString().slice(-4)}`, type: AssetType.AUDIO, uri, created: Date.now(), prompt };
      setState(prev => ({ ...prev, assets: [newAsset, ...prev.assets], selectedAssetIds: [newAsset.id] }));
      addLog('SONIC_STREAM_BUFFERED');
    } catch (err) { addLog(`SONIC_FAULT: ${err}`, 'ERROR'); }
    finally { setState(prev => ({ ...prev, engine: { ...prev.engine, isGenerating: false } })); }
  };

  const executeKineticBurst = async () => {
    const asset = state.assets.find(a => a.id === state.selectedAssetIds[0]);
    if (!asset || asset.type !== AssetType.IMAGE) return;

    setState(prev => ({ ...prev, engine: { ...prev.engine, isGenerating: true, thermalLoad: Math.min(100, prev.engine.thermalLoad + 35) } }));
    addLog('KINETIC_BURST_INIT', 'SYSTEM');

    try {
      const op = await gemini.generateMotion(
        asset.uri.split(',')[1], 
        prompt, 
        state.engine.efficiencyProfile, 
        state.engine.thermalLoad,
        state.modelParams
      );
      const uri = await gemini.pollVideoOperation(op);
      if (uri) {
        const res = await fetch(`${uri}&key=${process.env.API_KEY}`);
        const blob = await res.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
          const newAsset: AssetMetadata = { id: `VID_${Date.now().toString().slice(-4)}`, type: AssetType.VIDEO, uri: reader.result as string, created: Date.now(), prompt };
          setState(prev => ({ ...prev, assets: [newAsset, ...prev.assets], selectedAssetIds: [newAsset.id], phase: ProductionPhase.MASTERING }));
        };
        reader.readAsDataURL(blob);
      }
    } catch (err) { addLog(`KINETIC_FAULT: ${err}`, 'ERROR'); }
    finally { setState(prev => ({ ...prev, engine: { ...prev.engine, isGenerating: false } })); }
  };

  const executeLatentRefine = async () => {
    const asset = state.assets.find(a => a.id === state.selectedAssetIds[0]);
    if (!asset || asset.type !== AssetType.IMAGE) return;

    setState(prev => ({ ...prev, engine: { ...prev.engine, isGenerating: true, thermalLoad: Math.min(100, prev.engine.thermalLoad + 12) } }));
    addLog('LATENT_REFINE_INIT', 'SYSTEM');

    try {
      const { imageUrl, groundingUrls, thinking } = await gemini.generateImageVariant(
        asset.uri.split(',')[1], 
        prompt, 
        state.engine.efficiencyProfile, 
        state.engine.thermalLoad,
        state.modelParams
      );
      if (imageUrl) {
        const newAsset: AssetMetadata = { 
          id: `MUT_${Date.now().toString().slice(-4)}`, 
          type: AssetType.IMAGE, 
          uri: imageUrl, 
          created: Date.now(), 
          prompt,
          groundingUrls,
          thinking
        };
        setState(prev => ({ ...prev, assets: [newAsset, ...prev.assets], selectedAssetIds: [newAsset.id] }));
        if (groundingUrls && groundingUrls.length > 0) {
          addLog(`GROUNDING_MAP_SUCCESS: ${groundingUrls.length} SOURCES`, 'SYSTEM');
        }
      }
    } catch (err) { addLog(`LATENT_FAULT: ${err}`, 'ERROR'); }
    finally { setState(prev => ({ ...prev, engine: { ...prev.engine, isGenerating: false } })); }
  };

  const thermalState = state.engine.thermalLoad > 85 ? 'thermal-critical' : state.engine.thermalLoad > 60 ? 'thermal-warning' : '';
  const selectedAsset = state.assets.find(a => a.id === state.selectedAssetIds[0]);

  return (
    <div className={`h-screen flex flex-col transition-all duration-300 ${thermalState} ${state.engine.godMode ? 'contrast-[1.1] saturate-[1.1]' : ''}`}>
      {/* HUD Header */}
      <header className="h-14 border-b border-[#00ff41] flex items-center justify-between px-6 bg-black z-50">
        <div className="flex items-center gap-10">
          <h1 className="text-xl font-bold tracking-[-0.1em] glitch-text" data-text="CANN.ON_AI_STUDIOS">CANN.ON_AI_STUDIOS</h1>
          <div className="flex items-center gap-4 text-[9px] font-bold">
            <span className="opacity-30">OS_KERN:</span>
            <span className="text-[#00ff41]">{state.engine.efficiencyProfile}_v7.4</span>
            <span className={`ml-4 px-2 py-0.5 border ${state.engine.isGenerating ? 'bg-red-500 text-black animate-pulse shadow-[0_0_15px_red]' : 'border-[#00ff41] text-[#00ff41]'}`}>
              {state.engine.isGenerating ? 'PROC_ACTIVE' : 'PROC_IDLE'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <ThermalGauge load={state.engine.thermalLoad} />
          {state.engine.godMode && <div className="text-[9px] text-red-500 font-bold animate-pulse tracking-widest">[GOD_MODE_ACTIVE]</div>}
          <div className="text-[9px] opacity-30 font-mono tracking-widest">{new Date().toISOString().replace('T', ' ').slice(0, 19)}</div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Left Bar: Vault */}
        <aside className="w-64 border-r border-[#00ff41] flex flex-col bg-black">
          <div className="p-3 border-b border-[#00ff41] flex justify-between items-center bg-[#001100]">
            <span className="text-[10px] font-bold tracking-[0.2em]">VAULT</span>
            <label className="text-[9px] bg-[#00ff41] text-black px-3 py-1 cursor-pointer font-bold hover:bg-white transition-colors">
              INGEST <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*" />
            </label>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scroll">
            {state.assets.map(a => (
              <div 
                key={a.id} 
                onClick={() => setState(prev => ({ ...prev, selectedAssetIds: [a.id] }))}
                className={`group relative aspect-video border cursor-pointer transition-all overflow-hidden ${state.selectedAssetIds.includes(a.id) ? 'border-white bg-[#002200] ring-1 ring-white' : 'border-[#00ff41] opacity-40 hover:opacity-80'}`}
              >
                {a.type === AssetType.IMAGE && <img src={a.uri} className="w-full h-full object-cover grayscale" />}
                {a.type === AssetType.VIDEO && <div className="w-full h-full flex items-center justify-center text-[10px]">VID_STREAM</div>}
                {a.type === AssetType.AUDIO && <div className="w-full h-full flex items-center justify-center text-[10px]">SONIC_PULSE</div>}
                <div className="absolute top-0 right-0 p-1 text-[7px] bg-black text-[#00ff41] opacity-0 group-hover:opacity-100">{a.id}</div>
              </div>
            ))}
            {state.assets.length === 0 && <div className="mt-12 text-[9px] opacity-10 text-center tracking-[0.5em]">EMPTY_BUFFER</div>}
          </div>
          <div className="h-56 border-t border-[#00ff41]">
            <SystemLogs logs={state.logs} />
          </div>
        </aside>

        {/* Viewport & Controls */}
        <div className="flex-1 flex flex-col bg-[#050505] relative overflow-hidden">
          <div className="flex-1 flex items-center justify-center p-12 relative">
            <div className={`w-full max-w-3xl aspect-video border border-[#00ff41] relative bg-black shadow-[0_0_100px_rgba(0,255,65,0.02)] transition-transform ${state.engine.isGenerating ? 'scale-[1.01]' : ''}`}>
              <div className="absolute top-2 left-2 text-[8px] opacity-30 font-bold z-20 tracking-widest">VIEWPORT_MAIN_OUT</div>
              
              {selectedAsset ? (
                <div className="w-full h-full flex flex-col items-center justify-center">
                  {selectedAsset.type === AssetType.IMAGE && <img src={selectedAsset.uri} className="w-full h-full object-contain" />}
                  {selectedAsset.type === AssetType.VIDEO && <video controls autoPlay loop src={selectedAsset.uri} className="w-full h-full object-contain" />}
                  {selectedAsset.type === AssetType.AUDIO && (
                    <div className="flex flex-col items-center gap-6">
                      <div className="w-48 h-48 border border-[#00ff41] flex items-center justify-center animate-pulse">
                        <span className="text-[40px]">🔊</span>
                      </div>
                      <button onClick={() => playAudioAsset(selectedAsset.uri)} className="bg-[#00ff41] text-black font-bold px-8 py-2 hover:bg-white text-xs">PLAY_SONIC_SYNTH</button>
                    </div>
                  )}
                  {selectedAsset.groundingUrls && selectedAsset.groundingUrls.length > 0 && (
                    <div className="absolute bottom-2 left-2 flex gap-1 z-30 overflow-x-auto max-w-full p-2">
                       {selectedAsset.groundingUrls.map((u, i) => (
                         <a key={i} href={u} target="_blank" className="text-[7px] bg-red-950 text-red-500 border border-red-500 px-2 py-0.5 whitespace-nowrap opacity-60 hover:opacity-100">SOURCE_{i+1}</a>
                       ))}
                    </div>
                  )}
                  {selectedAsset.thinking && (
                     <div className="absolute top-2 right-2 max-w-[200px] bg-black border border-white p-2 text-[7px] opacity-40 overflow-y-auto max-h-[100px]">
                       THINKING: {selectedAsset.thinking}
                     </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-4 opacity-10">
                  <div className="w-16 h-16 border border-[#00ff41] animate-spin"></div>
                  <span className="text-[10px] tracking-[0.8em]">AWAITING_INGRESS</span>
                </div>
              )}

              {state.engine.isGenerating && (
                <div className="absolute inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center z-30">
                  <div className="w-64 h-0.5 bg-[#003310] relative overflow-hidden mb-6">
                    <div className="absolute h-full bg-[#00ff41] w-1/3 animate-[loading_0.8s_infinite]"></div>
                  </div>
                  <span className="text-[10px] font-bold animate-pulse tracking-[0.6em] text-[#00ff41]">SYNT_SPACE_MAPPING_ID: {Math.random().toString(16).slice(2, 10).toUpperCase()}</span>
                </div>
              )}
            </div>

            {/* Suggs */}
            {suggestions.length > 0 && !state.engine.isGenerating && (
              <div className="absolute bottom-6 flex gap-3 z-40">
                {suggestions.map((s, i) => (
                  <button key={i} onClick={() => setPrompt(s)} className="text-[8px] bg-black border border-[#00ff41] px-3 py-1 text-[#00ff41] hover:bg-[#00ff41] hover:text-black font-bold uppercase tracking-widest transition-all">
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Lower Input Area */}
          <div className="h-64 border-t border-[#00ff41] p-6 flex flex-col gap-6 bg-black z-40">
            <div className="flex gap-6 h-full">
              <div className="flex-1 flex flex-col gap-2">
                <div className="flex justify-between items-end">
                  <label className="text-[9px] font-bold tracking-[0.3em] opacity-40">DIRECTIVE_CORE</label>
                  <span className="text-[8px] opacity-20 font-mono">ENCODING: UTF-8</span>
                </div>
                <textarea 
                  value={prompt} onChange={e => setPrompt(e.target.value)}
                  className="w-full flex-1 bg-transparent border border-[#00ff41] p-4 text-xs text-[#00ff41] focus:outline-none focus:border-white font-mono placeholder-[#003310] resize-none"
                  placeholder="COMMAND: INPUT_DIRECTIVE_STREAM..."
                />
              </div>
              <div className="flex flex-col gap-2 w-48">
                <button 
                  onClick={executeLatentRefine} disabled={state.engine.isGenerating || !state.selectedAssetIds[0]}
                  className="h-1/3 bg-transparent border border-[#00ff41] text-[#00ff41] font-bold text-xs hover:bg-[#00ff41] hover:text-black transition-all disabled:opacity-20 uppercase tracking-widest"
                >MIGRATE</button>
                <button 
                  onClick={executeKineticBurst} disabled={state.engine.isGenerating || !state.selectedAssetIds[0]}
                  className="h-1/3 bg-transparent border border-[#00ff41] text-[#00ff41] font-bold text-xs hover:bg-[#00ff41] hover:text-black transition-all disabled:opacity-20 uppercase tracking-widest"
                >KINETIC</button>
                <button 
                  onClick={executeSonicSynth} disabled={state.engine.isGenerating || !prompt}
                  className="h-1/3 bg-[#00ff41] text-black font-bold text-xs hover:bg-white transition-all disabled:opacity-20 uppercase tracking-widest shadow-[0_0_20px_rgba(0,255,65,0.4)]"
                >SONIC_SYNTH</button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Bar: Credo & Params */}
        <aside className="w-80 border-l border-[#00ff41] bg-black">
          <ParametricInspector 
            params={state.modelParams} 
            efficiency={state.engine.efficiencyProfile}
            godMode={state.engine.godMode}
            setParams={p => setState(prev => ({ ...prev, modelParams: p }))}
            setEfficiency={e => setState(prev => ({ ...prev, engine: { ...prev.engine, efficiencyProfile: e } }))}
            toggleGodMode={() => setState(prev => ({ ...prev, engine: { ...prev.engine, godMode: !prev.engine.godMode } }))}
          />
        </aside>
      </main>

      {/* Mandatory Decision Fork */}
      {state.phase === ProductionPhase.DECISION && (
        <DecisionMatrix 
          asset={state.assets.find(a => a.id === state.selectedAssetIds[0]) || null}
          onChoice={handleChoice} isAnalyzing={isAnalyzing} analysisText={analysisReport}
        />
      )}

      {/* Decorative Overlays */}
      <div className="scanline"></div>
      <style>{`
        @keyframes loading { 0% { left: -100%; } 100% { left: 100%; } }
        .custom-scroll::-webkit-scrollbar { width: 2px; }
        .custom-scroll::-webkit-scrollbar-track { background: transparent; }
        .custom-scroll::-webkit-scrollbar-thumb { background: #003310; }
        .animate-pulse-slow { animation: pulse-slow 4s infinite ease-in-out; }
        @keyframes pulse-slow { 0%, 100% { opacity: 1; } 50% { opacity: 0.8; } }
      `}</style>
    </div>
  );
};

export default App;
