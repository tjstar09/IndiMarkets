/**
 * NotFoundPage - 404 page
 */

import { Link } from 'react-router-dom';
import { Home, Search, RefreshCw } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center space-y-6">
        <div className="text-9xl font-bold text-muted-foreground/20">404</div>
        <h1 className="text-3xl font-bold">Page Not Found</h1>
        <p className="text-muted-foreground max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex items-center justify-center gap-4 pt-4">
          <Link
            to="/"
            className="btn btn-primary gap-2"
          >
            <Home size={18} /> Back to Dashboard
          </Link>
          <button
            onClick={() => window.history.back()}
            className="btn btn-secondary gap-2"
          >
            <RefreshCw size={18} /> Go Back
          </button>
        </div>
        <div className="text-sm text-muted-foreground">
          Or press <kbd className="px-2 py-1 bg-muted rounded">⌘K</kbd> to open command palette
        </div>
      </div>
    </div>
  );
}