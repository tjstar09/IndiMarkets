/**
 * IndiMarkets - Main App Component
 * Router setup with all routes and providers
 */

import { RouterProvider } from 'react-router-dom';
import { router } from '@/config/router';

function App() {
  return <RouterProvider router={router} />;
}

export default App;