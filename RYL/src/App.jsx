import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Booking from "./pages/Booking";
import Bikes from "./pages/Bikes";
import BikesDetails from "./pages/BikesDetails";
import Login from "./pages/login";
import Register from "./pages/register";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminAddBike from "./pages/AdminAddBike";
import AdminBikeStock from "./pages/AdminBikeStock";
import AdminBookings from "./pages/AdminBookings";
import Profile from "./pages/profile";
import ProtectedAdminRoute from "./component/ProtectedAdminRoute";
import Footer from "./component/Footer";
import Navbar from "./component/Nav";
import { AuthProvider } from "./context/AuthContext";
import "./styles/main.css";

function AppContent() {
  const location = useLocation();
  const hideFooterRoutes = ['/login'];
  const shouldShowFooter = !hideFooterRoutes.includes(location.pathname);

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/bikes" element={<Bikes />} />
        <Route path="/bikes/:id" element={<BikesDetails />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/booking/:id" element={<Booking />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={
          <ProtectedAdminRoute>
            <AdminDashboard />
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/add-bike" element={
          <ProtectedAdminRoute>
            <AdminAddBike />
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/bike-stock" element={
          <ProtectedAdminRoute>
            <AdminBikeStock />
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/bookings" element={
          <ProtectedAdminRoute>
            <AdminBookings />
          </ProtectedAdminRoute>
        } />
      </Routes>
      {shouldShowFooter && <Footer />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;