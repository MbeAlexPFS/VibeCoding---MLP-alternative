import React from 'react';

interface TaskDefinitionPanelProps {
  datasetText: string;
  onDatasetTextChange: (text: string) => void;
  onLoad: () => void;
  onTemplateSelect: (template: string) => void;
}

const TaskDefinitionPanel: React.FC<TaskDefinitionPanelProps> = ({
  datasetText,
  onDatasetTextChange,
  onLoad,
  onTemplateSelect
}) => {
  return (
    <div className="w-full md:w-1/4 bg-gray-800 p-4 flex flex-col gap-4 text-sm text-gray-300 border-r border-gray-700">
      <h2 className="text-xl font-bold text-white">1. Define Task</h2>
      <p className="text-xs text-gray-400">
        Define your training data below. Each item should have an n-dimensional `input` array and an `output` array. Use the templates to see examples.
      </p>
      
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => onTemplateSelect('xor')} className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-md">Logical XOR</button>
        <button onClick={() => onTemplateSelect('sine')} className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-md">Sine Wave</button>
        <button onClick={() => onTemplateSelect('blobs')} className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-md">2D Blobs</button>
        <button onClick={() => onTemplateSelect('blobs3d')} className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-md">3D Blobs</button>
        <button onClick={() => onTemplateSelect('swissRoll')} className="text-xs bg-purple-700 hover:bg-purple-600 px-3 py-1 rounded-md">3D Swiss Roll</button>
      </div>

      <textarea
        value={datasetText}
        onChange={(e) => onDatasetTextChange(e.target.value)}
        placeholder='{ "data": [ { "input": [0,0], "output": [0] } ] }'
        className="w-full flex-grow bg-gray-900 border border-gray-600 rounded-md p-2 font-mono text-xs text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
      />
      
      <button
        onClick={onLoad}
        className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
      >
        Load Data from Text
      </button>
    </div>
  );
};

export default TaskDefinitionPanel;