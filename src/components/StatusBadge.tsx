import React from 'react';
import type { AvailabilityStatus } from '../types/railway';
import { getStatusStyle } from '../utils/status';
import { cn } from '../utils/formatters';

interface StatusBadgeProps {
  status: AvailabilityStatus;
  text?: string;
  compact?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, text, compact }) => {
  const style = getStatusStyle(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-tight',
        compact ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs sm:text-sm',
        style.badgeClass
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      <span>{text || style.label}</span>
    </span>
  );
};
