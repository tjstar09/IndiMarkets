import { useEffect, useMemo } from 'react';
import { Newspaper, RefreshCw } from 'lucide-react';
import { useNewsStore } from '@/store/useNewsStore';
import { useNews } from '@/services/hooks';
import {
  NewsCategoryTabs,
  NewsCard,
  BreakingNewsBar,
  SentimentOverview,
  NewsFilterBar,
} from '@/components/news';
import type { NewsArticle as StoreArticle } from '@/types/news';
import type { NewsArticle as ApiArticle } from '@/services/newsService';

// Mock data fallback when API is unavailable
const MOCK_NEWS: StoreArticle[] = [
  {
    id: '1',
    title: 'Nifty 50 Hits All-Time High as IT Stocks Rally on Strong Q3 Results',
    description: 'The benchmark index crossed 24,000 for the first time driven by heavyweights like TCS, Infosys, and Wipro posting better-than-expected quarterly earnings.',
    content: '',
    url: '#',
    source: 'Moneycontrol',
    publishedAt: Date.now() - 1800000,
    category: 'markets',
    symbols: ['TCS', 'INFY', 'WIPRO', 'NIFTY 50'],
    sentiment: 'BULLISH',
    sentimentScore: 0.72,
    language: 'en',
  },
  {
    id: '2',
    title: 'RBI Holds Repo Rate Steady at 6.5% Amid Inflation Concerns',
    description: 'The Reserve Bank of India maintained its benchmark rate, citing persistent food inflation and global uncertainty despite calls for a cut.',
    content: '',
    url: '#',
    source: 'Economic Times',
    publishedAt: Date.now() - 3600000,
    category: 'economy',
    symbols: ['RBI'],
    sentiment: 'NEUTRAL',
    sentimentScore: 0.05,
    language: 'en',
  },
  {
    id: '3',
    title: 'Reliance Industries Plans ₹75,000 Cr Green Energy Investment Over 3 Years',
    description: 'Mukesh Ambani announced a massive green energy push including solar, hydrogen, and EV battery manufacturing at the AGM.',
    content: '',
    url: '#',
    source: 'LiveMint',
    publishedAt: Date.now() - 5400000,
    category: 'earnings',
    symbols: ['RELIANCE'],
    sentiment: 'BULLISH',
    sentimentScore: 0.81,
    language: 'en',
  },
  {
    id: '4',
    title: 'HDFC Bank Q3 Profit Misses Estimates, Shares Drop 3% in Early Trade',
    description: "India's largest private bank reported a 2% YoY decline in net profit due to higher provisioning costs and margin compression.",
    content: '',
    url: '#',
    source: 'CNBC TV18',
    publishedAt: Date.now() - 7200000,
    category: 'earnings',
    symbols: ['HDFCBANK'],
    sentiment: 'BEARISH',
    sentimentScore: -0.65,
    language: 'en',
  },
  {
    id: '5',
    title: 'Tata Motors Receives SEBI Approval for Jaguar Land Rover IPO',
    description: "JLR's proposed London listing is expected to raise $8-10 billion, making it one of the largest IPOs from India this year.",
    content: '',
    url: '#',
    source: 'Business Standard',
    publishedAt: Date.now() - 9000000,
    category: 'ipo',
    symbols: ['TATAMOTORS'],
    sentiment: 'BULLISH',
    sentimentScore: 0.58,
    language: 'en',
  },
  {
    id: '6',
    title: 'Indian Rupee Falls to 84.50 Against Dollar on FII Selling Pressure',
    description: 'Foreign institutional investors continue to pull out of Indian equities, putting pressure on the rupee.',
    content: '',
    url: '#',
    source: 'Financial Express',
    publishedAt: Date.now() - 10800000,
    category: 'currency',
    symbols: ['USDINR'],
    sentiment: 'BEARISH',
    sentimentScore: -0.45,
    language: 'en',
  },
  {
    id: '7',
    title: 'Bajaj Finance Stock Breaks Out of 6-Month Consolidation Zone',
    description: 'Technical analysts note a strong breakout with volume confirmation, suggesting potential upside to ₹8,500.',
    content: '',
    url: '#',
    source: 'TradingView',
    publishedAt: Date.now() - 12600000,
    category: 'technical',
    symbols: ['BAJFINANCE'],
    sentiment: 'BULLISH',
    sentimentScore: 0.55,
    language: 'en',
  },
  {
    id: '8',
    title: 'Global Markets: Wall Street Rallies on Strong US Jobs Data',
    description: 'S&P 500 and Nasdaq closed at record highs as the US economy added more jobs than expected, easing recession fears.',
    content: '',
    url: '#',
    source: 'Reuters',
    publishedAt: Date.now() - 14400000,
    category: 'global',
    symbols: [],
    sentiment: 'BULLISH',
    sentimentScore: 0.68,
    language: 'en',
  },
  {
    id: '9',
    title: 'Metal Sector Rallies as China Stimulus Measures Boost Commodity Demand',
    description: 'Nifty Metal index surged 4% led by Tata Steel, JSW Steel, and Hindalco on renewed Chinese infrastructure spending.',
    content: '',
    url: '#',
    source: 'Zee Business',
    publishedAt: Date.now() - 18000000,
    category: 'sectoral',
    symbols: ['TATASTEEL', 'JSWSTEEL', 'HINDALCO'],
    sentiment: 'BULLISH',
    sentimentScore: 0.62,
    language: 'en',
  },
  {
    id: '10',
    title: 'Crude Oil Prices Surge Past $82 as Middle East Tensions Escalate',
    description: 'Brent crude jumped 3% on supply disruption fears, impacting airline and FMCG stocks in Indian markets.',
    content: '',
    url: '#',
    source: 'Bloomberg Quint',
    publishedAt: Date.now() - 21600000,
    category: 'commodity',
    symbols: ['RELIANCE', 'BPCL', 'IOC'],
    sentiment: 'BEARISH',
    sentimentScore: -0.38,
    language: 'en',
  },
];

