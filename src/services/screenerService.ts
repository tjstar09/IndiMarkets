/**
 * Screener Service
 * API calls for stock screening
 */

import api from './api';
import type { ScreenerFilter, ScreenerResult } from '@/types/stock';

export interface ScreenerResponse {
  results: ScreenerResult[];
  totalCount: number;
  timestamp: number;
  error?: string;
}

export async function runScreener(filters: ScreenerFilter, signal?: AbortSignal): Promise<ScreenerResponse> {
  const { data } = await api.post('/screener', filters, { signal });
  return data;
}
