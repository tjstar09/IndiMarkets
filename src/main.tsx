/**
 * IndiMarkets - Entry Point
 * Main application bootstrap with all providers
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { persistQueryClient } from '@tanstack/react-query-persist-client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/components/common/ThemeProvider';
import App from './App';
import './index.css';
import './styles/themes.css';
import './styles/scrollbar.css';
import './styles/animations.css';
import './styles/chartOverrides.css';

// ============================================
// QUERY CLIENT CONFIGURATION
// ============================================

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes - increased for better caching
      gcTime: 30 * 60 * 1000,   // 30 minutes - cache persists longer
      retry: false, // Don't retry — fall back to mock data instead
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
    mutations: {
      retry: false,
    },
  },
});

// ============================================
// PERSISTENCE SETUP
// ============================================

// Create a persister using localStorage
const persister = createSyncStoragePersister({
  storage: window.localStorage,
  // Throttle writes to localStorage to avoid excessive I/O
  throttleTime: 1000,
});

// Persist the query client to localStorage
persistQueryClient({
  queryClient,
  persister,
  maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
  buster: 'indimarkets-v1', // Increment to invalidate old cache
});

// ============================================
// APP ROOT
// ============================================

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--color-bg-modal)',
              border: '1px solid var(--color-border-primary)',
              color: 'var(--color-text-primary)',
            },
          }}
        />
      </ThemeProvider>
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  </StrictMode>
);