const MOCK_BREAKING: StoreArticle[] = [
  {
    id: 'b1',
    title: 'Nifty crosses 24,000 for the first time in history',
    description: '',
    content: '',
    url: '#',
    source: 'NSE India',
    publishedAt: Date.now() - 600000,
    category: 'markets',
    symbols: ['NIFTY 50'],
    sentiment: 'BULLISH',
    sentimentScore: 0.9,
    language: 'en',
  },
  {
    id: 'b2',
    title: 'FII net buying ₹2,800 crore today — highest single-day inflow in 3 months',
    description: '',
    content: '',
    url: '#',
    source: 'Economic Times',
    publishedAt: Date.now() - 1200000,
    category: 'markets',
    symbols: [],
    sentiment: 'BULLISH',
    sentimentScore: 0.75,
    language: 'en',
  },
];

function mapApiArticle(a: ApiArticle): StoreArticle {
  const validCategories = [
    'markets', 'earnings', 'mergers', 'ipo', 'economy', 'policy',
    'global', 'sectoral', 'technical', 'fundamental', 'commodity', 'currency',
  ];
  return {
    id: a.id,
    title: a.title,
    description: a.description,
    content: a.content,
    url: a.url,
    imageUrl: a.imageUrl,
    source: a.source,
    publishedAt: a.publishedAt,
    category: validCategories.includes(a.category) ? (a.category as StoreArticle['category']) : 'markets',
    symbols: a.symbols,
    sentiment: (a.sentiment?.toUpperCase() || 'NEUTRAL') as StoreArticle['sentiment'],
    sentimentScore: a.sentimentScore ?? 0,
    language: a.language || 'en',
  };
}

export function NewsPage() {
  const {
    articles,
    breakingNews,
    selectedCategory,
    setCategory,
    filter,
    setArticles,
    setBreakingNews,
  } = useNewsStore();
  const { categories } = useNewsStore();

  const { data: apiNews, isLoading, refetch } = useNews();

  // Populate store from API on load, fall back to mock data
  useEffect(() => {
    if (articles.length === 0) {
      if (apiNews && apiNews.length > 0) {
        const mapped = apiNews.map(mapApiArticle);
        setArticles(mapped);
        setBreakingNews(mapped.slice(0, 2));
      } else if (!isLoading) {
        // API failed or unavailable, use mock data
        setArticles(MOCK_NEWS);
        setBreakingNews(MOCK_BREAKING);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- populate once
  }, [apiNews, isLoading]);

  const bullish = useNewsStore((s) => s.articles.filter((a) => a.sentiment === 'BULLISH').length);
  const bearish = useNewsStore((s) => s.articles.filter((a) => a.sentiment === 'BEARISH').length);
  const neutral = useNewsStore((s) => s.articles.filter((a) => a.sentiment === 'NEUTRAL').length);

  const filteredArticles = useMemo(() => {
    let result = articles;
    if (selectedCategory) {
      result = result.filter((a) => a.category === selectedCategory);
    }
    if (filter.query) {
      const q = filter.query.toLowerCase();
      result = result.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.source.toLowerCase().includes(q) ||
          a.symbols.some((s) => s.toLowerCase().includes(q))
      );
    }
    return result;
  }, [articles, selectedCategory, filter.query]);

  const featuredArticle = filteredArticles[0];
  const remainingArticles = filteredArticles.slice(1);

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Newspaper className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">News</h1>
            <p className="text-sm text-muted-foreground">
              {isLoading ? 'Loading news...' : `${articles.length} articles`}
            </p>
          </div>
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Breaking News */}
      <BreakingNewsBar articles={breakingNews} />

      {/* Category Tabs */}
      <NewsCategoryTabs
        categories={categories}
        selected={selectedCategory}
        onSelect={setCategory}
      />

      {/* Filter Bar */}
      <NewsFilterBar />

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-4">
          {filteredArticles.length === 0 ? (
            <div className="text-center py-12">
              <Newspaper className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No articles found</p>
              <p className="text-xs text-muted-foreground/70 mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            <>
              {/* Featured Article */}
              {featuredArticle && (
                <NewsCard article={featuredArticle} variant="featured" />
              )}

              {/* Article List */}
              <div className="space-y-3">
                {remainingArticles.map((article) => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <SentimentOverview
            bullish={bullish}
            bearish={bearish}
            neutral={neutral}
          />

          {/* Trending Tickers */}
          <div className="p-4 rounded-xl border border-border">
            <h4 className="text-sm font-semibold text-foreground mb-3">Trending Tickers</h4>
            <div className="space-y-2">
              {['RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'BAJFINANCE'].map((sym) => (
                <div key={sym} className="flex items-center justify-between py-1.5 border-b border-border last:border-0">
                  <span className="text-sm font-medium">{sym}</span>
                  <span className="text-xs text-muted-foreground">
                    {articles.filter((a) => a.symbols.includes(sym)).length} articles
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Source Filters */}
          <div className="p-4 rounded-xl border border-border">
            <h4 className="text-sm font-semibold text-foreground mb-3">Sources</h4>
            <div className="space-y-1.5 max-h-[300px] overflow-y-auto">
              {useNewsStore.getState().sources.slice(0, 10).map((source) => {
                const count = articles.filter((a) => a.source === source).length;
                if (count === 0) return null;
                return (
                  <div key={source} className="flex items-center justify-between text-xs py-1">
                    <span className="text-muted-foreground truncate">{source}</span>
                    <span className="text-muted-foreground/70 ml-2">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
