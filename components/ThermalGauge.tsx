
import React from 'react';

interface ThermalGaugeProps {
  load: number;
}

const ThermalGauge: React.FC<ThermalGaugeProps> = ({ load }) => {
  const getColor = () => {
    if (load > 80) return 'bg-red-600 shadow-[0_0_10px_red]';
    if (load > 50) return 'bg-yellow-500 shadow-[0_0_10px_yellow]';
    return 'bg-[#00ff41] shadow-[0_0_10px_#00ff41]';
  };

  return (
    <div className="flex items-center gap-3 bg-black border border-[#00ff41] px-3 py-1">
      <span className="text-[10px] font-bold">NEURAL_HEAT</span>
      <div className="w-32 h-2 bg-[#003310] relative">
        <div 
          className={`h-full transition-all duration-1000 ${getColor()}`} 
          style={{ width: `${load}%` }} 
        />
      </div>
      <span className={`text-[10px] font-bold ${load > 80 ? 'text-red-500 animate-pulse' : ''}`}>
        {Math.round(load)}%
      </span>
    </div>
  );
};

export default ThermalGauge;
