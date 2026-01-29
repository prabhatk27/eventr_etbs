import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="bg-white border rounded-2xl shadow-soft p-8 sm:p-10 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold mb-3">
            Access Portal
          </h1>
          <p className="text-muted-foreground mb-8">
            Choose your role to continue
          </p>

          <div className="space-y-4">
            {/* Guard Button */}
            <button
              onClick={() => navigate("/guard-login")}
              className="w-full py-4 rounded-xl border border-border
                         hover:border-orange-400 hover:bg-orange-50
                         transition-all duration-200 font-medium"
            >
              Guard Login
            </button>

            {/* Admin Button */}
            <button
              onClick={() => navigate("/admin-login")}
              className="w-full py-4 rounded-xl bg-orange-400
                         text-white font-medium
                         hover:bg-orange-500
                         transition-all duration-200"
            >
              Admin Login
            </button>
          </div>

          <p className="mt-8 text-xs text-muted-foreground">
            Restricted access • Authorized users only
          </p>
        </div>
      </div>
    </div>
  );
}
