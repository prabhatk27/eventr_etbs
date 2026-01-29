// import { HandleOAuthCallback } from "@clerk/clerk-react";

// export default function SsoCallback() {
//   return <HandleOAuthCallback />;
// }


// import { AuthenticateWithRedirectCallback } from "@clerk/clerk-react";

// export default function SsoCallback() {
//   return <AuthenticateWithRedirectCallback />;
// }


// import {
//   AuthenticateWithRedirectCallback,
//   useUser,
// } from "@clerk/clerk-react";
// import { useEffect } from "react";
// import { useNavigate } from "react-router-dom";

// export default function SsoCallback() {
//   const { user, isLoaded } = useUser();
//   const navigate = useNavigate();

//   useEffect(() => {
//     if (!isLoaded || !user) return;

//     const syncUser = async () => {
//       const res = await fetch("http://localhost:5000/api/auth/sso", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           clerkId: user.id,
//           email: user.primaryEmailAddress?.emailAddress,
//         }),
//       });

//       const data = await res.json();

//       if (data.needsProfile) {
//         navigate("/complete-profile");
//       } else {
//         navigate("/");
//       }
//     };

//     syncUser();
//   }, [isLoaded, user, navigate]);

//   return <AuthenticateWithRedirectCallback />;
// }




import {
  AuthenticateWithRedirectCallback,
  useUser,
} from "@clerk/clerk-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function SsoCallback() {
  const { user, isLoaded } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoaded || !user) return;

    const syncUser = async () => {
      const res = await fetch("http://localhost:5000/api/auth/sso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clerkId: user.id,
          email: user.primaryEmailAddress?.emailAddress,
        }),
      });

      const data = await res.json();

      if (data.needsProfile) {
        navigate("/complete-profile");
      } else {
        navigate("/");
      }
    };

    syncUser();
  }, [isLoaded, user, navigate]);

  return <AuthenticateWithRedirectCallback />;
}
