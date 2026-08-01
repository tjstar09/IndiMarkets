/**
 * IndiMarkets Router Configuration
 * Creates the React Router instance with all routes
 */

import { createBrowserRouter } from 'react-router-dom';
import { routes } from './routes';

export const router = createBrowserRouter(routes);