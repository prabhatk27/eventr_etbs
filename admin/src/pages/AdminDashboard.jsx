import { useState } from "react";
import {
  Home,
  BarChart3,
  Users,
  UserCircle,
  Folder,
  Bell,
  Settings,
  Search,
  ChevronDown,
  ChevronUp,
  Menu,
  X,
} from "lucide-react";
import eventrLogo from "/eventr.png";
import EventsManager from "./events/EventsManager";
import EventCalendar from "./calendar/EventCalendar"; // Import Calendar
import UsersPage from "./admin/Users";
import Bookings from "./admin/Bookings";

const AdminDashboard = () => {
  const [activeItem, setActiveItem] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);

  const mainNavItems = [
    { name: "Dashboard", icon: Home },
    { name: "Events", icon: BarChart3 },
    { name: "Event Calendar", icon: UserCircle }, // Fixed Typo
    { name: "Users", icon: Users, hasSubmenu: true },
    { name: "Orders", icon: Bell },
    { name: "Analytics", icon: BarChart3, hasSubmenu: true },
  ];

  // ... (rest of simple components NavItem, SidebarContent unchanged essentially, just render logic changes)

  // Skipping NavItem and SidebarContent implementation in replacement for brevity if not changing logic within functions
  // BUT wait, replacements must match lines. I should probably target the specific areas.
  // Let's split this into smaller chunks or ensure I replace the render block correctly.
  // The file is small enough to be careful.

  const NavItem = ({ item, isActive }) => {
    const Icon = item.icon;
    return (
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          setActiveItem(item.name);
          setSidebarOpen(false);
        }}
        className={`flex items-center px-4 py-2.5 text-sm font-medium transition-all duration-200 rounded-lg group ${
          isActive
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground hover:text-orange-50 hover:bg-orange-400"
        }`}
      >
        <Icon className="shrink-0 w-5 h-5 mr-4" />
        {item.name}
        {item.hasSubmenu && (
          <ChevronDown className="w-4 h-4 ml-auto opacity-60 group-hover:opacity-100" />
        )}
      </a>
    );
  };

  const SidebarContent = () => (
    <>
      <div className="px-4 mt-8 bg-white">
        <label htmlFor="search" className="sr-only">
          Search
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="w-5 h-5 text-sidebar-muted" />
          </div>
          <input
            type="search"
            id="search"
            className="block w-full py-2 pl-10 pr-3 text-sm border border-sidebar-border rounded-lg bg-sidebar-background text-sidebar-foreground placeholder:text-sidebar-muted focus:ring-2 focus:ring-sidebar-accent focus:border-transparent outline-none transition-all"
            placeholder="Search here"
          />
        </div>
      </div>

      <div className="flex flex-col flex-1 px-3 mt-6 ">
        <div className="space-y-4 ">
          <nav className="flex-1 space-y-2 ">
            {mainNavItems.map((item) => (
              <NavItem
                key={item.name}
                item={item}
                isActive={activeItem === item.name}
              />
            ))}
          </nav>

          <hr className="border-gray-300" />

          <nav className="flex-1 space-y-2">
            <NavItem
              item={{ name: "Settings", icon: Settings }}
              isActive={activeItem === "Settings"}
            />
          </nav>
        </div>

        <div className="pb-4 mt-auto pt-6">
          <button
            type="button"
            className="flex items-center justify-between w-full px-4 py-3 text-sm font-medium text-sidebar-foreground transition-all duration-200 rounded-lg hover:bg-muted"
          >
            <div className="flex items-center">
              <div className="shrink-0 w-8 h-8 rounded-full bg-orange-200 flex items-center justify-center mr-3">
                <span className=" text-xs font-medium">A</span>
              </div>
              <span>Admin</span>
            </div>
            <ChevronUp className="w-4 h-4 text-sidebar-muted" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-gray-100">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div
        className={`bg-white fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out md:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full pt-5 overflow-y-auto bg-sidebar-background border-r border-sidebar-border">
          <div className="flex items-center justify-between px-4 mb-2">
            <img src={eventrLogo} alt="Eventr" className="h-8 w-auto" />
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-2 rounded-lg text-sidebar-foreground hover:bg-orange-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <SidebarContent />
        </div>
      </div>

      <div className="hidden md:flex md:w-64 md:flex-col">
        <div className="flex flex-col flex-grow pt-5 overflow-y-auto bg-white ">
          <div className="flex items-center px-4 mb-4">
            <img src={eventrLogo} alt="Eventr" className="h-8 w-auto" />
          </div>
          <SidebarContent />
        </div>
      </div>

      <div className="flex flex-col flex-1 bg-gray-100">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 px-4 py-3 bg-white shadow-md">
          <div className="flex items-center gap-4 md:hidden">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg text-foreground hover:bg-muted"
            >
              <Menu className="w-6 h-6" />
            </button>
            <img src={eventrLogo} alt="Eventr" className="h-6 w-auto" />
          </div>

          {/* Desktop Header Content (Right Side) */}
          <div className="hidden md:flex items-center gap-4 ml-auto">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">Admin User</p>
              <p className="text-xs text-gray-500">admin@eventr.com</p>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem("token");
                localStorage.removeItem("role");
                localStorage.removeItem("isAdmin");
                localStorage.removeItem("isGuard");
                window.location.href = "/admin-login";
              }}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors"
            >
              <span className="hidden sm:inline">Sign Out</span>
              <ChevronUp className="w-4 h-4 rotate-90" />{" "}
              {/* Or a LogOut icon if available */}
            </button>
          </div>
        </header>

        <main>
          <div className="py-6 ">
            <div className="px-4 mx-auto max-w-7xl sm:px-6 md:px-8 ">
              {activeItem === "Events" ? (
                <EventsManager
                  initialDate={selectedDate}
                  onClearDate={() => setSelectedDate(null)}
                />
              ) : activeItem === "Event Calendar" ? (
                <EventCalendar
                  onDateSelect={(date) => {
                    setSelectedDate(date);
                    setActiveItem("Events");
                  }}
                />
              ) : activeItem === "Users" ? (
                <UsersPage />
              ) : activeItem === "Orders" ? (
                <Bookings />
              ) : activeItem === "Dashboard" ? (
                <>
                  <h1 className="text-2xl font-semibold text-foreground mb-6">
                    Dashboard
                  </h1>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                    {[
                      {
                        label: "Total Revenue",
                        value: "45,231",
                        change: "+20.1%",
                      },
                      {
                        label: "Active Users",
                        value: "2,350",
                        change: "+15.2%",
                      },
                      { label: "Total Events", value: "57", change: "" },
                      { label: "Messages", value: "38", change: "" },
                    ].map((stat, index) => (
                      <div
                        key={index}
                        className="bg-white rounded-xl p-4 sm:p-6 shadow-lg"
                      >
                        <p className="text-sm font-medium text-muted-foreground">
                          {stat.label}
                        </p>
                        <div className="flex items-baseline mt-2">
                          <p className="text-xl sm:text-2xl font-semibold text-card-foreground">
                            {stat.value}
                          </p>
                          <span
                            className={`ml-2 text-sm font-medium ${
                              stat.change.startsWith("+")
                                ? "text-green-600"
                                : "text-red-500"
                            }`}
                          >
                            {stat.change}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white rounded-xl shadow-lg">
                    <div className="px-4 sm:px-6 py-4 border-b border-gray-300">
                      <h2 className="text-lg font-semibold text-card-foreground">
                        Recent Activity
                      </h2>
                    </div>
                    <div className="p-4 sm:p-6">
                      <div className="space-y-4">
                        {[
                          {
                            user: "Raju Singh",
                            action: "booked an event",
                            time: "2 min ago",
                          },
                          {
                            user: "Tulsi Kumar",
                            action: "has payment done sucessfully",
                            time: "1 hour ago",
                          },
                        ].map((activity, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-3 sm:gap-4 py-3 border-b border-gray-300 last:border-0"
                          >
                            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <span className="text-primary text-xs sm:text-sm font-medium">
                                {activity.user
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-card-foreground truncate">
                                <span className="font-medium">
                                  {activity.user}
                                </span>{" "}
                                {activity.action}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {activity.time}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-[60vh] text-gray-500">
                  <p>Content for {activeItem} coming soon...</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
