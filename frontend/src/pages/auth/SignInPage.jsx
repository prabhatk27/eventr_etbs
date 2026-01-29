import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signin } from "../../lib/api";

export default function SignInPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await signin({ email, password });

      // Save JWT
      localStorage.setItem("token", data.token);

      if (data.needsProfile) {
        navigate("/complete-profile");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.message || "Signin failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
        <h1 className="text-2xl font-bold text-center mb-6">
          Welcome back
        </h1>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-600 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border"
            required
          />

          <button
            disabled={loading}
            className="w-full bg-orange-400 text-white py-3 rounded-xl"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="text-center text-sm mt-4">
          Don’t have an account?{" "}
          <span
            className="text-orange-500 cursor-pointer"
            onClick={() => navigate("/sign-up")}
          >
            Sign up
          </span>
        </p>
      </div>
    </div>
  );
}




/////////////////////////////////////////////////

// First change
// clerk and sso callback

// import { useState } from "react";
// import {
//   useSignIn,
//   useSignUp,
//   useClerk,
// } from "@clerk/clerk-react";
// import { useNavigate } from "react-router-dom";

// /* ---------- Icons (UNCHANGED) ---------- */

// const GoogleIcon = () => (
//   <svg className="w-5 h-5" viewBox="0 0 24 24">
//     <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
//     <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
//     <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
//     <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
//   </svg>
// );

// const FacebookIcon = () => (
//   <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#1877F2">
//     <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
//   </svg>
// );

// /* ---------- Component ---------- */

// export default function SignInPage() {
//   const [isSignUp, setIsSignUp] = useState(false);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const { signIn, isLoaded: signInLoaded } = useSignIn();
//   const { signUp, isLoaded: signUpLoaded } = useSignUp();
//   const { setActive } = useClerk();
//   const navigate = useNavigate();

