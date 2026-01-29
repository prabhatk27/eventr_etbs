import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader, Calendar, MapPin, Search, Filter } from "lucide-react";

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: "",
    city: "",
    category: "",
    sortBy: "dateAsc",
  });
  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);

  useEffect(() => {
    // Fetch Categories for Filter
    fetch("http://localhost:5000/api/events/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch(console.error);

    // Fetch All events initially to populate cities (naive approach for unique cities)
    // Ideally backend provides unique cities endpoint or we just use pre-defined list.
  }, []);

  const fetchEvents = () => {
    setLoading(true);
    const queryParams = new URLSearchParams(filters);
    // Clean up empty filters
    Array.from(queryParams.keys()).forEach((key) => {
      if (!queryParams.get(key)) queryParams.delete(key);
    });

    fetch(`http://localhost:5000/api/events?${queryParams.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setEvents(data);
        setLoading(false);
        // Extract unique cities from data if filters.city is empty to populate dropdown
        if (!filters.city) {
          const uniqueCities = [...new Set(data.map((e) => e.city))];
          setCities(uniqueCities);
        }
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchEvents();
    }, 500); // Debounce search
    return () => clearTimeout(debounce);
  }, [filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">All Events</h1>

      {/* Filters Section */}
      <div className="mb-8 grid gap-4 rounded-xl bg-white p-4 shadow-sm md:grid-cols-4">
        {/* Search */}
        <div className="relative col-span-1 md:col-span-1">
          <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          <input
            type="text"
            name="search"
            placeholder="Search events..."
            className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 focus:border-blue-500 focus:outline-none"
            value={filters.search}
            onChange={handleFilterChange}
          />
        </div>

        {/* City Filter */}
        <select
          name="city"
          className="rounded-lg border border-gray-300 p-2 focus:border-blue-500 focus:outline-none"
          value={filters.city}
          onChange={handleFilterChange}
        >
          <option value="">All Cities</option>
          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>

        {/* Category Filter */}
        <select
          name="category"
          className="rounded-lg border border-gray-300 p-2 focus:border-blue-500 focus:outline-none"
          value={filters.category}
          onChange={handleFilterChange}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.event_category_id} value={cat.event_category_id}>
              {cat.event_category_name}
            </option>
          ))}
        </select>

        {/* Sort By */}
        <select
          name="sortBy"
          className="rounded-lg border border-gray-300 p-2 focus:border-blue-500 focus:outline-none"
          value={filters.sortBy}
          onChange={handleFilterChange}
        >
          <option value="dateAsc">Date: Earliest First</option>
          <option value="dateDesc">Date: Latest First</option>
          <option value="titleAsc">Title: A-Z</option>
        </select>
      </div>

      {loading ? (
        <div className="flex h-[40vh] items-center justify-center">
          <Loader className="h-8 w-8 animate-spin text-gray-500" />
        </div>
      ) : events.length === 0 ? (
        <div className="text-center text-gray-500 py-12">
          <p className="text-xl">No events found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {events.map((event) => (
            <Link
              to={`/events/${event.event_id}`}
              key={event.event_id}
              className="group overflow-hidden rounded-xl bg-white shadow-sm transition-all hover:shadow-md"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-gray-200">
                <img
                  src={event.image || "https://via.placeholder.com/400x200"}
                  alt={event.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <h3 className="mb-2 text-lg font-semibold text-gray-900 group-hover:text-blue-600">
                  {event.title}
                </h3>
                <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="h-4 w-4" />
                  {new Date(event.event_start_datetime).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <MapPin className="h-4 w-4" />
                  {event.venue}, {event.city}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default EventsPage;
