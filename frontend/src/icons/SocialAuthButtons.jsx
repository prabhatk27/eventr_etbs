import { FacebookIcon, GoogleIcon } from "./AuthIcons";


export default function SocialAuthButtons({
  onGoogle,
  onFacebook,
}) {
  return (
    <div className="space-y-3">
      <button
        onClick={onGoogle}
        className="w-3/4 mx-auto flex items-center justify-center gap-3 border rounded-4xl cursor-pointer py-3.5 border-gray-200 shadow-xl hover:border-orange-400"
      >
      
        <GoogleIcon />
        Continue with Google
      </button>

      <button
        onClick={onFacebook}
        className="w-3/4 mx-auto flex items-center justify-center gap-3 border rounded-4xl cursor-pointer py-3.5 border-gray-200 shadow-xl hover:border-orange-400"
      >
        <FacebookIcon />
        Continue with Facebook
      </button>
    </div>
  );
}
