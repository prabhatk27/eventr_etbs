function Navbar() {
  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Events", href: "/events" },
    { label: "Event Calendar", href: "/event-calendar" },
    // { label: "My Wishlist", href: "/my-wishlist" },
    { label: "My Bookings", href: "/my-bookings" },
    { label: "My Profile", href: "/profile" },
  ];

  return (
    <nav className="w-full px-4 bg-transparent">
      <div className="max-w-7xl mx-auto px-2 py-4">
        <div className="flex flex-col items-center">
          <div
            className="flex flex-wrap justify-center gap-4 sm:gap-10 md:gap-16 lg:gap-24"
            aria-label="Primary navigation"
          >
            {navLinks.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                className="text-xs sm:text-sm text-neutral-600 hover:text-neutral-900 transition-colors duration-200 focus:outline-none"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
