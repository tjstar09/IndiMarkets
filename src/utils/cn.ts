/**
 * cn - Classnames utility
 * Combines clsx and tailwind-merge for conditional classnames
 */

import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: (string | undefined | null | false | Record<string, boolean>)[]) {
  return twMerge(clsx(inputs));
}