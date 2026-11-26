import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { GuestRoute, HomeRedirect, ProtectedRoute } from './components/RouteGuards';

import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ChangePassword from './pages/ChangePassword';
import NotFound from './pages/NotFound';

import AdminDashboard from './pages/admin/AdminDashboard';
import UsersPage from './pages/admin/UsersPage';
import UserDetails from './pages/admin/UserDetails';
import StoresPage from './pages/admin/StoresPage';

import StoreList from './pages/user/StoreList';
import OwnerDashboard from './pages/owner/OwnerDashboard';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/account/password" element={<ChangePassword />} />

          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<UsersPage />} />
            <Route path="/admin/users/:id" element={<UserDetails />} />
            <Route path="/admin/stores" element={<StoresPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['USER']} />}>
            <Route path="/stores" element={<StoreList />} />
          </Route>

          <Route element={<ProtectedRoute roles={['OWNER']} />}>
            <Route path="/owner" element={<OwnerDashboard />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
