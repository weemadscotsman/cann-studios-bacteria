
import React from 'react';
import { AssetMetadata } from '../types';

interface DecisionMatrixProps {
  asset: AssetMetadata | null;
  onChoice: (choice: 'KINETIC' | 'LATENT') => void;
  isAnalyzing: boolean;
  analysisText: string;
}

const DecisionMatrix: React.FC<DecisionMatrixProps> = ({ asset, onChoice, isAnalyzing, analysisText }) => {
  if (!asset) return null;

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-95 z-[9999] p-4 md:p-12">
      <div className="border border-[#00ff41] w-full max-w-5xl p-8 bg-black shadow-[0_0_50px_rgba(0,255,65,0.1)] flex flex-col gap-8 relative overflow-hidden">
        {/* Background Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(#00ff41 1px, transparent 0)', backgroundSize: '20px 20px' }} />
        
        <div className="flex justify-between items-end border-b border-[#00ff41] pb-4 relative z-10">
          <div>
            <h2 className="text-3xl font-bold tracking-tighter glitch-text" data-text="MANDATORY_FORK">MANDATORY_FORK</h2>
            <p className="text-[10px] opacity-50 mt-1">ASSET_IDENT: {asset.id}</p>
          </div>
          <span className="text-[10px] font-bold text-[#00ff41] animate-pulse">AWAITING_DIVERGENCE_LOCK</span>
        </div>

        <div className="flex flex-col md:flex-row gap-12 relative z-10">
          <div className="w-full md:w-2/5 flex flex-col gap-6">
            <div className="aspect-square border border-[#00ff41] p-1">
              <img src={asset.uri} alt="Source" className="w-full h-full object-cover grayscale opacity-80" />
            </div>
            <div className="bg-[#001100] border border-[#00ff41] p-3 text-[9px] font-mono leading-tight max-h-64 overflow-y-auto custom-scroll">
              <div className="text-[#00ff41] mb-2 opacity-100 font-bold border-b border-[#003310] pb-1 uppercase tracking-widest">Latent_Audit_Report</div>
              {isAnalyzing ? (
                <div className="animate-pulse">RUNNING_DEEP_STRUCTURAL_AUDIT...</div>
              ) : (
                <div className="whitespace-pre-wrap opacity-70 italic">{analysisText || 'AUDIT_FAULT: NO_DATA_STREAM'}</div>
              )}
            </div>
          </div>

          <div className="w-full md:w-3/5 flex flex-col justify-center gap-8">
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => onChoice('KINETIC')}
                className="group relative flex flex-col gap-2 border border-[#00ff41] p-6 hover:bg-[#00ff41] hover:text-black transition-all text-left overflow-hidden"
              >
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold tracking-tighter">01_KINETIC_BURST</span>
                  <span className="text-[10px] border border-current px-2">HEAT:🔥🔥🔥</span>
                </div>
                <p className="text-[10px] opacity-70 group-hover:opacity-100">TEMPORAL_EXPANSION. TRANSFORM_LATENT_IDENTITY_INTO_MOTION_FLUX.</p>
                <div className="absolute right-[-20px] bottom-[-20px] text-9xl opacity-[0.05] group-hover:opacity-10 transition-opacity font-bold italic">MOTION</div>
              </button>

              <div className="flex items-center justify-center py-2">
                <div className="h-[1px] flex-1 bg-[#003310]"></div>
                <span className="px-4 text-[9px] opacity-20">OR</span>
                <div className="h-[1px] flex-1 bg-[#003310]"></div>
              </div>

              <button 
                onClick={() => onChoice('LATENT')}
                className="group relative flex flex-col gap-2 border border-[#00ff41] p-6 hover:bg-[#00ff41] hover:text-black transition-all text-left overflow-hidden"
              >
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold tracking-tighter">02_LATENT_REFINE</span>
                  <span className="text-[10px] border border-current px-2">HEAT:🔥</span>
                </div>
                <p className="text-[10px] opacity-70 group-hover:opacity-100">STRUCTURAL_MUTATION. ITERATE_VISUAL_GENETICS_WITHOUT_TIME.</p>
                <div className="absolute right-[-20px] bottom-[-20px] text-9xl opacity-[0.05] group-hover:opacity-10 transition-opacity font-bold italic">MUTATE</div>
              </button>
            </div>

            <p className="text-[9px] opacity-30 text-center uppercase tracking-[0.2em]">
              NO_THIRD_PATH. NO_HESITATION. CHOOSE_YOUR_OS_KERNEL.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DecisionMatrix;
