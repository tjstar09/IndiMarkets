/**
 * News Type Definitions
 * Types for news articles, sentiment analysis, and news feeds
 */

// ============================================
// NEWS ARTICLE TYPES
// ============================================

export type NewsCategory = 
  | 'markets' 
  | 'earnings' 
  | 'mergers' 
  | 'ipo' 
  | 'economy' 
  | 'policy' 
  | 'global' 
  | 'sectoral' 
  | 'technical' 
  | 'fundamental' 
  | 'commodity' 
  | 'currency';

export type NewsSentiment = 'BULLISH' | 'BEARISH' | 'NEUTRAL';

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  content: string;
  url: string;
  imageUrl?: string;
  source: string;
  author?: string;
  publishedAt: number;        // Unix timestamp in milliseconds
  category: NewsCategory;
  symbols: string[];          // Related stock symbols
  sentiment: NewsSentiment;
  sentimentScore: number;     // -1 to 1
  language: string;
  relevanceScore?: number;    // 0-1 relevance to user's interests
  readTime?: number;          // Estimated read time in minutes
}

export interface NewsSource {
  id: string;
  name: string;
  url: string;
  category: NewsCategory[];
  language: string;
  country: string;
  reliability: number;        // 0-1 score
  bias?: 'left' | 'center' | 'right';
  logoUrl?: string;
  rssUrl?: string;
  apiEnabled: boolean;
  rateLimit?: number;         // Requests per minute
}

