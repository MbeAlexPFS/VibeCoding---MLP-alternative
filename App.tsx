import React, { useState, useCallback, useMemo, useEffect } from 'react';
import TaskDefinitionPanel from './components/TaskDefinitionPanel';
import ModelInspectorPanel from './components/ModelInspectorPanel';
import Visualizer from './components/Visualizer';
import Terminal from './components/Terminal';
import { RapidHeuristicLearner } from './services/rhlService';
import { type Dataset, type PredictionDetails, type Prototype, DataPoint, CliHistoryItem } from './types';
import * as templates from './data/templates';

interface SavedRHLModel {
  name: string;
  mergeThreshold: number;
  prototypes: Prototype[];
  datasetName: string;
  dataset: Dataset;
  createdAt: string;
}

type SavedModels = Record<string, SavedRHLModel>;
const RHL_MODELS_KEY = 'rhl-saved-models';

const getSavedModels = (): SavedModels => JSON.parse(localStorage.getItem(RHL_MODELS_KEY) || '{}');
const saveModels = (models: SavedModels) => localStorage.setItem(RHL_MODELS_KEY, JSON.stringify(models));

const flatten = (arr: any[]): number[] => {
    return arr.reduce((acc, val) => Array.isArray(val) ? acc.concat(flatten(val)) : acc.concat(val), []);
}

