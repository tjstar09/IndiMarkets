/**
 * News Store
 * Manages news articles, filtering, and sentiment analysis
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { NewsArticle, NewsFilter, NewsCategory } from '../types/news';
import { NEWS_CATEGORIES, NEWS_SOURCES } from '../config/constants';

interface NewsState {
  // Articles
  articles: NewsArticle[];
  stockNews: Record<string, NewsArticle[]>;
  breakingNews: NewsArticle[];
  
  // Filters
  filter: NewsFilter;
  
  // Categories
  categories: NewsCategory[];
  selectedCategory: string | null;
  
  // Sources
  sources: string[];
  selectedSources: string[];
  
  // Loading states
  loading: {
    general: boolean;
    stock: Record<string, boolean>;
    breaking: boolean;
    more: boolean;
  };
  
  // Pagination
  page: number;
  hasMore: boolean;
  totalCount: number;
  
  // Error states
  error: string | null;
  
  // Last updated
  lastUpdated: number;
  
  // Actions
  setArticles: (articles: NewsArticle[], append?: boolean) => void;
  setStockNews: (symbol: string, articles: NewsArticle[]) => void;
  addStockNews: (symbol: string, articles: NewsArticle[]) => void;
  setBreakingNews: (articles: NewsArticle[]) => void;
  
  setFilter: (filter: Partial<NewsFilter>) => void;
  resetFilter: () => void;
  
  setCategory: (category: string | null) => void;
  setSources: (sources: string[]) => void;
  toggleSource: (source: string) => void;
  
  setLoading: (key: keyof NewsState['loading'], loading: boolean) => void;
  
  setPage: (page: number) => void;
  setHasMore: (hasMore: boolean) => void;
  setTotalCount: (count: number) => void;
  
  setError: (error: string | null) => void;
  
  setLastUpdated: () => void;
  
  // Real-time updates
  addArticle: (article: NewsArticle) => void;
  updateArticle: (id: string, updates: Partial<NewsArticle>) => void;
  removeArticle: (id: string) => void;
  
  // Sentiment
  getSentimentForSymbol: (symbol: string) => { bullish: number; bearish: number; neutral: number };
  getOverallSentiment: () => { bullish: number; bearish: number; neutral: number };
  
  // Reset
  reset: () => void;
}

const defaultFilter: NewsFilter = {
  query: '',
  symbols: [],
  sectors: [],
  categories: [],
  sources: [],
  sentiment: undefined,
  dateFrom: null,
  dateTo: null,
  isBreaking: false,
  isPremium: false,
  language: 'en',
  sortBy: 'publishedAt',
  sortOrder: 'desc',
  page: 1,
  limit: 20,
};

const initialState = {
  articles: [] as NewsArticle[],
  stockNews: {} as Record<string, NewsArticle[]>,
  breakingNews: [] as NewsArticle[],
  filter: defaultFilter,
  categories: NEWS_CATEGORIES,
  selectedCategory: null,
  sources: NEWS_SOURCES,
  selectedSources: NEWS_SOURCES,
  loading: {
    general: false,
    stock: {},
    breaking: false,
    more: false,
  },
  page: 1,
  hasMore: true,
  totalCount: 0,
  error: null,
  lastUpdated: 0,
};

export const useNewsStore = create<NewsState>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      setArticles: (articles, append = false) => set((state) => ({
        articles: append ? [...state.articles, ...articles] : articles,
        lastUpdated: Date.now(),
      })),
      
      setStockNews: (symbol, articles) => set((state) => ({
        stockNews: { ...state.stockNews, [symbol]: articles },
        loading: { ...state.loading, stock: { ...state.loading.stock, [symbol]: false } },
      })),
      
      addStockNews: (symbol, articles) => set((state) => ({
        stockNews: { 
          ...state.stockNews, 
          [symbol]: [...(state.stockNews[symbol] || []), ...articles] 
        },
      })),
      
      setBreakingNews: (breakingNews) => set({ breakingNews, lastUpdated: Date.now() }),
      
      setFilter: (filter) => set((state) => ({
        filter: { ...state.filter, ...filter },
      })),
      
      resetFilter: () => set({ filter: defaultFilter }),
      
      setCategory: (selectedCategory) => set({ selectedCategory }),
      
      setSources: (selectedSources) => set({ selectedSources }),
      
      toggleSource: (source) => set((state) => ({
        selectedSources: state.selectedSources.includes(source)
          ? state.selectedSources.filter((s) => s !== source)
          : [...state.selectedSources, source],
      })),
      
      setLoading: (key, loading) => set((state) => ({
        loading: { ...state.loading, [key]: loading },
      })),
      
      setPage: (page) => set({ page }),
      
      setHasMore: (hasMore) => set({ hasMore }),
      
      setTotalCount: (totalCount) => set({ totalCount }),
      
      setError: (error) => set({ error }),
      
      setLastUpdated: () => set({ lastUpdated: Date.now() }),
      
      addArticle: (article) => set((state) => ({
        articles: [article, ...state.articles].slice(0, 1000),
        breakingNews: article.category === 'markets' ? [article, ...state.breakingNews].slice(0, 50) : state.breakingNews,
        lastUpdated: Date.now(),
      })),
      
      updateArticle: (id, updates) => set((state) => ({
        articles: state.articles.map((a) => (a.id === id ? { ...a, ...updates } : a)),
        breakingNews: state.breakingNews.map((a) => (a.id === id ? { ...a, ...updates } : a)),
        stockNews: Object.fromEntries(
          Object.entries(state.stockNews).map(([symbol, articles]) => [
            symbol,
            articles.map((a) => (a.id === id ? { ...a, ...updates } : a)),
          ])
        ),
      })),
      
      removeArticle: (id) => set((state) => ({
        articles: state.articles.filter((a) => a.id !== id),
        breakingNews: state.breakingNews.filter((a) => a.id !== id),
        stockNews: Object.fromEntries(
          Object.entries(state.stockNews).map(([symbol, articles]) => [
            symbol,
            articles.filter((a) => a.id !== id),
          ])
        ),
      })),
      
      getSentimentForSymbol: (symbol) => {
        const articles = get().stockNews[symbol] || [];
        const sentiments = articles.reduce(
          (acc, article) => {
            const key = article.sentiment.toLowerCase() as 'bullish' | 'bearish' | 'neutral';
            acc[key]++;
            return acc;
          },
          { bullish: 0, bearish: 0, neutral: 0 }
        );
        return sentiments;
      },
      
      getOverallSentiment: () => {
        const articles = get().articles;
        const sentiments = articles.reduce(
          (acc, article) => {
            const key = article.sentiment.toLowerCase() as 'bullish' | 'bearish' | 'neutral';
            acc[key]++;
            return acc;
          },
          { bullish: 0, bearish: 0, neutral: 0 }
        );
        return sentiments;
      },
      
      reset: () => set(initialState),
    }),
    {
      name: 'indimarkets-news',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        filter: state.filter,
        selectedCategory: state.selectedCategory,
        selectedSources: state.selectedSources,
      }),
    }
  )
);

export default useNewsStore;