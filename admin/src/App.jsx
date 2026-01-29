import React from "react";
import { Routes, Route } from "react-router-dom";

import Home from "./components/Home";

import AdminLogin from "./pages/AdminLogin";
import GuardLogin from "./pages/GuardLogin";

import AdminDashboard from "./pages/AdminDashboard";
import GuardDashboard from "./pages/GuardDashboard";

import AdminProtectedRoute from "./routes/AdminProtectedRoutes";
import GuardProtectedRoute from "./routes/GuardProtectedRoutes";

function App() {
  return (
    // <div className='min-h-screen bg-[#FFF9F4] relative w-full'>
    <div className="min-h-screen relative w-full">
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Public Routes */}
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/guard-login" element={<GuardLogin />} />

        {/* Guard protected routes */}
        <Route element={<GuardProtectedRoute />}>
          <Route path="/guard" element={<GuardDashboard />} />
        </Route>

        {/* Admin protected routes */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </div>
  );
}

export default App;