const App: React.FC = () => {
  const [model, setModel] = useState<RapidHeuristicLearner | null>(null);
  const [currentDataset, setCurrentDataset] = useState<Dataset | null>(null);
  const [predictionDetails, setPredictionDetails] = useState<PredictionDetails | null>(null);
  const [trainThreshold, setTrainThreshold] = useState(15.0);
  
  const [datasetText, setDatasetText] = useState(templates.xor);
  const [predictInput, setPredictInput] = useState('');
  const [predictOutput, setPredictOutput] = useState('');
  const [error, setError] = useState('');

  const [isTerminalOpen, setTerminalOpen] = useState(false);
  const [history, setHistory] = useState<CliHistoryItem[]>([{ type: 'system', content: 'RHL Visual Workbench CLI. Type "help" for commands.' }]);

  useEffect(() => {
    // Automatically load the default XOR template on initial load
    handleLoadData(true);
  }, []);

  const handleSetError = (message: string) => {
      setError(message);
      setTimeout(() => setError(''), 3000);
  };

  const handleTemplateSelect = (templateKey: keyof typeof templates) => {
      setDatasetText(templates[templateKey]);
  };

  const handleLoadData = useCallback((isInitialLoad = false) => {
    try {
        const parsed = JSON.parse(datasetText);
        if (!parsed.data || !Array.isArray(parsed.data)) {
            throw new Error("JSON must have a 'data' key with an array of points.");
        }
        
        if (parsed.data.length === 0) {
            handleSetError("Dataset cannot be empty.");
            return;
        }

        const data: DataPoint[] = parsed.data.map((p: any) => ({
            input: flatten(p.input),
            output: flatten(p.output)
        }));

        const inputDimensions = data[0].input.length;
        const outputDimensions = data[0].output.length;

        const newDataset: Dataset = {
            name: parsed.name || 'Custom Dataset',
            description: parsed.description || 'Loaded from text editor.',
            data,
            inputDimensions,
            outputDimensions,
            domain: parsed.domain,
        };
        
        setCurrentDataset(newDataset);
        setModel(null);
        setPredictInput(new Array(inputDimensions).fill(0).join(', '));
        setPredictOutput('');
        
        if (newDataset.domain && (newDataset.domain[1] - newDataset.domain[0] < 10)) {
            setTrainThreshold(0.2);
        } else {
            setTrainThreshold(15.0);
        }
        if (!isInitialLoad) {
          return `Successfully loaded dataset "${newDataset.name}".`;
        }

    } catch (e: any) {
        const errorMessage = `Invalid JSON or data format: ${e.message}`;
        handleSetError(errorMessage);
        if (!isInitialLoad) return errorMessage;
    }
  }, [datasetText]);

  const trainModel = useCallback(() => {
      if (!currentDataset) {
        const errorMsg = 'No dataset loaded.';
        handleSetError(errorMsg);
        return { error: errorMsg };
      }
      setPredictionDetails(null);
      const newModel = new RapidHeuristicLearner(trainThreshold);
      newModel.train(currentDataset.data);
      setModel(newModel);
      return { output: `Model trained with threshold ${trainThreshold.toFixed(2)}. ${newModel.prototypes.length} prototypes created.` };
  }, [currentDataset, trainThreshold]);

  const handlePredict = useCallback(() => {
      if (!model?.prototypes.length) {
        const errorMsg = 'Model not trained.';
        handleSetError(errorMsg);
        return { error: errorMsg };
      }
      const point = predictInput.split(',').map(s => parseFloat(s.trim()));
       if (point.some(isNaN) || point.length === 0) {
          const errorMsg = 'Invalid input. Enter numbers separated by commas.';
          handleSetError(errorMsg);
          return { error: errorMsg };
        }
      if (currentDataset && point.length !== currentDataset.inputDimensions) {
          const errorMsg = `Invalid input. Model expects ${currentDataset.inputDimensions} values.`;
          handleSetError(errorMsg);
          return { error: errorMsg };
      }
      
      const details = model.getPredictionDetails(point);
      setPredictionDetails(details);
      
      if (details.prediction) {
          const outputStr = `[${details.prediction.output.map(n => n.toFixed(3)).join(', ')}]`;
          setPredictOutput(outputStr);
          return { output: `Predicted output: ${outputStr}` };
      } else {
          const errorMsg = 'Prediction failed.';
          handleSetError(errorMsg);
          return { error: errorMsg };
      }
  }, [model, currentDataset, predictInput]);

  const handleCommand = (commandStr: string) => {
    const newHistory = [...history, { type: 'command' as const, content: commandStr }];
    const [command, ...args] = commandStr.trim().split(/\s+/);

    let output: string | null = null;
    let error: string | null = null;

    switch (command.toLowerCase()) {
        case 'help':
            output = `Available commands:
  help                    - Show this help message.
  load <name>             - Load a dataset template (xor, sine, blobs, blobs3d, swissRoll).
  train [--threshold val] - Train the model with an optional threshold.
  predict <n1> <n2> ...   - Make a prediction with an input vector.
  status                  - Display the current model status.
  save <name>             - Save the current model.
  loadmodel <name>        - Load a saved model.
  export                  - Export the current model to a JSON file.
  clear                   - Clear the terminal history.`;
            break;
        case 'clear':
            setHistory([]);
            return;
        case 'load': {
            const templateKey = args[0] as keyof typeof templates;
            if (templateKey && templates[templateKey]) {
                setDatasetText(templates[templateKey]);
                // Use a timeout to allow state to update before loading
                setTimeout(() => {
                  const result = handleLoadData();
                  setHistory(prev => [...prev, { type: 'system', content: result || 'Error loading data.' }])
                }, 0);
            } else {
                error = `Unknown template "${args[0]}". Available: ${Object.keys(templates).join(', ')}`;
            }
            break;
        }
        case 'train': {
            const thresholdIndex = args.indexOf('--threshold');
            if (thresholdIndex > -1 && args[thresholdIndex + 1]) {
                const newThreshold = parseFloat(args[thresholdIndex + 1]);
                if (!isNaN(newThreshold)) {
                    setTrainThreshold(newThreshold);
                }
            }
            // Use timeout to allow threshold state to update
            setTimeout(() => {
                const result = trainModel();
                if(result.output) setHistory(prev => [...prev, { type: 'output', content: result.output }]);
                if(result.error) setHistory(prev => [...prev, { type: 'error', content: result.error }]);
            }, 0);
            break;
        }
        case 'predict': {
            const inputStr = args.join(' ');
            setPredictInput(inputStr);
            setTimeout(() => {
                const result = handlePredict();
                if(result.output) setHistory(prev => [...prev, { type: 'output', content: result.output }]);
                if(result.error) setHistory(prev => [...prev, { type: 'error', content: result.error }]);
            }, 0);
            break;
        }
        case 'status': {
             output = model 
                ? `Model is trained. Prototypes: ${model.prototypes.length}, Threshold: ${model.mergeThreshold.toFixed(2)}.`
                : 'No model trained.';
             output += `\nLoaded Dataset: ${currentDataset?.name || 'None'}`;
             break;
        }
        case 'save':
        case 'loadmodel':
        case 'export':
            error = "This command is not yet implemented in the CLI.";
            break;
        default:
            error = `Unknown command: "${command}"`;
    }

    if (output) newHistory.push({ type: 'output', content: output });
    if (error) newHistory.push({ type: 'error', content: error });

    setHistory(newHistory);
  };


  return (
    <div className="w-screen h-screen flex flex-col md:flex-row bg-gray-900 font-sans relative">
      <TaskDefinitionPanel 
        datasetText={datasetText}
        onDatasetTextChange={setDatasetText}
        onLoad={() => handleLoadData()}
        onTemplateSelect={handleTemplateSelect}
      />
      
      <main className="flex-1 flex flex-col p-4 gap-4 min-w-0">
         <h2 className="text-xl font-bold text-white">2. Train & Visualize</h2>
         <div className="flex items-center gap-4 bg-gray-800 p-3 rounded-lg border border-gray-700">
            <label htmlFor="threshold-slider" className="font-semibold text-gray-100 whitespace-nowrap">Merge Threshold:</label>
            <input
              id="threshold-slider"
              type="range"
              min={currentDataset?.domain ? "0.01" : "1"}
              max={currentDataset?.domain ? "1" : "50"}
              step={currentDataset?.domain ? "0.01" : "0.5"}
              value={trainThreshold}
              onChange={(e) => setTrainThreshold(parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-mono bg-gray-700 px-2 py-1 rounded-md text-white text-xs w-20 text-center">{trainThreshold.toFixed(2)}</span>
            <button
              onClick={trainModel}
              disabled={!currentDataset}
              className="bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
            >
              Train Model
            </button>
         </div>

         <div className="flex-1 bg-gray-800 rounded-lg border border-gray-700 overflow-hidden relative">
            <Visualizer 
              data={currentDataset?.data || []}
              prototypes={model?.prototypes || []}
              predictionDetails={predictionDetails}
              datasetInfo={currentDataset}
            />
         </div>
         
         <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 flex items-center gap-4">
            <label htmlFor="predict-input" className="font-semibold text-gray-100">Inference:</label>
            <input 
                id="predict-input"
                type="text"
                value={predictInput}
                onChange={(e) => setPredictInput(e.target.value)}
                placeholder="e.g., 50, 50"
                className="flex-grow bg-gray-700 border-gray-600 rounded-md px-3 py-2 font-mono text-sm text-white focus:ring-2 focus:ring-blue-500"
            />
             <button
              onClick={handlePredict}
              disabled={!model}
              className="bg-green-600 text-white font-bold py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
            >
              Predict
            </button>
            <div className="font-mono bg-gray-900 px-4 py-2 rounded-md text-green-400 text-center text-sm min-w-[150px]">
                {predictOutput || '...'}
            </div>
         </div>
      </main>

      <ModelInspectorPanel 
        model={model ? { prototypes: model.prototypes, mergeThreshold: model.mergeThreshold } : null}
        onSaveModel={() => {}}
        onLoadModel={() => {}}
        onExportModel={() => {}}
      />

      {error && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-red-500 text-white px-6 py-2 rounded-lg shadow-lg text-sm animate-pulse">
            {error}
        </div>
      )}

      <button
          onClick={() => setTerminalOpen(!isTerminalOpen)}
          className="fixed bottom-4 right-4 bg-gray-700 hover:bg-gray-600 text-white p-3 rounded-full shadow-lg transition-colors"
          aria-label="Toggle Terminal"
        >
        <svg className="w-6 h-6" fill="currentColor">
          <use href="#icon-terminal" />
        </svg>
      </button>

      <Terminal 
        isOpen={isTerminalOpen}
        onClose={() => setTerminalOpen(false)}
        history={history}
        onCommand={handleCommand}
      />
    </div>
  );
};

export default App;