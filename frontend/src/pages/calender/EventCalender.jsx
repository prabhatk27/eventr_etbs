import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import EventModal from "./EventModal";

export default function EventCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Fetch events
  useEffect(() => {
    fetch("http://localhost:5000/api/events")
      .then((res) => res.json())
      .then((data) => {
        setEvents(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch events", err);
        setLoading(false);
      });
  }, []);

  // Calendar Logic
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 (Sun) - 6 (Sat)

    const days = [];
    // Padding for previous month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }
    // Actual days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const days = getDaysInMonth(currentDate);

  const prevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1),
    );
  };
  const nextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
    );
  };

  const isToday = (date) => {
    if (!date) return false;
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const getEventsForDay = (date) => {
    if (!date) return [];
    return events.filter((e) => {
      if (!e.event_start_datetime) return false;
      const eDate = new Date(e.event_start_datetime);
      return (
        eDate.getDate() === date.getDate() &&
        eDate.getMonth() === date.getMonth() &&
        eDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const handleEventClick = (event) => {
    setSelectedEvent({
      title: event.title,
      date: new Date(event.event_start_datetime),
      description: event.description,
      location: event.venue,
      category: event.EventCategory?.name || "Event",
    });
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin mr-2" />
        Loading Calendar...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
        {/* Header */}
        <div className="p-6 bg-orange-50 flex items-center justify-between border-b border-orange-100">
          <h2 className="text-2xl font-bold text-gray-800">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <div className="flex gap-2">
            <button
              onClick={prevMonth}
              className="p-2 hover:bg-orange-100 rounded-lg transition-colors text-orange-600"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={nextMonth}
              className="p-2 hover:bg-orange-100 rounded-lg transition-colors text-orange-600"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-gray-100">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="py-3 text-center text-sm font-semibold text-gray-500 uppercase tracking-wider"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 bg-gray-50/30">
          {days.map((date, idx) => {
            if (!date)
              return (
                <div
                  key={`empty-${idx}`}
                  className="h-32 border-b border-r border-gray-100 bg-white"
                />
              );

            const dayEvents = getEventsForDay(date);
            const isTodayDate = isToday(date);

            return (
              <div
                key={date.toISOString()}
                className={`min-h-[8rem] p-2 border-b border-r border-gray-100 bg-white relative transition-colors hover:bg-orange-50/30 ${isTodayDate ? "bg-orange-50" : ""}`}
              >
                <span
                  className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full mb-1 ${
                    isTodayDate ? "bg-orange-500 text-white" : "text-gray-700"
                  }`}
                >
                  {date.getDate()}
                </span>

                <div className="space-y-1">
                  {dayEvents.map((event) => (
                    <button
                      key={event.id || event.event_id}
                      onClick={() => handleEventClick(event)}
                      className="w-full text-left text-xs p-1.5 bg-orange-100 text-orange-800 rounded hover:bg-orange-200 transition-colors truncate font-medium"
                      title={event.title}
                    >
                      {event.title}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
}
