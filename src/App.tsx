import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { AvailabilityCalendarPage } from './pages/AvailabilityCalendarPage';
import { DashboardPage } from './pages/DashboardPage';
import { FavouritesPage } from './pages/FavouritesPage';
import { HistoryPage } from './pages/HistoryPage';
import { SearchTrainsPage } from './pages/SearchTrainsPage';
import { SeatAvailabilityPage } from './pages/SeatAvailabilityPage';
import { SettingsPage } from './pages/SettingsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/search" element={<SearchTrainsPage />} />
            <Route path="/availability" element={<SeatAvailabilityPage />} />
            <Route path="/calendar" element={<AvailabilityCalendarPage />} />
            <Route path="/favourites" element={<FavouritesPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
