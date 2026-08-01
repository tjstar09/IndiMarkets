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

  // Populate store from API on load
  useEffect(() => {
    if (apiNews && apiNews.length > 0 && articles.length === 0) {
      const mapped = apiNews.map(mapApiArticle);
      setArticles(mapped);
      // Use first 2 as breaking news
      setBreakingNews(mapped.slice(0, 2));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- populate once
  }, [apiNews]);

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
          {isLoading && articles.length === 0 ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">Loading news...</p>
            </div>
          ) : filteredArticles.length === 0 ? (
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
