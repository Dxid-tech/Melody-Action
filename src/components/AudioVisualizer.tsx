import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../services/audioEngine';

interface AudioVisualizerProps {
  isPlaying: boolean;
  barColor?: string;
  height?: number;
  barCount?: number;
  className?: string;
  variant?: 'bars' | 'wave' | 'mirror';
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  isPlaying,
  height = 80,
  barCount = 32,
  className = '',
  variant = 'bars',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let simulatedPhase = 0;

    const render = () => {
      const width = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, width, h);

      const freqData = audioEngine.getFrequencyData();
      const isRealAudioActive = isPlaying && freqData.some((v) => v > 0);

      // Bar width & spacing
      const totalBars = barCount;
      const barWidth = Math.max(2, (width / totalBars) - 2);

      simulatedPhase += 0.08;

      for (let i = 0; i < totalBars; i++) {
        let value = 0;
        if (isRealAudioActive) {
          const dataIndex = Math.floor((i / totalBars) * freqData.length);
          value = freqData[dataIndex] / 255;
        } else if (isPlaying) {
          // Subtle simulated idle breathing rhythm when playing synthesised buffer or starting
          value = 0.25 + 0.35 * Math.sin(simulatedPhase + i * 0.35) * Math.cos(simulatedPhase * 0.5 + i * 0.2);
          value = Math.max(0.1, Math.min(0.9, value));
        } else {
          // Static minimal flat line when paused
          value = 0.05;
        }

        const barHeight = Math.max(4, value * (h - 8));
        const x = i * (barWidth + 2);

        // Gradient for bars
        const grad = ctx.createLinearGradient(0, h, 0, 0);
        if (variant === 'mirror') {
          grad.addColorStop(0, 'rgba(168, 85, 247, 0.4)');
          grad.addColorStop(0.5, 'rgba(236, 72, 153, 0.9)');
          grad.addColorStop(1, 'rgba(59, 130, 246, 1)');
        } else {
          grad.addColorStop(0, 'rgba(99, 102, 241, 0.5)');
          grad.addColorStop(0.6, 'rgba(168, 85, 247, 0.9)');
          grad.addColorStop(1, 'rgba(244, 63, 94, 1)');
        }

        ctx.fillStyle = grad;

        if (variant === 'mirror') {
          const centerY = h / 2;
          const halfH = barHeight / 2;
          ctx.beginPath();
          ctx.roundRect(x, centerY - halfH, barWidth, halfH * 2, 2);
          ctx.fill();
        } else {
          const y = h - barHeight;
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, 2);
          ctx.fill();
        }
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isPlaying, barCount, variant]);

  return (
    <div className={`w-full flex items-center justify-center ${className}`}>
      <canvas
        ref={canvasRef}
        width={400}
        height={height}
        className="w-full max-w-full h-auto block rounded-lg"
      />
    </div>
  );
};
