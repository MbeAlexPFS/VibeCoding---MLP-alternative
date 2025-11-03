import React from 'react';
import { Prototype } from '../types';

interface ModelInspectorPanelProps {
  model: {
    prototypes: Prototype[];
    mergeThreshold: number;
  } | null;
  onSaveModel: () => void;
  onLoadModel: () => void;
  onExportModel: () => void;
}

const formatVector = (v: number[]) => `[${v.map(n => n.toFixed(2)).join(', ')}]`;

const ModelInspectorPanel: React.FC<ModelInspectorPanelProps> = ({ model, onSaveModel, onLoadModel, onExportModel }) => {
  return (
    <div className="w-full md:w-1/4 bg-gray-800 p-4 flex flex-col gap-4 text-sm text-gray-300 border-l border-gray-700">
      <h2 className="text-xl font-bold text-white">3. Inspect Model</h2>
      
      <div className="space-y-2 bg-gray-900/50 p-3 rounded-lg border border-gray-700">
        <h3 className="font-semibold text-white border-b border-gray-600 pb-1 mb-2">Status</h3>
        <div className="grid grid-cols-2 gap-1 text-xs">
          <span className="font-medium text-gray-400">Trained:</span>
          <span>{model ? 'Yes' : 'No'}</span>
          <span className="font-medium text-gray-400">Prototypes:</span>
          <span>{model?.prototypes.length ?? 0}</span>
          <span className="font-medium text-gray-400">Threshold:</span>
          <span>{model?.mergeThreshold?.toFixed(2) ?? 'N/A'}</span>
        </div>
      </div>
      
      <div className="flex-grow flex flex-col gap-2 min-h-0">
         <h3 className="font-semibold text-white">Learned Prototypes</h3>
         <div className="bg-gray-900/50 p-2 rounded-lg border border-gray-700 flex-grow overflow-y-auto">
            {model && model.prototypes.length > 0 ? (
                <ul className="text-xs font-mono divide-y divide-gray-700">
                    {model.prototypes.map((proto, i) => (
                        <li key={proto.id} className="p-1">
                           <div className="flex justify-between">
                             <span>Input: {formatVector(proto.input)}</span>
                             <span className="text-blue-400">Output: {formatVector(proto.output)}</span>
                           </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="text-center text-xs text-gray-500 pt-4">Train a model to see its prototypes.</div>
            )}
         </div>
      </div>


      <div className="space-y-2">
        <h3 className="font-semibold text-gray-100">Model Management</h3>
        <div className="grid grid-cols-2 gap-2">
           <button onClick={onSaveModel} disabled={!model} className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-3 rounded-md transition-colors text-xs disabled:bg-gray-700 disabled:cursor-not-allowed">Save Model</button>
           <button onClick={onLoadModel} className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-3 rounded-md transition-colors text-xs">Load Model</button>
           <button onClick={onExportModel} disabled={!model} className="col-span-2 bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-3 rounded-md transition-colors text-xs disabled:bg-gray-700 disabled:cursor-not-allowed">Export to JSON</button>
        </div>
      </div>
    </div>
  );
};

export default ModelInspectorPanel;
