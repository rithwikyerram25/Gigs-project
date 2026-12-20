import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  Loader2,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { ApplicationStatus, EvidenceStatus, PaymentStatus } from '../types';

export const ApplicationStatusText: React.FC<{ status: ApplicationStatus }> = ({ status }) => {
  const map: Record<ApplicationStatus, { color: string; icon: React.ReactNode }> = {
    Applied: { color: 'text-slate-600 dark:text-slate-300', icon: <Clock className="w-3.5 h-3.5" /> },
    'Under Review': { color: 'text-sky-600 dark:text-sky-400', icon: <Eye className="w-3.5 h-3.5" /> },
    Shortlisted: { color: 'text-[#D71920] dark:text-[#FF3038]', icon: <Sparkles className="w-3.5 h-3.5" /> },
    Selected: { color: 'text-emerald-600 dark:text-emerald-400', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    'Work in Progress': { color: 'text-[#D71920] dark:text-[#FF3038]', icon: <Loader2 className="w-3.5 h-3.5" /> },
    'Submitted for Approval': { color: 'text-amber-600 dark:text-amber-400', icon: <FileCheck2 className="w-3.5 h-3.5" /> },
    'Revision Requested': { color: 'text-amber-600 dark:text-amber-400', icon: <AlertCircle className="w-3.5 h-3.5" /> },
    Approved: { color: 'text-emerald-600 dark:text-emerald-400', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    'Payment Processing': { color: 'text-sky-600 dark:text-sky-400', icon: <Clock className="w-3.5 h-3.5" /> },
    Paid: { color: 'text-emerald-600 dark:text-emerald-400', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    Disputed: { color: 'text-rose-600 dark:text-rose-400', icon: <ShieldAlert className="w-3.5 h-3.5" /> },
    Rejected: { color: 'text-rose-600 dark:text-rose-400', icon: <XCircle className="w-3.5 h-3.5" /> },
  };
  const cfg = map[status] ?? map.Applied;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${cfg.color}`}>
      {cfg.icon}
      <span>{status}</span>
    </span>
  );
};

export const PaymentStatusText: React.FC<{ status: PaymentStatus }> = ({ status }) => {
  const map: Record<PaymentStatus, { color: string; icon: React.ReactNode }> = {
    Pending: { color: 'text-amber-600 dark:text-amber-400', icon: <Clock className="w-3.5 h-3.5" /> },
    'Approved (Unpaid)': { color: 'text-[#D71920] dark:text-[#FF3038]', icon: <FileCheck2 className="w-3.5 h-3.5" /> },
    Processing: { color: 'text-sky-600 dark:text-sky-400', icon: <Clock className="w-3.5 h-3.5" /> },
    Paid: { color: 'text-emerald-600 dark:text-emerald-400', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    Disputed: { color: 'text-rose-600 dark:text-rose-400', icon: <ShieldAlert className="w-3.5 h-3.5" /> },
  };
  const cfg = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${cfg.color}`}>
      {cfg.icon}
      <span>{status}</span>
    </span>
  );
};

export const EvidenceStatusText: React.FC<{ status: EvidenceStatus }> = ({ status }) => {
  const map: Record<EvidenceStatus, { label: string; color: string; icon: React.ReactNode }> = {
    'self-declared': {
      label: 'Self-declared skill',
      color: 'text-slate-600 dark:text-slate-300',
      icon: <Clock className="w-3.5 h-3.5" />,
    },
    reviewed: {
      label: 'Reviewed skill demonstration',
      color: 'text-[#D71920] dark:text-[#FF3038]',
      icon: <Eye className="w-3.5 h-3.5" />,
    },
    'completed-paid': {
      label: 'Completed paid work',
      color: 'text-emerald-600 dark:text-emerald-400',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
  };
  const cfg = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${cfg.color}`}>
      {cfg.icon}
      <span>{cfg.label}</span>
    </span>
  );
};
