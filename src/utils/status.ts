import type { AvailabilityStatus } from '../types/railway';

export interface StatusStyle {
  label: string;
  badgeClass: string;
  shortCode: string;
}

export const STATUS_STYLE_MAP: Record<AvailabilityStatus, StatusStyle> = {
  AVAILABLE: {
    label: 'Available',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    shortCode: 'AVL',
  },
  RAC: {
    label: 'RAC',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    shortCode: 'RAC',
  },
  WAITLIST: {
    label: 'Waitlist',
    badgeClass: 'bg-red-100 text-red-800 border-red-300',
    shortCode: 'WL',
  },
  REGRET: {
    label: 'Regret',
    badgeClass: 'bg-rose-900 text-white border-rose-950',
    shortCode: 'REGRET',
  },
  NOT_AVAILABLE: {
    label: 'Not Available',
    badgeClass: 'bg-slate-200 text-slate-700 border-slate-300',
    shortCode: 'N/A',
  },
  TRAIN_CANCELLED: {
    label: 'Train Cancelled',
    badgeClass: 'bg-red-900 text-white border-red-950',
    shortCode: 'CANC',
  },
  TRAIN_DEPARTED: {
    label: 'Train Departed',
    badgeClass: 'bg-slate-200 text-slate-600 border-slate-300',
    shortCode: 'DEPT',
  },
  UNKNOWN: {
    label: 'Unknown',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-300',
    shortCode: 'UNK',
  },
};

export function getStatusStyle(status: AvailabilityStatus): StatusStyle {
  return STATUS_STYLE_MAP[status] ?? STATUS_STYLE_MAP.UNKNOWN;
}

export const QUOTA_LABELS: Record<string, string> = {
  GN: 'General (GN)',
  TQ: 'Tatkal (TQ)',
  SS: 'Lower Berth / Sr. Citizen (SS)',
  LD: 'Ladies (LD)',
};
