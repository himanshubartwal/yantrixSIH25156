'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { YantraCalculationResult } from '@/types/yantra';

interface YantraVisualizationProps {
  result: YantraCalculationResult | null;
}

export default function YantraVisualization({ result }: YantraVisualizationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 400 });

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth;
        const height = Math.max(300, Math.round(width * 0.6));
        setDimensions({ width, height });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    if (!result || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;

    // Clear canvas
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    // Set styles
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#7dd3fc';
    ctx.fillStyle = 'rgba(125,211,252,0.08)';
    ctx.font = '12px Montserrat, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    // Draw based on yantra type
    switch (result.yantra.toLowerCase().replace(/[^a-z]/g, '')) {
      case 'samratyantra':
        drawSamrat(ctx, dimensions.width, dimensions.height, result.latitude);
        break;
      case 'ramayantra':
        drawRama(ctx, dimensions.width, dimensions.height);
        break;
      case 'digamsayantra':
        drawDigamsa(ctx, dimensions.width, dimensions.height);
        break;
      case 'nadivalayayantra':
        drawNadivalaya(ctx, dimensions.width, dimensions.height, result.latitude);
        break;
      case 'rasivalayayantra':
        drawRasivalaya(ctx, dimensions.width, dimensions.height);
        break;
      case 'chakrayantra':
      case 'golayantrachakrayantra':
        drawChakra(ctx, dimensions.width, dimensions.height);
        break;
      case 'bhittiyantra':
        drawBhitti(ctx, dimensions.width, dimensions.height, result.latitude);
        break;
      case 'misrayantra':
        drawMisra(ctx, dimensions.width, dimensions.height);
        break;
      case 'dhruvaprothachakrayantra':
        drawDhruva(ctx, dimensions.width, dimensions.height);
        break;
      case 'palakayantra':
        drawPalaka(ctx, dimensions.width, dimensions.height);
        break;
      case 'chaapayantra':
        drawChaapa(ctx, dimensions.width, dimensions.height);
        break;
      default:
        drawGeneric(ctx, dimensions.width, dimensions.height);
    }

    drawAxes(ctx, dimensions.width, dimensions.height);
  }, [result, dimensions]);

  const drawLabel = (ctx: CanvasRenderingContext2D, x: number, y: number, text: string, align: 'left' | 'center' | 'right' = 'left') => {
    const padding = 4;
    const metrics = ctx.measureText(text);
    const textHeight = 14;
    
    let boxX = x;
    if (align === 'center') boxX = x - metrics.width / 2 - padding;
    if (align === 'right') boxX = x - metrics.width - padding * 2;
    
    boxX = Math.max(8, Math.min(boxX, ctx.canvas.width - metrics.width - padding * 2 - 8));
    const boxY = Math.max(8, Math.min(y, ctx.canvas.height - textHeight - padding * 2 - 8));

    ctx.save();
    ctx.fillStyle = 'rgba(2,6,23,0.85)';
    ctx.strokeStyle = 'rgba(125,211,252,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, metrics.width + padding * 2, textHeight + padding * 2, 6);
    ctx.fill();
    ctx.stroke();
    
    ctx.fillStyle = '#e2f5ff';
    ctx.fillText(text, boxX + padding, boxY + padding);
    ctx.restore();
  };

  const drawArrow = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) => {
    const headLength = 8;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLength * Math.cos(angle - Math.PI / 6), y2 - headLength * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - headLength * Math.cos(angle + Math.PI / 6), y2 - headLength * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
  };

  const drawAxes = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, height - 40);
    ctx.lineTo(width - 20, height - 40);
    ctx.moveTo(40, height - 40);
    ctx.lineTo(40, 20);
    ctx.stroke();
    ctx.restore();
  };

  const drawSamrat = (ctx: CanvasRenderingContext2D, width: number, height: number, lat: number) => {
    const hyp = Math.min(width, height) * 0.4;
    const rad = Math.abs(lat) * Math.PI / 180;
    const triangleHeight = hyp * Math.sin(rad);
    const base = hyp * Math.cos(rad);
    const originX = 80;
    const originY = height - 60;

    // Draw triangle (gnomon)
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(originX + base, originY);
    ctx.lineTo(originX, originY - triangleHeight);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Draw angle arc
    ctx.beginPath();
    ctx.arc(originX, originY, 50, -Math.PI / 2, -Math.PI / 2 + rad, false);
    ctx.stroke();

    // Labels
    drawLabel(ctx, originX + 60, originY - 60, `Latitude θ = ${lat.toFixed(1)}°`);
    drawLabel(ctx, originX + base / 2 - 20, originY + 10, 'Base');
    drawLabel(ctx, originX - 60, originY - triangleHeight / 2, 'Height', 'right');
    drawLabel(ctx, originX + base * 0.7, originY - triangleHeight * 0.7 - 20, 'Gnomon');
  };

  const drawRama = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width * 0.5;
    const cy = height * 0.55;
    const outerRadius = Math.min(width, height) * 0.32;
    const innerRadius = outerRadius * 0.6;

    // Outer circle
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Inner circle
    ctx.beginPath();
    ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Central pillar
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    ctx.lineTo(cx, cy + outerRadius);
    ctx.stroke();

    drawLabel(ctx, cx + outerRadius + 10, cy - 10, 'Outer cylinder');
    drawLabel(ctx, cx + innerRadius + 10, cy + 10, 'Inner cylinder');
    drawLabel(ctx, cx + 10, cy - outerRadius + 10, 'Sight line');
  };

  const drawDigamsa = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width * 0.5;
    const cy = height * 0.6;
    const outerRadius = Math.min(width, height) * 0.35;
    const innerRadius = outerRadius * 0.75;

    // Concentric circles
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Central pillar
    ctx.fillRect(cx - 8, cy - innerRadius - 40, 16, innerRadius + 40);
    ctx.strokeRect(cx - 8, cy - innerRadius - 40, 16, innerRadius + 40);

    drawLabel(ctx, cx + outerRadius + 10, cy - 10, 'Azimuth circle');
    drawLabel(ctx, cx - 8, cy - innerRadius - 50, 'Central pillar');
  };

  const drawNadivalaya = (ctx: CanvasRenderingContext2D, width: number, height: number, lat: number) => {
    const cx = width * 0.5;
    const cy = height * 0.55;
    const radius = Math.min(width, height) * 0.36;

    // Main circle
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Hour lines (24 lines, 15° apart)
    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * 2 / 24) * i;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
      ctx.stroke();
    }

    // Gnomon (tilted at latitude)
    const tilt = lat * Math.PI / 180;
    const gx = cx + radius * 0.8 * Math.cos(-Math.PI / 2 + tilt);
    const gy = cy + radius * 0.8 * Math.sin(-Math.PI / 2 + tilt);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(gx, gy);
    ctx.stroke();
    ctx.lineWidth = 2;

    drawLabel(ctx, cx + radius + 10, cy - 10, 'Hour lines (15°)');
    drawLabel(ctx, gx + 10, gy - 10, `Gnomon (${lat.toFixed(1)}°)`);
  };

  const drawRasivalaya = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width * 0.5;
    const cy = height * 0.55;
    const radius = Math.min(width, height) * 0.34;

    // Main circle
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // 12 zodiac sectors
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 / 12) * i;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
      ctx.stroke();
    }

    drawLabel(ctx, cx + radius + 10, cy - 10, '12 Zodiac sectors');
  };

  const drawChakra = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width * 0.5;
    const cy = height * 0.6;
    const radius = Math.min(width, height) * 0.32;

    // Four semicircular arcs
    for (let i = 0; i < 4; i++) {
      const r = radius * (1 - i * 0.15);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI, true);
      ctx.stroke();
    }

    // Central gnomon
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy - radius);
    ctx.stroke();

    drawLabel(ctx, cx + radius + 10, cy - radius / 2, 'Declination arcs');
    drawLabel(ctx, cx + 10, cy - radius + 10, 'Gnomon');
  };

  const drawBhitti = (ctx: CanvasRenderingContext2D, width: number, height: number, lat: number) => {
    const x = width * 0.5;
    const top = height * 0.2;
    const bottom = height * 0.85;

    // Meridian wall
    ctx.beginPath();
    ctx.moveTo(x, bottom);
    ctx.lineTo(x, top);
    ctx.stroke();

    // Altitude arc
    ctx.beginPath();
    ctx.arc(x, bottom, (bottom - top) * 0.7, -Math.PI / 2, -Math.PI / 6);
    ctx.stroke();

    // Equatorial line
    const eqAngle = (90 - lat) * Math.PI / 180;
    const length = (bottom - top) * 0.8;
    const ex = x + length * Math.cos(eqAngle);
    const ey = bottom - length * Math.sin(eqAngle);
    ctx.beginPath();
    ctx.moveTo(x, bottom);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    drawLabel(ctx, x + 10, top + 10, 'Meridian wall');
    drawLabel(ctx, ex + 10, ey - 10, `Equatorial line (${(90 - lat).toFixed(1)}°)`);
  };

  const drawMisra = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width * 0.3;
    const cy = height * 0.65;
    const radius = Math.min(width, height) * 0.25;

    // Composite arcs
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 1.2);
    ctx.stroke();

    // Triangular sundial
    ctx.beginPath();
    ctx.moveTo(width * 0.6, height * 0.75);
    ctx.lineTo(width * 0.85, height * 0.75);
    ctx.lineTo(width * 0.6, height * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawLabel(ctx, cx + radius + 10, cy - 10, 'Composite arcs');
    drawLabel(ctx, width * 0.85 + 10, height * 0.6, 'Triangular sundial');
  };

  const drawDhruva = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width * 0.5;
    const cy = height * 0.5;

    // Sight circle
    ctx.beginPath();
    ctx.arc(cx, cy, 80, 0, Math.PI * 2);
    ctx.stroke();

    // Central aperture
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();

    // Sight axis
    ctx.beginPath();
    ctx.moveTo(cx - 100, cy - 60);
    ctx.lineTo(cx + 100, cy + 60);
    ctx.stroke();

    drawLabel(ctx, cx + 90, cy - 70, 'Sight axis');
    drawLabel(ctx, cx + 10, cy + 10, 'Pole star aperture');
  };

  const drawPalaka = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width * 0.5;
    const cy = height * 0.6;
    const radius = Math.min(width, height) * 0.28;

    // Outer circle
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Inner circle
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
    ctx.stroke();

    drawLabel(ctx, cx + radius + 10, cy - 10, 'Hemispherical bowl');
    drawLabel(ctx, cx + radius * 0.5 + 10, cy + 10, 'Inner ring');
  };

  const drawChaapa = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width * 0.5;
    const cy = height * 0.55;
    const radius = Math.min(width, height) * 0.33;

    // Azimuth arc
    ctx.beginPath();
    ctx.arc(cx, cy, radius, -Math.PI / 3, Math.PI / 3);
    ctx.stroke();

    // Equatorial arc
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.7, Math.PI / 6, Math.PI * 5 / 6);
    ctx.stroke();

    // Horizon line
    ctx.beginPath();
    ctx.moveTo(cx - radius, cy);
    ctx.lineTo(cx + radius, cy);
    ctx.stroke();

    drawLabel(ctx, cx + radius + 10, cy - 10, 'Azimuth arc');
    drawLabel(ctx, cx + radius * 0.7 + 10, cy + 15, 'Equatorial arc');
    drawLabel(ctx, cx, cy - 25, 'Horizon', 'center');
  };

  const drawGeneric = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width * 0.5;
    const cy = height * 0.5;
    const radius = Math.min(width, height) * 0.3;

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    drawLabel(ctx, cx + radius + 10, cy, 'Generic yantra structure');
  };

  if (!result) return null;

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mt-8 p-6 glass-panel"
    >
      <h3 className="text-xl font-semibold mb-4 text-accent">
        2D Visualization: {result.yantra}
      </h3>
      
      <div className="bg-gray-900 rounded-cosmic-sm border border-white/25 p-4">
        <canvas
          ref={canvasRef}
          className="w-full h-auto max-w-full"
          style={{ display: 'block' }}
        />
      </div>
      
      <p className="text-sm text-muted mt-4">
        This 2D representation shows the basic geometric structure and key components of the {result.yantra}.
        Actual instruments are three-dimensional and built to precise astronomical specifications.
      </p>
    </motion.div>
  );
}
