/**
 * News Service
 * API calls for news data
 */

import api from './api';

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  content: string;
  url: string;
  imageUrl?: string;
  source: string;
  publishedAt: number;
  category: string;
  symbols: string[];
  sentiment: string;
  sentimentScore: number;
  language: string;
}

export async function getGeneralNews(): Promise<NewsArticle[]> {
  const { data } = await api.get('/news');
  return data;
}
