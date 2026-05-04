import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import { AppLayout } from './components/layout/AppLayout';

// Landlord
import LandlordOverview  from './pages/landlord/Overview';
import Rooms             from './pages/landlord/Rooms';
import Tenants           from './pages/landlord/Tenants';
import Utilities         from './pages/landlord/Utilities';
import LandlordBills     from './pages/landlord/Bills';
import Reports           from './pages/landlord/Reports';
import Contracts         from './pages/landlord/Contracts';
import LandlordNotifications from './pages/landlord/Notifications';

// Tenant
import TenantOverview from './pages/tenant/Overview';
import MyRoom         from './pages/tenant/MyRoom';
import TenantBills    from './pages/tenant/Bills';

import TenantNotifications from './pages/tenant/Notifications';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/tenant" element={<AppLayout allowedRole="tenant" />}>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<TenantOverview />} />
          <Route path="my-room"  element={<MyRoom />} />
          <Route path="bills"    element={<TenantBills />} />

          <Route path="notifications" element={<TenantNotifications />} />
        </Route>

        <Route path="/landlord" element={<AppLayout allowedRole="landlord" />}>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview"   element={<LandlordOverview />} />
          <Route path="rooms"      element={<Rooms />} />
          <Route path="tenants"    element={<Tenants />} />
          <Route path="contracts"  element={<Contracts />} />
          <Route path="utilities"  element={<Utilities />} />
          <Route path="bills"      element={<LandlordBills />} />
          <Route path="reports"    element={<Reports />} />
          <Route path="notifications" element={<LandlordNotifications />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
