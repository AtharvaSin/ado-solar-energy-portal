import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import App from './App';
import { setMswActive } from './lib/api';
import './index.css';

// Initialize React Query client with retry configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 2, // Retry twice for fallback timing
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000),
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * Initialize Mock Service Worker for API mocking
 * Returns true if MSW is working correctly, false otherwise
 */
async function enableMocking(): Promise<boolean> {
  // Check if service workers are supported
  if (!('serviceWorker' in navigator)) {
    console.warn('[MSW] Service workers not supported in this browser');
    return false;
  }

  try {
    const { worker } = await import('./mocks/browser');

    await worker.start({
      onUnhandledRequest: 'bypass',
      serviceWorker: {
        url: '/mockServiceWorker.js',
      },
      quiet: false, // Enable logging for debugging
    });

    // Wait for service worker to be ready
    const registration = await navigator.serviceWorker.ready;
    console.log('[MSW] Service Worker registered:', registration.scope);

    // Small delay to ensure SW is intercepting
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Test if MSW is actually intercepting requests
    const testRes = await fetch('/api/sites');
    const contentType = testRes.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      console.log('[MSW] Mock Service Worker working correctly');
      setMswActive(true);
      return true;
    } else {
      console.warn(
        '[MSW] Service worker registered but not intercepting requests'
      );
      console.warn('[MSW] Response content-type:', contentType);
      return false;
    }
  } catch (error) {
    console.error('[MSW] Failed to start Mock Service Worker:', error);
    return false;
  }
}

// Start the application
enableMocking().then((mswReady) => {
  if (!mswReady) {
    console.warn('[App] MSW not available - API calls will use static JSON fallback');
  }

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </React.StrictMode>
  );
});
