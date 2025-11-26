import React from 'react';
import { cn } from '@/lib/cn';

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  title?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const variantStyles = {
  default: 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100',
  success: 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800 text-green-900 dark:text-green-100',
  warning: 'bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-800 text-yellow-900 dark:text-yellow-100',
  danger: 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-900 dark:text-red-100',
  info: 'bg-cyan-50 dark:bg-cyan-950/30 border-cyan-200 dark:border-cyan-800 text-cyan-900 dark:text-cyan-100',
};

const titleStyles = {
  default: 'text-blue-900 dark:text-blue-100',
  success: 'text-green-900 dark:text-green-100',
  warning: 'text-yellow-900 dark:text-yellow-100',
  danger: 'text-red-900 dark:text-red-100',
  info: 'text-cyan-900 dark:text-cyan-100',
};

export const Alert: React.FC<AlertProps> = ({
  variant = 'default',
  title,
  icon,
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        'p-4 rounded-lg border',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      <div className="flex gap-3">
        {icon && (
          <div className="flex-shrink-0 mt-0.5">
            {icon}
          </div>
        )}
        <div className="flex-1">
          {title && (
            <h3 className={cn('font-semibold mb-1', titleStyles[variant])}>
              {title}
            </h3>
          )}
          <div className="text-sm opacity-90">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
