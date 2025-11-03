export interface DataPoint {
  input: number[];
  output: number[];
}

export interface Prototype extends DataPoint {
  id: string;
}

export interface Dataset {
  name: string;
  description: string;
  data: DataPoint[];
  /** The length of the flattened input vector. */
  inputDimensions: number;
  outputDimensions: number;
  domain?: [number, number]; // e.g., [0, 100] or [-0.5, 1.5]
}

export interface CliHistoryItem {
  type: 'command' | 'output' | 'error' | 'system';
  content: string;
}

export interface PredictionDetails {
  point: number[];
  prediction: { output: number[]; closestPrototype: Prototype } | null;
  distances: { prototype: Prototype; distance: number }[];
}