//   /* ---------- Email / Password ---------- */

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     try {
//       if (isSignUp) {
//         const result = await signUp.create({
//           emailAddress: email,
//           password,
//         });

//         if (result.status === "complete") {
//           await setActive({ session: result.createdSessionId });
//           navigate("/");
//         }
//       } else {
//         const result = await signIn.create({
//           identifier: email,
//           password,
//         });

//         if (result.status === "complete") {
//           await setActive({ session: result.createdSessionId });
//           navigate("/");
//         }
//       }
//     } catch (err) {
//       setError(err.errors?.[0]?.message || "Authentication failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   /* ---------- OAuth ---------- */

//   const loginWithGoogle = () => {
//     if (!signInLoaded) return;
//     signIn.authenticateWithRedirect({
//       strategy: "oauth_google",
//       redirectUrl: "/sso-callback",
//       redirectUrlComplete: "/",
//     });
//   };

//   const loginWithFacebook = () => {
//     if (!signInLoaded) return;
//     signIn.authenticateWithRedirect({
//       strategy: "oauth_facebook",
//       redirectUrl: "/sso-callback",
//       redirectUrlComplete: "/",
//     });
//   };

//   /* ---------- UI (UNCHANGED) ---------- */

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-background p-4">
//       <div className="w-full max-w-md animate-fade-in">
//         <div className="bg-card rounded-2xl shadow-soft p-8 sm:p-10">
//           <div className="text-center mb-8">
//             <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
//               {isSignUp ? "Create account" : "Welcome back"}
//             </h1>
//             <p className="text-muted-foreground">
//               {isSignUp
//                 ? "Sign up to get started"
//                 : "Sign in to continue to your account"}
//             </p>
//           </div>

//           {error && (
//             <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
//               {error}
//             </div>
//           )}

//           <form onSubmit={handleSubmit} className="space-y-4 mb-6">
//             <input
//               type="email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               placeholder="Enter your email"
//               className="w-full px-4 py-3 rounded-xl border border-border"
//               required
//             />

//             <input
//               type="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               placeholder="Enter your password"
//               className="w-full px-4 py-3 rounded-xl border border-border"
//               required
//             />

//             <button
//               type="submit"
//               disabled={loading || !signInLoaded || !signUpLoaded}
//               className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl"
//             >
//               {loading ? "Loading..." : isSignUp ? "Sign up" : "Sign in"}
//             </button>
//           </form>

//           <div className="flex items-center gap-4 mb-6">
//             <div className="flex-1 h-px bg-border" />
//             <span className="text-sm text-muted-foreground">or continue with</span>
//             <div className="flex-1 h-px bg-border" />
//           </div>

//           <div className="space-y-3">
//             <button onClick={loginWithGoogle} className="w-full flex items-center justify-center gap-3 border rounded-xl py-3.5 cursor-pointer">
//               <GoogleIcon /> Continue with Google
//             </button>

//             <button onClick={loginWithFacebook} className="w-full flex items-center justify-center gap-3 border rounded-xl py-3.5 cursor-pointer">
//               <FacebookIcon /> Continue with Facebook
//             </button>
//           </div>

//           <p className="text-center text-sm mt-6">
//             {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
//             <button onClick={() => setIsSignUp(!isSignUp)} className="text-primary font-medium">
//               {isSignUp ? "Sign in" : "Sign up"}
//             </button>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }

////////////////////////////////////////
// Second changed


// import { useState } from "react";
// import { useSignIn, useSignUp, useClerk } from "@clerk/clerk-react";
// import { useNavigate } from "react-router-dom";
// import SocialAuthButtons from "../../icons/SocialAuthButtons";

// export default function SignInPage() {
//   const [isSignUp, setIsSignUp] = useState(false);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const { signIn, isLoaded: signInLoaded } = useSignIn();
//   const { signUp, isLoaded: signUpLoaded } = useSignUp();
//   const { setActive } = useClerk();
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     try {
//       const result = isSignUp
//         ? await signUp.create({ emailAddress: email, password })
//         : await signIn.create({ identifier: email, password });

//       if (result.status === "complete") {
//         await setActive({ session: result.createdSessionId });
//         navigate("/");
//       }
//     } catch (err) {
//       setError(err.errors?.[0]?.message || "Authentication failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const loginWithGoogle = () => {
//     signIn.authenticateWithRedirect({
//       strategy: "oauth_google",
//       redirectUrl: "/sso-callback",
//       redirectUrlComplete: "/",
//     });
//   };

//   const loginWithFacebook = () => {
//     signIn.authenticateWithRedirect({
//       strategy: "oauth_facebook",
//       redirectUrl: "/sso-callback",
//       redirectUrlComplete: "/",
//     });
//   };

//   return (
//     <div className="flex items-center justify-center p-4">
//       <div className="w-full max-w-md ">
//         <div className="bg-white rounded-2xl shadow-2xl p-8 sm:p-10">
//           <h1 className="text-2xl font-bold text-center mb-8">
//             {isSignUp ? "Create account" : "Welcome back"}
//           </h1>

//           {error && (
//             <div className="mb-4 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
//               {error}
//             </div>
//           )}

//           <form onSubmit={handleSubmit} className="space-y-4 mb-6">
//             <input
//               type="email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               placeholder="Email"
//               className="w-full px-4 py-3 rounded-4xl border border-gray-300 shadow-xl"
//               required
//             />

//             <input
//               type="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               placeholder="Password"
//               className="w-full px-4 py-3 rounded-4xl border border-gray-300 shadow-xl"
//               required
//             />

//             <button
//               disabled={loading || !signInLoaded || !signUpLoaded}
//               className="w-1/3 mx-auto bg-orange-400 flex justify-center items-center text-white py-3 rounded-4xl cursor-pointer"
//             >
//               {loading ? "Loading..." : isSignUp ? "Sign up" : "Sign in"}
//             </button>
//           </form>

//           <div className="flex items-center gap-4 mb-6">
//             <div className="flex-1 h-px bg-border" />
//             <span className="text-sm text-muted-foreground">or continue with</span>
//             <div className="flex-1 h-px bg-border" />
//           </div>

//           <SocialAuthButtons
//             onGoogle={loginWithGoogle}
//             onFacebook={loginWithFacebook}
//           />

//           <p className="text-center text-sm mt-6">
//             {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
//             <button
//               onClick={() => setIsSignUp(!isSignUp)}
//               className="text-primary font-medium "
//             ><span className="text-orange-500 cursor-pointer">{isSignUp ? "Sign in" : "Sign up"}</span>
              
//             </button>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }
