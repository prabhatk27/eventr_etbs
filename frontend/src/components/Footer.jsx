import React from "react";

const footerLinks = [
  { label: "Home", href: "/" },
  { label: "Terms & Conditions", href: "/terms", external: false },
  { label: "Privacy Policy", href: "/privacy", external: false },
  { label: "Contact Us", href: "/contact", external: false },
  // Example external link:
  // { label: "Docs", href: "https://example.com/docs", external: true },
];

export default function Footer() {
  return (
    <footer className="w-full px-4 mt-10 bg-transparent">
      <div className="max-w-7xl mx-auto px-2 py-8">
        <div className="flex flex-col items-center space-y-6">
          {/* Navigation Links */}
          <nav
            className="flex flex-wrap justify-center gap-6"
            aria-label="Footer navigation"
          >
            {footerLinks.map(({ label, href, external }) => (
              <a
                key={label}
                href={href}
                {...(external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="text-xs text-neutral-600 hover:text-neutral-800 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-300 rounded"
              >
                {label}
              </a>
            ))}
          </nav>

          {/* Optional small separator on large screens */}
          <div className="w-full hidden sm:block">
            <hr className="border-neutral-200" />
          </div>

          {/* Copyright */}
          <div className="w-full">
            <p className="text-xs text-neutral-500 text-center">
              © {new Date().getFullYear()} EVENTR. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
