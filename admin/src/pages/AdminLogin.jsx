import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom"; // Added Link
import { login, isAdminAuthenticated } from "../utils/auth";
import { ArrowLeft } from "lucide-react"; // Added Icon

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    // If already authenticated, redirect to dashboard
    if (isAdminAuthenticated()) {
      navigate("/admin");
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.user.role === "ADMIN") {
          login(data.token, data.user.role);
          navigate("/admin");
        } else {
          setError(
            "Access Denied: You satisfy the login but are not an Admin.",
          );
        }
      } else {
        setError(data.message || "Login failed");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <Link
        to="/"
        className="absolute top-4 left-4 p-2 rounded-full bg-white shadow-sm hover:bg-gray-100 transition-colors"
      >
        <ArrowLeft className="w-5 h-5 text-gray-600" />
      </Link>
      <div className="w-full max-w-sm animate-fade-in">
        <div className="bg-card border bg-white rounded-2xl shadow-soft p-8 sm:p-10">
          <div className="text-center mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              Admin Login
            </h1>
            <p className="text-muted-foreground">
              Sign in to access Admin Dashboard
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 mb-6">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Admin Email"
              className="w-full px-4 py-3 rounded-xl border border-border"
              required
            />

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-4 py-3 rounded-xl border border-border"
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-400 text-primary-foreground py-3.5 rounded-xl "
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="text-center text-xs text-muted-foreground">
            Restricted access • Admin only
          </p>
        </div>
      </div>
    </div>
  );
}
