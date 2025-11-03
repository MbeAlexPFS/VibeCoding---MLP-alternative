import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { type DataPoint, type Prototype, type PredictionDetails, type Dataset } from '../types';

interface VisualizerProps {
  data: DataPoint[];
  prototypes: Prototype[];
  predictionDetails: PredictionDetails | null;
  datasetInfo: Pick<Dataset, 'inputDimensions' | 'outputDimensions' | 'domain'> | null;
}

const COLORS = ["#3b82f6", "#ef4444", "#22c55e", "#eab308", "#a855f7", "#ec4899"];

const Visualizer: React.FC<VisualizerProps> = ({ data, prototypes, predictionDetails, datasetInfo }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [rotation, setRotation] = useState({ x: -0.5, y: 0.5 }); // Initial rotation for 3D view

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const parent = svg.node()?.parentElement;
    if (!parent) return;

    const width = parent.clientWidth;
    const height = parent.clientHeight;
    svg.attr('width', width).attr('height', height);

    const margin = { top: 20, right: 20, bottom: 20, left: 20 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;
    
    const domain = datasetInfo?.domain || [0, 100];
    const is3D = datasetInfo?.inputDimensions === 3;

    svg.selectAll('*').remove();
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);
    
    if (is3D) {
      g.append('text')
        .attr('x', 10)
        .attr('y', 20)
        .attr('fill', '#6b7280')
        .attr('font-size', '12px')
        .attr('font-family', 'monospace')
        .text('3D View: Drag to Rotate');
    }

    // Common color function
    const getColor = (d: DataPoint | Prototype) => {
      const classVal = d.output[0];
      if (classVal === undefined) return '#ccc';
      if (datasetInfo && (datasetInfo.outputDimensions > 1 || new Set(data.map(p => p.output[0])).size > COLORS.length)) return COLORS[0];
      return COLORS[Math.round(classVal) % COLORS.length];
    };

    // 3D Rendering Logic
    if (is3D) {
        const allPoints = [...data, ...prototypes];
        const xDomain = d3.extent(allPoints, d => d.input[0]) as [number, number];
        const yDomain = d3.extent(allPoints, d => d.input[1]) as [number, number];
        const zDomain = d3.extent(allPoints, d => d.input[2]) as [number, number];

        const scale = Math.min(chartWidth, chartHeight) * 0.4;

        const project = (point: number[]) => {
            const [x, y, z] = point;
            const normalizedX = d3.scaleLinear().domain(xDomain).range([-1, 1])(x);
            const normalizedY = d3.scaleLinear().domain(yDomain).range([-1, 1])(y);
            const normalizedZ = d3.scaleLinear().domain(zDomain).range([-1, 1])(z);

            const cosX = Math.cos(rotation.x); const sinX = Math.sin(rotation.x);
            const cosY = Math.cos(rotation.y); const sinY = Math.sin(rotation.y);

            const x1 = normalizedX * cosY - normalizedZ * sinY;
            const z1 = normalizedX * sinY + normalizedZ * cosY;
            const y2 = normalizedY * cosX - z1 * sinX;
            const z2 = normalizedY * sinX + z1 * cosX;
            
            return { x: x1 * scale + chartWidth / 2, y: y2 * scale + chartHeight / 2, z: z2 };
        };

        const allProjected = [...data.map(p => ({ ...p, projected: project(p.input) })), ...prototypes.map(p => ({ ...p, projected: project(p.input) }))];
        allProjected.sort((a, b) => a.projected.z - b.projected.z);
        
        const sizeScale = d3.scaleLinear().domain([-1, 1]).range([2, 10]);
        const opacityScale = d3.scaleLinear().domain([-1, 1]).range([0.4, 1]);

        g.selectAll('.point-3d')
          .data(allProjected)
          .enter()
          .append('g')
          .attr('transform', d => `translate(${d.projected.x}, ${d.projected.y})`)
          .each(function(d) {
              const el = d3.select(this);
              if ('id' in d) { // It's a prototype
                  el.append('path')
                    .attr('d', d3.symbol().type(d3.symbolStar).size(sizeScale(d.projected.z) * 20))
                    .attr('fill', getColor(d))
                    .attr('stroke', '#fff')
                    .attr('stroke-width', 1)
                    .attr('opacity', opacityScale(d.projected.z));
              } else { // It's a data point
                  el.append('circle')
                    .attr('r', sizeScale(d.projected.z))
                    .attr('fill', getColor(d))
                    .attr('opacity', opacityScale(d.projected.z));
              }
          });
        
        const drag = d3.drag<SVGSVGElement, unknown>()
            .on('drag', (event) => {
                setRotation({
                    x: rotation.x - event.dy * 0.01,
                    y: rotation.y + event.dx * 0.01,
                });
            });
        svg.call(drag);

    } else { // 1D/2D Rendering Logic
        const xScale = d3.scaleLinear().domain(domain).range([0, chartWidth]);
        const yScale = d3.scaleLinear().domain(domain).range([chartHeight, 0]);

        const getCx = (d: DataPoint | Prototype) => datasetInfo?.inputDimensions === 1 ? xScale(d.input[0] ?? 0) : xScale(d.input[0] ?? 0);
        
        const getCy = (d: DataPoint | Prototype) => {
          if (datasetInfo?.inputDimensions === 1) {
            const allOutputs = [...data.map(p => p.output[0]), ...prototypes.map(p => p.output[0])];
            const yDomain = d3.extent(allOutputs);
            const finalYDomain : [number, number] = [yDomain[0] ?? 0, yDomain[1] ?? 100];
            if (finalYDomain[0] === finalYDomain[1]) {
                finalYDomain[0] -= 10; finalYDomain[1] += 10;
            }
            const yRenderScale = d3.scaleLinear().domain(finalYDomain).range([chartHeight, 0]);
            return yRenderScale(d.output?.[0] ?? 0);
          }
          return yScale(d.input[1] ?? 0);
        };

        g.selectAll('.data-point').data(data).enter().append('circle')
          .attr('class', 'data-point').attr('cx', getCx).attr('cy', getCy)
          .attr('r', 4).attr('fill', getColor).attr('opacity', 0.6);

        g.selectAll('.prototype-point').data(prototypes).enter().append('path')
          .attr('class', 'prototype-point').attr('d', d3.symbol().type(d3.symbolStar).size(150))
          .attr('transform', d => `translate(${getCx(d)}, ${getCy(d)})`)
          .attr('fill', getColor).attr('stroke', '#fff').attr('stroke-width', 2);
    }
      
    // Prediction visualization (only for 2D for simplicity)
    if (predictionDetails && predictionDetails.prediction && !is3D) {
      const { point, prediction } = predictionDetails;
      // ... (rest of prediction animation code remains same for 2D) ...
    }

  }, [data, prototypes, predictionDetails, datasetInfo, rotation]);

  return <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing"></svg>;
};

export default Visualizer;
