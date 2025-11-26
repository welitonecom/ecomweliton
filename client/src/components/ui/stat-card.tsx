import React from 'react';
import { cn } from '@/lib/cn';

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'success' | 'warning' | 'danger';
  className?: string;
}

const variantStyles = {
  default: 'bg-card dark:bg-dark-card border-border dark:border-dark-border',
  success: 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800',
  warning: 'bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-800',
  danger: 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800',
};

const textVariantStyles = {
  default: 'text-foreground dark:text-dark-foreground',
  success: 'text-green-900 dark:text-green-100',
  warning: 'text-yellow-900 dark:text-yellow-100',
  danger: 'text-red-900 dark:text-red-100',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  trend,
  variant = 'default',
  className,
}) => {
  return (
    <div
      className={cn(
        'p-6 rounded-lg border transition-all duration-200 hover:shadow-lg',
        variantStyles[variant],
        className
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <p className={cn('text-sm font-medium mb-2', textVariantStyles[variant])}>
            {label}
          </p>
          <p className={cn('text-3xl font-bold tracking-tight', textVariantStyles[variant])}>
            {value}
          </p>
        </div>
        {icon && (
          <div className={cn('text-2xl opacity-60', textVariantStyles[variant])}>
            {icon}
          </div>
        )}
      </div>

      {trend && (
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'text-xs font-semibold px-2 py-1 rounded',
              trend.isPositive
                ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300'
                : 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300'
            )}
          >
            {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
          </span>
          <span className="text-xs text-muted-foreground dark:text-dark-muted-foreground">
            vs. período anterior
          </span>
        </div>
      )}
    </div>
  );
};
