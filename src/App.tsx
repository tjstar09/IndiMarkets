/**
 * IndiMarkets - Main App Component
 * Router setup with all routes and providers
 */

import { RouterProvider } from 'react-router-dom';
import { router } from '@/config/router';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
}

export default App;
