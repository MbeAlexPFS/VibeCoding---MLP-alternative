import React, { useState, useRef, useEffect } from 'react';
import { type CliHistoryItem } from '../types';

interface CliProps {
  history: CliHistoryItem[];
  onCommand: (command: string) => void;
  inputRef: React.RefObject<HTMLInputElement>;
}

const Cli: React.FC<CliProps> = ({ history, onCommand, inputRef }) => {
  const [inputValue, setInputValue] = useState('');
  const historyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (historyRef.current) {
      historyRef.current.scrollTop = historyRef.current.scrollHeight;
    }
  }, [history]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onCommand(inputValue);
      setInputValue('');
    }
  };

  const renderHistoryItem = (item: CliHistoryItem, index: number) => {
    let colorClass = '';
    let prefix = '';

    switch (item.type) {
      case 'command':
        colorClass = 'text-blue-400';
        prefix = '> ';
        break;
      case 'output':
        colorClass = 'text-gray-100';
        break;
      case 'error':
        colorClass = 'text-red-400';
        prefix = 'Error: ';
        break;
      case 'system':
        colorClass = 'text-gray-400';
        break;
    }

    return (
      <div key={index} className={`whitespace-pre-wrap ${colorClass}`}>
        {prefix}{item.content}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col font-mono text-sm" onClick={() => inputRef.current?.focus()}>
      <div ref={historyRef} className="flex-grow overflow-y-auto p-2">
        {history.map(renderHistoryItem)}
      </div>
      <form onSubmit={handleSubmit} className="flex p-2 border-t border-gray-700">
        <span className="text-blue-400 mr-2">&gt;</span>
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="w-full bg-transparent text-gray-100 focus:outline-none"
          autoFocus
        />
      </form>
    </div>
  );
};

export default Cli;