// import React from 'react'

// const footerLinks = [
//   { label: "Home", href: "/" },
//   { label: "Events", href: "/events", external: false },
//   { label: "Event Calender", href: "/events-calender", external: false },
//   { label: "My Wishlist", href: "/my-wishlist", external: false },
//   { label: "My Bookings", href: "/my-bookings", external: false },
//   // Example external link:
//   // { label: "Docs", href: "https://example.com/docs", external: true },
// ];


// function Navbar() {
//   return (
//     <footer className="w-full px-4  bg-transparent">
//       <div className="max-w-7xl mx-auto px-4 py-4">
//         <div className="flex flex-col items-center space-y-6">
//           {/* Navigation Links */}
//           <nav
//             className="flex flex-wrap justify-center gap-24"
//             // className="flex justify-between w-full"

//             aria-label="Footer navigation"
//           >
//             {footerLinks.map(({ label, href, external }) => (
//               <a
//                 key={label}
//                 href={href}
//                 {...(external
//                   ? { target: "_blank", rel: "noopener noreferrer" }
//                   : {})}
//                 className="text-sm text-neutral-600 hover:text-neutral-800 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-300 rounded"
//               >
//                 {label}
//               </a>
//             ))}
//           </nav>
//         </div>
//       </div>
//     </footer>
//   );
// }

// export default Navbar

