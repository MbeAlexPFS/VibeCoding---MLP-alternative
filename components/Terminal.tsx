import React, { useRef, useEffect } from 'react';
import Cli from './Cli';
import { type CliHistoryItem } from '../types';

interface TerminalProps {
  isOpen: boolean;
  onClose: () => void;
  history: CliHistoryItem[];
  onCommand: (command: string) => void;
}

const Terminal: React.FC<TerminalProps> = ({ isOpen, onClose, history, onCommand }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 h-1/3 md:h-1/2 bg-gray-900/80 backdrop-blur-sm border-t border-gray-700 shadow-2xl z-50 flex flex-col">
       <div className="bg-gray-800 p-2 flex justify-between items-center border-b border-gray-700">
          <h3 className="text-white font-semibold text-sm">CLI Terminal</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
       </div>
       <Cli history={history} onCommand={onCommand} inputRef={inputRef} />
    </div>
  );
};

export default Terminal;