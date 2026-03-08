import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatBTC = (val: number | string) => {
  const num = typeof val === 'string' ? parseFloat(val) : val;
  return (num || 0).toFixed(8);
};

export const formatHash = (val: number | string) => {
  const num = typeof val === 'string' ? parseFloat(val) : val;
  return `${(num || 0).toFixed(2)} TH/s`;
};
