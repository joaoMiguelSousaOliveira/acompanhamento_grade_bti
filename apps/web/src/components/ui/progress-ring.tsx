import * as React from "react";
import { cn } from "@/lib/utils";

interface ProgressRingProps {
  percentual: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  showLabel?: boolean;
  labelClassName?: string;
  strokeClassName?: string;
  trackClassName?: string;
}

export function ProgressRing({
  percentual,
  size = 80,
  strokeWidth = 6,
  className,
  showLabel = true,
  labelClassName,
  strokeClassName = "text-blue-600",
  trackClassName = "text-slate-200",
}: ProgressRingProps) {
  // Tratar NaN, undefined, null, Infinity
  const valor = Number.isFinite(percentual) ? Math.min(Math.max(percentual, 0), 100) : 0;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - valor / 100);

  return (
    <div className={cn("inline-flex flex-col items-center", className)}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          className={cn(trackClassName, "fill-none")}
          strokeWidth={strokeWidth}
          cx={size / 2}
          cy={size / 2}
          r={radius}
        />
        <circle
          className={cn(strokeClassName, "fill-none transition-all duration-700 ease-out")}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          style={{ strokeDasharray: circumference, strokeDashoffset: offset }}
        />
      </svg>
      {showLabel && (
        <span className={cn("text-2xl font-bold text-slate-900 mt-2", labelClassName)}>
          {Math.round(valor)}%
        </span>
      )}
    </div>
  );
}

interface ProgressBarProps {
  percentual: number;
  height?: number;
  className?: string;
  showLabel?: boolean;
  labelClassName?: string;
  barClassName?: string;
  trackClassName?: string;
  animated?: boolean;
}

export function ProgressBar({
  percentual,
  height = 8,
  className,
  showLabel = false,
  labelClassName,
  barClassName = "bg-blue-600",
  trackClassName = "bg-slate-200",
  animated = true,
}: ProgressBarProps) {
  // Tratar NaN, undefined, null, Infinity
  const valor = Number.isFinite(percentual) ? Math.min(Math.max(percentual, 0), 100) : 0;

  return (
    <div className={cn("w-full", className)}>
      <div className={cn("relative h-full rounded-full overflow-hidden", trackClassName)} style={{ height }}>
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700 ease-out",
            animated ? "animate-progress" : "",
            barClassName
          )}
          style={{ width: `${valor}%` }}
          role="progressbar"
          aria-valuenow={valor}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      {showLabel && (
        <span className={cn("text-sm font-medium text-slate-900 mt-1 block text-right", labelClassName)}>
          {Math.round(valor)}%
        </span>
      )}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: { value: number; label: string } | null;
  className?: string;
  variant?: "default" | "highlight" | "warning";
}

export function StatCard({
  label,
  value,
  subtitle,
  icon,
  trend,
  className,
  variant = "default",
}: StatCardProps) {
  const variants = {
    default: "border-slate-200 bg-white",
    highlight: "border-blue-200 bg-blue-50",
    warning: "border-amber-200 bg-amber-50",
  };

  return (
    <div className={cn("border rounded-xl p-5", variants[variant], className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</p>
          <p className="text-3xl font-bold text-slate-900 mt-1 truncate">{value}</p>
          {subtitle && <p className="text-sm text-slate-600 mt-1">{subtitle}</p>}
          {trend && (
            <div className="flex items-center gap-1 mt-2 text-sm">
              <span className={cn("font-medium", trend.value >= 0 ? "text-emerald-600" : "text-red-600")}>
                {trend.value >= 0 ? "▲" : "▼"} {Math.abs(trend.value)}%
              </span>
              <span className="text-slate-500">{trend.label}</span>
            </div>
          )}
        </div>
        {icon && <div className="text-slate-400 shrink-0">{icon}</div>}
      </div>
    </div>
  );
}