export interface NewsFeed {
  id: string;
  name: string;
  description?: string;
  sources: string[];          // Source IDs
  categories: NewsCategory[];
  symbols?: string[];         // Filter by symbols
  keywords?: string[];        // Filter by keywords
  sentiment?: NewsSentiment[];
  isDefault: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface NewsFilter {
  query?: string;
  symbols?: string[];
  sectors?: string[];
  categories?: NewsCategory[];
  sources?: string[];
  sentiment?: NewsSentiment[];
  dateFrom?: number | null;
  dateTo?: number | null;
  isBreaking?: boolean;
  isPremium?: boolean;
  language?: string;
  sortBy?: 'publishedAt' | 'relevance' | 'sentiment';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface NewsResponse {
  articles: NewsArticle[];
  totalResults: number;
  hasMore: boolean;
  timestamp: number;
  filters: NewsFilter;
}

export interface NewsSearchParams {
  q?: string;                 // Search query
  category?: NewsCategory;
  sources?: string;
  symbols?: string;
  from?: string;              // ISO date
  to?: string;                // ISO date
  language?: string;
  sortBy?: 'relevancy' | 'popularity' | 'publishedAt';
  pageSize?: number;
  page?: number;
}

// ============================================
// SENTIMENT ANALYSIS TYPES
// ============================================

export interface SentimentAnalysis {
  text: string;
  sentiment: NewsSentiment;
  score: number;              // -1 to 1
  confidence: number;         // 0-1
  entities: SentimentEntity[];
  keywords: SentimentKeyword[];
  summary?: string;
}

export interface SentimentEntity {
  text: string;
  type: 'SYMBOL' | 'COMPANY' | 'PERSON' | 'ORGANIZATION' | 'LOCATION' | 'EVENT';
  sentiment: NewsSentiment;
  score: number;
  mentions: number;
}

export interface SentimentKeyword {
  keyword: string;
  sentiment: NewsSentiment;
  score: number;
  frequency: number;
}

export interface NewsSentimentSummary {
  symbol: string;
  overallSentiment: NewsSentiment;
  overallScore: number;       // -1 to 1
  articleCount: number;
  bullishCount: number;
  bearishCount: number;
  neutralCount: number;
  topKeywords: SentimentKeyword[];
  topEntities: SentimentEntity[];
  trend: 'improving' | 'declining' | 'stable';
  lastUpdated: number;
}

export interface SectorSentiment {
  sector: string;
  sentiment: NewsSentiment;
  score: number;
  articleCount: number;
  topStocks: {
    symbol: string;
    sentiment: NewsSentiment;
    score: number;
  }[];
  timestamp: number;
}

// ============================================
// NEWS ALERTS & NOTIFICATIONS
// ============================================

export type NewsAlertType = 
  | 'breaking' 
  | 'earnings' 
  | 'price_movement' 
  | 'volume_spike' 
  | 'news_sentiment' 
  | 'keyword_match' 
  | 'sector_news' 
  | 'ipo_update';

export interface NewsAlert {
  id: string;
  name: string;
  type: NewsAlertType;
  symbols?: string[];
  sectors?: string[];
  keywords?: string[];
  sentiment?: NewsSentiment;
  minRelevance?: number;
  sources?: string[];
  isActive: boolean;
  channels: ('browser' | 'email' | 'webhook')[];
  webhookUrl?: string;
  cooldownMinutes: number;
  lastTriggered?: number;
  triggerCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface NewsAlertTrigger {
  alertId: string;
  articleId: string;
  matchedCriteria: string[];
  timestamp: number;
  acknowledged: boolean;
}

export interface NewsNotification {
  id: string;
  alertId?: string;
  articleId: string;
  type: 'news' | 'alert' | 'digest';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  read: boolean;
  archived: boolean;
  actionUrl?: string;
  createdAt: number;
  readAt?: number;
}

// ============================================
// NEWS DIGEST & SUMMARIES
// ============================================

export interface NewsDigest {
  id: string;
  name: string;
  frequency: 'realtime' | 'hourly' | 'daily' | 'weekly';
  filters: NewsFilter;
  format: 'email' | 'in-app' | 'webhook';
  recipients: string[];
  isActive: boolean;
  lastSent?: number;
  nextScheduled?: number;
  createdAt: number;
  updatedAt: number;
}

export interface MarketNewsSummary {
  timestamp: number;
  topHeadlines: NewsArticle[];
  marketMovers: {
    gainers: NewsArticle[];
    losers: NewsArticle[];
    active: NewsArticle[];
  };
  sectorNews: Record<string, NewsArticle[]>;
  sentimentOverview: {
    overall: NewsSentiment;
    score: number;
    bullish: number;
    bearish: number;
    neutral: number;
  };
  upcomingEvents: {
    earnings: NewsArticle[];
    economic: NewsArticle[];
    ipos: NewsArticle[];
  };
  trendingKeywords: {
    keyword: string;
    count: number;
    sentiment: NewsSentiment;
  }[];
}

export interface StockNewsSummary {
  symbol: string;
  timestamp: number;
  articles: NewsArticle[];
  sentiment: NewsSentimentSummary;
  keyDevelopments: {
    title: string;
    date: number;
    sentiment: NewsSentiment;
    impact: 'high' | 'medium' | 'low';
  }[];
  upcomingEvents: {
    type: 'earnings' | 'dividend' | 'split' | 'bonus' | 'agm' | 'board_meeting';
    date: number;
    details: string;
  }[];
}

// ============================================
// RSS FEED TYPES
// ============================================

export interface RSSFeed {
  id: string;
  url: string;
  title: string;
  description?: string;
  link: string;
  language: string;
  category: NewsCategory;
  sourceId: string;
  lastFetched?: number;
  fetchInterval: number;      // Minutes
  isActive: boolean;
  errorCount: number;
  lastError?: string;
}

export interface RSSItem {
  guid: string;
  title: string;
  description: string;
  link: string;
  pubDate: number;
  author?: string;
  categories: string[];
  enclosure?: {
    url: string;
    type: string;
    length: number;
  };
  content?: string;
  contentSnippet?: string;
}

export interface RSSParseResult {
  feed: RSSFeed;
  items: RSSItem[];
  newItems: RSSItem[];
  errors: string[];
  fetchedAt: number;
}

// ============================================
// NEWS API SPECIFIC TYPES
// ============================================

export interface NewsAPIArticle {
  source: {
    id: string | null;
    name: string;
  };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
}

export interface NewsAPIResponse {
  status: 'ok' | 'error';
  totalResults: number;
  articles: NewsAPIArticle[];
  code?: string;
  message?: string;
}

export interface AlphaVantageNewsArticle {
  title: string;
  url: string;
  time_published: string;
  authors: string[];
  summary: string;
  banner_image: string;
  source: string;
  category_within_source: string;
  source_domain: string;
  topics: {
    topic: string;
    relevance_score: string;
  }[];
  overall_sentiment_score: number;
  overall_sentiment_label: 'Bullish' | 'Bearish' | 'Neutral' | 'Somewhat-Bullish' | 'Somewhat-Bearish';
  ticker_sentiment: {
    ticker: string;
    relevance_score: string;
    ticker_sentiment_score: string;
    ticker_sentiment_label: 'Bullish' | 'Bearish' | 'Neutral' | 'Somewhat-Bullish' | 'Somewhat-Bearish';
  }[];
}

export interface AlphaVantageNewsResponse {
  items: string;
  sentiment_score_definition: string;
  relevance_score_definition: string;
  feed: AlphaVantageNewsArticle[];
}

// ============================================
// NEWS WIDGET TYPES
// ============================================

export interface NewsWidgetConfig {
  type: 'ticker' | 'cards' | 'list' | 'compact' | 'featured';
  feedId?: string;
  filters?: NewsFilter;
  maxItems: number;
  showImages: boolean;
  showSource: boolean;
  showTime: boolean;
  showSentiment: boolean;
  autoRefresh: boolean;
  refreshInterval: number;    // Seconds
  layout: 'horizontal' | 'vertical' | 'grid';
  itemHeight?: number;
}

export interface NewsTickerItem {
  id: string;
  title: string;
  symbol?: string;
  changePercent?: number;
  sentiment: NewsSentiment;
  url: string;
  timestamp: number;
}

export interface NewsCardProps {
  article: NewsArticle;
  variant?: 'default' | 'compact' | 'featured' | 'minimal';
  showImage?: boolean;
  showSource?: boolean;
  showTime?: boolean;
  showSentiment?: boolean;
  showCategory?: boolean;
  onClick?: (article: NewsArticle) => void;
  className?: string;
}

export interface NewsListProps {
  articles: NewsArticle[];
  loading?: boolean;
  error?: string | null;
  onLoadMore?: () => void;
  hasMore?: boolean;
  variant?: 'cards' | 'list' | 'compact';
  emptyMessage?: string;
  className?: string;
}