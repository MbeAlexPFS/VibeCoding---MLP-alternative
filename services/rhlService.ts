import { type DataPoint, type Prototype } from '../types';

const euclideanDistance = (v1: number[], v2: number[]): number => {
  const len = Math.min(v1.length, v2.length);
  let sum = 0;
  for (let i = 0; i < len; i++) {
    sum += Math.pow(v1[i] - v2[i], 2);
  }
  return Math.sqrt(sum);
};

export class RapidHeuristicLearner {
  public prototypes: Prototype[] = [];
  private _mergeThreshold: number;

  constructor(mergeThreshold: number = 15.0) {
    this._mergeThreshold = mergeThreshold;
  }
  
  public get mergeThreshold(): number {
    return this._mergeThreshold;
  }

  train(data: DataPoint[]): void {
    this.prototypes = [];
    if (data.length === 0) return;

    data.forEach(point => {
      if (this.prototypes.length === 0) {
        this.prototypes.push({
          id: `proto-${Date.now()}-${Math.random()}`,
          input: [...point.input],
          output: [...point.output],
        });
        return;
      }

      // Find the closest prototype based on input vector distance
      const closest = this.prototypes.reduce((acc, proto) => {
        const dist = euclideanDistance(point.input, proto.input);
        if (dist < acc.dist) {
          return { proto, dist };
        }
        return acc;
      }, { proto: this.prototypes[0], dist: euclideanDistance(point.input, this.prototypes[0].input) });

      if (closest.dist < this._mergeThreshold) {
        // Merge with the closest prototype by averaging
        const oldProto = closest.proto;
        oldProto.input = oldProto.input.map((val, i) => (val * 0.5 + point.input[i] * 0.5));
        oldProto.output = oldProto.output.map((val, i) => (val * 0.5 + point.output[i] * 0.5));
      } else {
        // Create a new prototype
        this.prototypes.push({
          id: `proto-${Date.now()}-${Math.random()}`,
          input: [...point.input],
          output: [...point.output],
        });
      }
    });
  }

  predict(point: number[]): { output: number[]; closestPrototype: Prototype } | null {
    if (this.prototypes.length === 0) {
      return null;
    }

    const closest = this.prototypes.reduce((acc, proto) => {
      const dist = euclideanDistance(point, proto.input);
      if (dist < acc.dist) {
        return { proto, dist };
      }
      return acc;
    }, { proto: this.prototypes[0], dist: euclideanDistance(point, this.prototypes[0].input) });

    return { output: [...closest.proto.output], closestPrototype: closest.proto };
  }
  
  getPredictionDetails(point: number[]) {
    const prediction = this.predict(point);
    const distances = this.prototypes.map(prototype => ({
      prototype,
      distance: euclideanDistance(point, prototype.input)
    }));
    return { point, prediction, distances };
  }
}
