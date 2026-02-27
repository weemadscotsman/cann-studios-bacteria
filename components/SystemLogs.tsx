
import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface SystemLogsProps {
  logs: LogEntry[];
}

const SystemLogs: React.FC<SystemLogsProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="flex flex-col h-full bg-[#050505] border border-[#00ff41] p-2 text-[9px] font-mono leading-tight">
      <div className="border-b border-[#00ff41] mb-2 pb-1 flex justify-between uppercase">
        <span>System_Kernel_Log</span>
        <span>Online</span>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-1 scrollbar-hide">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-2">
            <span className="opacity-40">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
            <span className={`${
              log.type === 'ERROR' ? 'text-red-500' : 
              log.type === 'WARN' ? 'text-yellow-400' : 
              log.type === 'SYSTEM' ? 'text-cyan-400' : 'text-[#00ff41]'
            }`}>
              {log.type}: {log.message}
            </span>
          </div>
        ))}
        {logs.length === 0 && <div className="opacity-20 italic">No kernel activity detected...</div>}
      </div>
    </div>
  );
};

export default SystemLogs;
