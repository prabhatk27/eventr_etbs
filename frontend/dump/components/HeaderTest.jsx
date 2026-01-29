import React, { useEffect, useState } from "react"; // removed stray 'use'
import { Link } from "react-router-dom";
import { Search, CircleX } from "lucide-react";
import { SignedIn, SignedOut, UserButton, SignInButton } from "@clerk/clerk-react";

function Navbar() {
  const [events, setEvents] = useState([]);
  const [input, setInput] = useState("");
  const [showResults, setShowResults] = useState(false);

  const loadData = async () => {
    if (!input) {
      setEvents([]);
      return;
    }

    try {
      const response = await fetch(
        "https://dummyjson.com/products/search?q=" + encodeURIComponent(input)
      );
      const data = await response.json();
      setEvents(data?.products || []);
    } catch (err) {
      console.error("search error", err);
      setEvents([]);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadData, 300);
    return () => clearTimeout(timer);
  }, [input]);

  const handleSelectInput = (title) => {
    setInput(title);
    setShowResults(false);
  };

  const handleClearInput = () => {
    setInput(""); // use empty string, not " "
    setShowResults(false);
  };

  return (
    <>
      <div className="text-black bg-white shadow-2xl sticky top-0 z-40 flex gap-5 items-center px-6 py-3">
        {/* Logo */}
        <div className="flex items-center">
          <Link to="/">
            <img src="logo.jpg" alt="logo" className="h-10 w-auto" />
          </Link>
        </div>

        {/* Search Box + Results Dropdown */}
        <div className="relative w-96">
          <div className="flex items-center gap-2 bg-slate-200 p-2 rounded-md">
            <Search className="text-slate-500" />
            <input
              type="text"
              className="bg-transparent w-full outline-none"
              placeholder="Search for the Events..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onBlur={() => setShowResults(false)}
              onFocus={() => setShowResults(true)}
            />
            <CircleX
              className="text-slate-500 cursor-pointer"
              onClick={handleClearInput}
            />
          </div>

          {showResults && events.length > 0 && (
            <div className="absolute left-0 right-0 bg-white border rounded-md shadow-lg mt-2 max-h-60 overflow-auto z-50">
              {events.map((e) => (
                <div
                  key={e.id}
                  className="px-2 py-2 hover:bg-blue-100 cursor-pointer"
                  onMouseDown={() => handleSelectInput(e.title)} // onMouseDown prevents blur-before-click
                >
                  {e.title}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right-side nav: shows Sign In/Up when signed out, UserButton when signed in */}
        <div className="flex items-center gap-3">
          <SignedOut>
            <Link
              to="/sign-in"
              className="px-3 py-1 rounded-md hover:bg-slate-100"
            >
              Sign In
            </Link>

            <Link
              to="/sign-up"
              className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Sign Up
            </Link>
          </SignedOut>

          <SignedIn>
            <Link
              to="/dashboard"
              className="px-3 py-1 rounded-md hover:bg-slate-100"
            >
              Dashboard
            </Link>

            {/* Clerk's UserButton includes avatar + sign out options */}
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
        </div>
      </div>
    </>
  );
}

export default Navbar;




