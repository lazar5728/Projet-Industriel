/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Shell } from './components/Shell';
import { AppProvider, useApp } from './context/AppContext';
import { AccessControlPage } from './pages/AccessControlPage';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryPage } from './pages/HistoryPage';
import { LoginPage } from './pages/LoginPage';
import { RecognitionPage } from './pages/RecognitionPage';
import { SettingsPage } from './pages/SettingsPage';
import { StatsPage } from './pages/StatsPage';
import { VehiclesPage } from './pages/VehiclesPage';
import { VisitorsPage } from './pages/VisitorsPage';

function AppRouter() {
  const { route, isAuthenticated } = useApp();

  if (!isAuthenticated || route === 'login') {
    return <LoginPage />;
  }

  return (
    <Shell>
      {route === 'dashboard' && <DashboardPage />}
      {route === 'recognition' && <RecognitionPage />}
      {route === 'vehicles' && <VehiclesPage />}
      {route === 'access-control' && <AccessControlPage />}
      {route === 'history' && <HistoryPage />}
      {route === 'visitors' && <VisitorsPage />}
      {route === 'stats' && <StatsPage />}
      {route === 'settings' && <SettingsPage />}
      {route === 'users' && <SettingsPage focusUsers />}
    </Shell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
