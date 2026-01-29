import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function PopularEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:5000/api/events")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch events");
        return res.json();
      })
      .then((data) => {
        // Map backend data to component format
        const formatted = data.map((e) => ({
          id: e.event_id,
          title: e.title,
          image: e.image || "https://via.placeholder.com/300x400",
          date: e.event_start_datetime
            ? new Date(e.event_start_datetime).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "TBA",
          location: `${e.venue}, ${e.city}`,
        }));
        setEvents(formatted);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading)
    return <div className="text-center py-12">Loading events...</div>;
  if (error)
    return <div className="text-center py-12 text-red-500">Error: {error}</div>;

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">
        Popular Events
      </h2>
      {events.length === 0 ? (
        <p className="text-gray-500">No events found.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-4">
          {events.map((event) => (
            <div
              key={event.id}
              className="group cursor-pointer"
              onClick={() => navigate(`/events/${event.id}`)}
            >
              <div className="relative aspect-[3/4] rounded-xl sm:rounded-2xl overflow-hidden mb-2 sm:mb-3">
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </div>
              <h3 className="font-semibold text-xs sm:text-sm text-gray-900 mb-1 line-clamp-2">
                {event.title}
              </h3>
              <p className="text-xs text-gray-600">{event.date}</p>
              <p className="text-xs text-gray-500">{event.location}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
