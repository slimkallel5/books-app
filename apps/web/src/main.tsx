import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@maktaba/ui-tokens/tokens.css';
import '@maktaba/ui-tokens/styles.css';
import { App } from './App';
import { setUnauthorizedHandler } from './lib/api';
import { useAuth } from './lib/store';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

setUnauthorizedHandler(() => useAuth.getState().expireSession());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
