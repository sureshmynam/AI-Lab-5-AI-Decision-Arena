import React from 'react';

interface CircularGaugeProps {
  label: string;
  value: number;
  max: number;
  unit: string;
  warningThreshold?: number;
  criticalThreshold?: number;
  invertThresholds?: boolean;
  subtitle?: string;
}

export const CircularGauge: React.FC<CircularGaugeProps> = ({
  label,
  value,
  max,
  unit,
  warningThreshold,
  criticalThreshold,
  invertThresholds = false,
  subtitle,
}) => {
  const clamped = Math.max(0, Math.min(max, value));
  const ratio = max > 0 ? clamped / max : 0;

  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * 0.75; // 270-degree precision arc
  const dashOffset = arcLength * (1 - ratio);

  let strokeColor = '#06B6D4'; // Vibrant Cyan nominal
  let statusText = 'Nominal';
  let textColor = 'text-[#4cd7f6]';

  if (invertThresholds) {
    // Higher is better (e.g., Confidence or Health Score)
    if (criticalThreshold !== undefined && value <= criticalThreshold) {
      strokeColor = '#EF4444';
      statusText = 'Critical';
      textColor = 'text-red-400';
    } else if (warningThreshold !== undefined && value <= warningThreshold) {
      strokeColor = '#F59E0B';
      statusText = 'Moderate';
      textColor = 'text-amber-400';
    } else {
      strokeColor = '#06B6D4';
      statusText = 'Optimal';
      textColor = 'text-[#4cd7f6]';
    }
  } else {
    if (criticalThreshold !== undefined && value >= criticalThreshold) {
      strokeColor = '#EF4444';
      statusText = 'Critical';
      textColor = 'text-red-400';
    } else if (warningThreshold !== undefined && value >= warningThreshold) {
      strokeColor = '#F59E0B';
      statusText = 'Warning';
      textColor = 'text-amber-400';
    }
  }

  return (
    <div className="flex flex-col items-center justify-between rounded-xl border border-[#1E293B] bg-[#0F172A] p-4 transition-colors hover:border-[#334155]">
      <div className="flex w-full items-center justify-between text-xs text-[#94A3B8]">
        <span className="font-medium">{label}</span>
        <span className={`font-mono font-semibold ${textColor}`}>{statusText}</span>
      </div>

      <div className="relative my-2 flex items-center justify-center">
        <svg className="h-32 w-32 -rotate-[225deg]" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#1E293B"
            strokeWidth="9"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="9"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1), stroke 250ms ease',
              filter: `drop-shadow(0 0 6px ${strokeColor}55)`,
            }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
          <span className="font-mono text-2xl font-bold tabular-nums text-white">
            {Number.isInteger(value) ? value : value.toFixed(1)}
          </span>
          <span className="font-mono text-xs text-[#94A3B8]">{unit}</span>
        </div>
      </div>

      {subtitle && <p className="text-center text-xs text-[#64748B]">{subtitle}</p>}
    </div>
  );
};
