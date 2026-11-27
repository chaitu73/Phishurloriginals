import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Classification } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getClassificationLabel(c: string | undefined): string {
  const classification = c?.toUpperCase();
  return classification === 'SAFE' ? 'LEGITIMATE' : classification || 'UNKNOWN';
}

export function getClassificationColor(c: string | undefined): string {
  switch (c?.toUpperCase()) {
    case 'PHISHING': return 'text-rose-400';
    case 'SUSPICIOUS': return 'text-slate-900';
    case 'SAFE': return 'text-emerald-400';
    default: return 'text-slate-400';
  }
}

export function getClassificationBg(c: string | undefined): string {
  switch (c?.toUpperCase()) {
    case 'PHISHING': return 'bg-rose-500/20 border-rose-500/30 text-rose-400';
    case 'SUSPICIOUS': return 'bg-black/20 border-black/30 text-slate-900';
    case 'SAFE': return 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400';
    default: return 'bg-slate-500/20 border-slate-500/30 text-slate-400';
  }
}

export function getRiskColor(score: number): string {
  if (score >= 75) return 'text-rose-400';
  if (score >= 50) return 'text-slate-900';
  if (score >= 25) return 'text-slate-900';
  return 'text-emerald-400';
}

export function getRiskBarColor(score: number): string {
  if (score >= 75) return 'bg-rose-500';
  if (score >= 50) return 'bg-black';
  if (score >= 25) return 'bg-black';
  return 'bg-emerald-500';
}

export function getRiskLabel(score: number): string {
  if (score >= 75) return 'CRITICAL RISK';
  if (score >= 50) return 'HIGH RISK';
  if (score >= 25) return 'MODERATE RISK';
  return 'LOW RISK';
}

export function getSeverityColor(severity: string): string {
  switch (severity?.toUpperCase()) {
    case 'CRITICAL': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
    case 'WARNING': return 'text-slate-900 bg-black/10 border-black/20';
    case 'POSITIVE': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    default: return 'text-slate-400';
  }
}

export function truncateUrl(url: string, max: number = 60): string {
  if (url.length <= max) return url;
  return url.substring(0, max) + '...';
}

export function formatDate(dateString: string): string {
  try {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return dateString;
  }
}

export function isValidUrl(url: string): boolean {
  try {
    const u = new URL(url.startsWith('http') ? url : 'https://' + url);
    return u.hostname.length > 0;
  } catch {
    return false;
  }
}

export function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return 'https://' + trimmed;
  }
  return trimmed;
}
