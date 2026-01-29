"use client";

import { useEffect, useState } from "react";
import { Search, X, MapPin, Menu, Eclipse as XClose } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { isAuthenticated, logout } from "../lib/auth"; // 🔐 auth helpers

function Header() {
  const [events, setEvents] = useState([]);
  const [input, setInput] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(
    localStorage.getItem("user_location") || "Pune",
  );
  const [isLocating, setIsLocating] = useState(false);
  const [showLocationMenu, setShowLocationMenu] = useState(false);

  const handleLocationClick = () => {
    setShowLocationMenu(false);
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
          );
          const data = await res.json();
          const city = data.city || data.locality || "Pune";
          setLocation(city);
          localStorage.setItem("user_location", city);
        } catch (error) {
          console.error("Error fetching location:", error);
          alert("Could not detect location");
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        console.error("Error getting location:", error);
        alert("Please enable location access");
        setIsLocating(false);
      },
    );
  };

  const handleCitySelect = (city) => {
    setLocation(city);
    localStorage.setItem("user_location", city);
    setShowLocationMenu(false);
  };

  const popularCities = [
    "Mumbai",
    "Delhi",
    "Bangalore",
    "Hyderabad",
    "Pune",
    "Chennai",
    "Kolkata",
  ];

  const navigate = useNavigate();
  const loggedIn = isAuthenticated(); // ✅ auth state

  const loadData = async () => {
    if (!input.trim()) {
      setEvents([]);
      return;
    }
    setLoading(true);
    try {
      const corsProxyUrl = `https://dummyjson.com/products/search?q=${encodeURIComponent(
        input,
      )}`;
      const response = await fetch(corsProxyUrl);
      const data = await response.json();
      setEvents(data?.products || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      setEvents([]);
    } finally {
      setLoading(false);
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
    setInput("");
  };

  const handleLogout = () => {
    logout();
    navigate("/sign-in");
  };

  return (
    <header className="relative w-full bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-[65px] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto flex flex-row items-center justify-between py-4 md:py-5 gap-3 md:gap-6">
          {/* Logo */}
          <div className="flex items-center flex-shrink-0">
            <img src="/eventr.png" alt="Eventr" className="w-20" />
          </div>

          {/* Desktop Search */}
          <div className="hidden md:block relative flex-1 max-w-md">
            <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full border border-gray-200">
              <Search className="text-gray-500 w-5 h-5" />
              <input
                type="text"
                className="bg-transparent w-full outline-none font-medium text-sm text-gray-900 placeholder-gray-500"
                placeholder="Search"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onFocus={() => setShowResults(true)}
                onBlur={() => setTimeout(() => setShowResults(false), 200)}
              />
              {input && (
                <X
                  className="text-gray-500 cursor-pointer w-5 h-5"
                  onClick={handleClearInput}
                />
              )}
            </div>

            {showResults && events.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto z-50">
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b"
                    onMouseDown={() => handleSelectInput(event.title)}
                  >
                    <p className="text-sm font-medium">{event.title}</p>
                    {event.description && (
                      <p className="text-xs text-gray-500 line-clamp-1">
                        {event.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {loading && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border rounded-lg p-4 text-center text-sm">
                Loading...
              </div>
            )}
          </div>

          {/* Right Actions */}
          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-4 relative">
            <button
              onClick={() => setShowLocationMenu(!showLocationMenu)}
              className="hidden sm:flex items-center gap-2 px-4 py-2 border rounded-full text-sm hover:bg-gray-50 transition-colors"
            >
              <MapPin className="w-4 h-4" />
              {isLocating ? "Detecting..." : location}
            </button>

            {/* Location Dropdown */}
            {showLocationMenu && (
              <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-50 py-2">
                <button
                  onClick={handleLocationClick}
                  className="w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-gray-50 font-medium border-b"
                >
                  Detect Current Location
                </button>
                <div className="max-h-60 overflow-y-auto">
                  {popularCities.map((city) => (
                    <button
                      key={city}
                      onClick={() => handleCitySelect(city)}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${location === city ? "bg-gray-50 font-bold" : "text-gray-700"}`}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 🔐 AUTH BUTTON */}
            {!loggedIn ? (
              <Link to="/sign-in">
                <div className="cursor-pointer">
                  <span className="text-sm font-semibold hover:text-indigo-600">
                    Sign In
                  </span>
                </div>
              </Link>
            ) : (
              <div onClick={handleLogout} className="cursor-pointer">
                <span className="text-sm font-semibold hover:text-red-500">
                  Logout
                </span>
              </div>
            )}

            {/* Mobile Menu */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-full hover:bg-gray-100"
            >
              {mobileMenuOpen ? (
                <XClose className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Search */}
        {mobileMenuOpen && (
          // <div className="md:hidden border-t border-gray-200 py-4 mt-2">
          <div className="relative pb-4">
            <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full border border-gray-200">
              <Search className="text-gray-500 w-5 h-5" />
              <input
                type="text"
                className="bg-transparent w-full outline-none font-medium text-sm text-gray-900 placeholder-gray-500"
                placeholder="Search"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onFocus={() => setShowResults(true)}
              />
              {input && (
                <X
                  className="text-gray-500 cursor-pointer w-5 h-5"
                  onClick={handleClearInput}
                />
              )}
            </div>

            {/* Mobile Search Results */}
            {showResults && events.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto z-50">
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b"
                    onMouseDown={() => {
                      handleSelectInput(event.title);
                      setMobileMenuOpen(false);
                    }}
                  >
                    <p className="text-sm font-medium">{event.title}</p>
                    {event.description && (
                      <p className="text-xs text-gray-500 line-clamp-1">
                        {event.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {loading && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border rounded-lg p-4 text-center text-sm">
                Loading...
              </div>
            )}
          </div>
          // </div>
        )}
      </div>
    </header>
  );
}

export default Header;

// "use client";

// import { useEffect, useState } from "react";
// import { Search, X, MapPin, Menu, Eclipse as XClose } from "lucide-react";
// import { Link } from "react-router-dom";

// function Header() {
//   const [events, setEvents] = useState([]);
//   const [input, setInput] = useState("");
//   const [showResults, setShowResults] = useState(false);
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const loadData = async () => {
//     if (!input.trim()) {
//       setEvents([]);
//       return;
//     }
//     setLoading(true);
//     console.log("Fetching data for:", input);
//     try {
//       const corsProxyUrl = `https://dummyjson.com/products/search?q=${encodeURIComponent(
//         input
//       )}`;
//       const response = await fetch(corsProxyUrl);
//       const data = await response.json();
//       setEvents(data?.products || []);
//     } catch (error) {
//       console.error("Error fetching data:", error);
//       setEvents([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     const timer = setTimeout(loadData, 300);
//     return () => {
//       clearTimeout(timer);
//     };
//   }, [input]);

//   const handleSelectInput = (title) => {
//     setInput(title);
//     setShowResults(false);
//   };

//   const handleClearInput = () => {
//     setInput("");
//   };

//   return (
//     // <header className="relative w-full border-b border-gray-200">
//     //   <div className="w-full px-4 sm:px-6 md:px-8 lg:px-[65px]">

//     // old border and sizin

//     <header className="relative w-full bg-transparent">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-[65px] border-b border-neutral-200">
//         <div className="max-w-7xl mx-auto flex flex-row items-center justify-between py-4 md:py-5 gap-3 md:gap-6">
//           {/* Logo */}
//           <div className="flex items-center flex-shrink-0">
//             <img src="eventr.png" alt="" className="w-20" />
//             {/* <h1 className="text-xl sm:text-2xl font-bold text-gray-900 whitespace-nowrap">
//               Event<span className="text-blue-600">r</span>
//             </h1> */}
//           </div>

//           {/* Desktop Search */}
//           <div className="hidden md:block relative flex-1 max-w-md">
//             <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full border border-gray-200">
//               <Search className="text-gray-500 w-5 h-5 flex-shrink-0" />
//               <input
//                 type="text"
//                 className="bg-transparent w-full outline-none font-medium text-sm text-gray-900 placeholder-gray-500"
//                 placeholder="Search"
//                 value={input}
//                 onChange={(e) => setInput(e.target.value)}
//                 onFocus={() => setShowResults(true)}
//                 onBlur={() => setTimeout(() => setShowResults(false), 200)}
//               />
//               {input && (
//                 <X
//                   className="text-gray-500 cursor-pointer w-5 h-5 hover:text-gray-700 transition-colors flex-shrink-0"
//                   onClick={() => handleClearInput()}
//                 />
//               )}
//             </div>

//             {/* Search Results Dropdown */}
//             {showResults && events.length > 0 && (
//               <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto z-50">
//                 {events.map((event) => (
//                   <div
//                     key={event.id}
//                     className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
//                     onMouseDown={() => handleSelectInput(event.title)}
//                   >
//                     <p className="text-sm text-gray-900 font-medium">
//                       {event.title}
//                     </p>
//                     {event.description && (
//                       <p className="text-xs text-gray-500 mt-1 line-clamp-1">
//                         {event.description}
//                       </p>
//                     )}
//                   </div>
//                 ))}
//               </div>
//             )}
//             {loading && (
//               <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg p-4 text-center text-sm text-gray-500">
//                 Loading...
//               </div>
//             )}
//           </div>

//           {/* Right Actions */}
//           <div className="flex items-center gap-2 sm:gap-4">
//             <button className="hidden sm:flex items-center gap-2 px-3 sm:px-4 py-2 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors text-gray-900 font-medium text-xs sm:text-sm flex-shrink-0">
//               <MapPin className="w-4 h-4" />
//               <span className="hidden sm:inline">Pune</span>
//             </button>

//             {/* Rounded User Element 👇 */}
//             {/* <div className="w-9 sm:w-10 h-9 sm:h-10 rounded-full bg-gray-300 flex items-center justify-center cursor-pointer hover:bg-gray-400 transition-colors flex-shrink-0">
//               <span className="text-xs sm:text-sm font-semibold text-white">U</span>
//             </div> */}

//             <Link to="/sign-in">
//               <div className="flex items-center justify-center cursor-pointer transition-colors ">
//                 <span className="text-xs sm:text-sm font-semibold text-black hover:text-indigo-600">
//                   Sign In
//                 </span>
//               </div>
//             </Link>

//             <button
//               onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
//               className="md:hidden p-2 hover:bg-gray-100 rounded-full transition-colors"
//             >
//               {mobileMenuOpen ? (
//                 <XClose className="w-5 h-5 text-gray-600" />
//               ) : (
//                 <Menu className="w-5 h-5 text-gray-600" />
//               )}
//             </button>
//           </div>
//         </div>

//         {/* Mobile Menu Search */}
//         {mobileMenuOpen && (
//           <div className="md:hidden border-t border-gray-200 py-4 px-0">
//             <div className="relative">
//               <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full border border-gray-200">
//                 <Search className="text-gray-500 w-5 h-5" />
//                 <input
//                   type="text"
//                   className="bg-transparent w-full outline-none font-medium text-sm text-gray-900 placeholder-gray-500"
//                   placeholder="Search"
//                   value={input}
//                   onChange={(e) => setInput(e.target.value)}
//                   onFocus={() => setShowResults(true)}
//                 />
//                 {input && (
//                   <X
//                     className="text-gray-500 cursor-pointer w-5 h-5 hover:text-gray-700 transition-colors"
//                     onClick={() => handleClearInput()}
//                   />
//                 )}
//               </div>

//               {/* Mobile Search Results */}
//               {showResults && events.length > 0 && (
//                 <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto z-50">
//                   {events.map((event) => (
//                     <div
//                       key={event.id}
//                       className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
//                       onMouseDown={() => {
//                         handleSelectInput(event.title);
//                         setMobileMenuOpen(false);
//                       }}
//                     >
//                       <p className="text-sm text-gray-900 font-medium">
//                         {event.title}
//                       </p>
//                       {event.description && (
//                         <p className="text-xs text-gray-500 mt-1 line-clamp-1">
//                           {event.description}
//                         </p>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//               )}
//               {loading && (
//                 <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg p-4 text-center text-sm text-gray-500">
//                   Loading...
//                 </div>
//               )}
//             </div>
//           </div>
//         )}
//       </div>
//     </header>
//   );
// }

// export default Header;

// Old Code

// import React, { use, useEffect, useState } from "react";
// import { Search, CircleX, MapPin } from "lucide-react";

// function Navbar() {
//   const [events, setEvents] = useState([]);
//   const [input, setInput] = useState("");
//   const [showResults, setShowResults] = useState(false);

//   const loadData = async () => {
//     console.log("API Call", input);

//     const response = await fetch(
//       "https://dummyjson.com/products/search?q=" + input
//     );
//     const data = await response.json();
//     // console.log(data?.products);
//     setEvents(data?.products);
//   };

//   useEffect(() => {
//     // loadData()

//     const timer = setTimeout(loadData, 300);
//     return () => {
//       clearTimeout(timer);
//     };
//   }, [input]);

//   const handleSelectInput = (title) => {
//     setInput(title);
//     setShowResults(false);
//   };

//   const handleClearInput = (title) => {
//     setInput("");
//   };

//   return (
//     <>
//     <header className="relative w-full">
//       <div className="w-full px-4 sm:px-6 md:px-8 lg:px-[65px]">
//       <div className="max-w-6xl mx-auto flex flex-row items-center justify-between py-4 md:py-6 lg:py-8 gap-3 md:gap-6">
//         {/* Logo */}
//         <div className="px-6">
//           <img src="logo.png" alt="" className="w-20" />
//         </div>

//         {/* Search Box + Results Dropdown */}
//         <div className="relative max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg w-x">
//           {/* Search Input */}
//           <div className="flex items-center gap-2 bg-gray-200 p-2 px-4 rounded-4xl">
//             <Search className="text-slate-500 w-5 h-5" />
//             <input
//               type="text"
//               className="bg-transparent w-full outline-none font-medium text-xs pl-1"
//               placeholder="Search"
//               value={input}
//               onChange={(e) => setInput(e.target.value)}
//               onBlur={() => setShowResults(false)}
//               onFocus={() => setShowResults(true)}
//             />
//             <CircleX
//               className="text-slate-500 cursor-pointer w-5 h-5"
//               onClick={() => handleClearInput()}
//             />
//           </div>

//           {/* Search Results Box */}
//           {showResults && events.length > 0 && (
//             <div className="absolute left-0 right-0 bg-white border rounded-md shadow-lg mt-2 max-h-60 overflow-hidden z-50">
//               {events.map((e) => (
//                 <div
//                   key={e.id}
//                   className="px-2 py-2 hover:bg-blue-100 cursor-pointer"
//                   onMouseDown={() => handleSelectInput(e.title)}
//                 >
//                   {e.title}
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         <div className="flex items-center gap-8">
//           <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors">
//             <MapPin className="w-4 h-4" />
//             <span className="text-sm font-medium">Pune</span>
//           </button>

//           <div className="flex items-center justify-center overflow-hidden">
//             Sign In
//           </div>
//         </div>
//         </div>
//         </div>
//         </header>
//     </>
//   );
// }

// export default Navbar;
