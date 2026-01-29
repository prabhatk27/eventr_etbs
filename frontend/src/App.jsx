import { Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Navbar from "./components/Navbar";
import NotFound from "./pages/NotFound";

import SsoCallback from "./pages/auth/SsoCallback";
import EventCalender from "./pages/calender/EventCalender";
import EventDetails from "./pages/events/EventDetails";
import SeatSelection from "./pages/events/SeatSelection";

import SignInPage from "./pages/auth/SignInPage";
import SignUpPage from "./pages/auth/SignUpPage";
import CompleteProfile from "./pages/auth/CompleteProfile";
import ProfilePage from "./pages/auth/ProfilePage";
import MyBookings from "./pages/auth/MyBookings";
import EventsPage from "./pages/events/EventsPage";
import PublicRoute from "./routes/PublicRoute";
import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <div className="min-h-screen bg-[#FFF9F4] relative w-full">
      <Header />
      <Navbar />

      <main className="grow">
        <Routes>
          <Route path="/" element={<Home />} />

          {/* Auth Protected & Public Routes */}
          <Route
            path="/sign-up"
            element={
              <PublicRoute>
                <SignUpPage />
              </PublicRoute>
            }
          />
          <Route
            path="/sign-in"
            element={
              <PublicRoute>
                <SignInPage />
              </PublicRoute>
            }
          />
          <Route
            path="/complete-profile"
            element={
              <ProtectedRoute>
                <CompleteProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            }
          />

          <Route path="/sso-callback" element={<SsoCallback />} />
          <Route path="/event-calendar" element={<EventCalender />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route
            path="/events/:eventId/seats"
            element={
              <ProtectedRoute>
                <SeatSelection />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
