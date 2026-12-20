
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './app/App'
import { queryClient } from './lib/queryClient'
import { QueryBroadcastSync } from './lib/QueryBroadcastSync'

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <QueryBroadcastSync />
    <App />
  </QueryClientProvider>
)
