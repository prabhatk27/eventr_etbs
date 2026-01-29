import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  MapPin,
  Loader2,
} from "lucide-react";

export default function EventCalendar({ onDateSelect }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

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
      // Use event_start_datetime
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

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin mr-2" />
        Loading Calendar...
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 bg-gray-50/50 min-h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Event Calendar</h1>
          <p className="text-gray-500 text-sm mt-1">
            Manage your upcoming events schedule
          </p>
        </div>
        <div className="flex items-center gap-4 bg-white p-1 rounded-xl border border-gray-200 shadow-sm">
          <button
            onClick={prevMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <span className="text-gray-900 font-semibold min-w-[140px] text-center">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Week Header */}
      <div className="grid grid-cols-7 gap-4 mb-4">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div
            key={day}
            className="text-center text-sm font-medium text-gray-400 uppercase tracking-wider py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-4">
        {days.map((date, idx) => {
          if (!date)
            return (
              <div
                key={`empty-${idx}`}
                className="bg-transparent h-32 md:h-40"
              />
            );

          const dayEvents = getEventsForDay(date);
          const isTodayDate = isToday(date);

          return (
            <div
              key={date.toISOString()}
              onClick={() =>
                onDateSelect && onDateSelect(date.toISOString().split("T")[0])
              }
              className={`bg-white rounded-xl border ${isTodayDate ? "border-orange-500 ring-4 ring-orange-500/10" : "border-gray-100"} p-3 h-32 md:h-40 overflow-y-auto shadow-sm hover:shadow-md transition-shadow relative group cursor-pointer`}
            >
              <span
                className={`text-sm font-medium ${isTodayDate ? "text-orange-600" : "text-gray-500"} block mb-2`}
              >
                {date.getDate()}
              </span>

              <div className="space-y-1.5">
                {dayEvents.map((event) => (
                  <div
                    key={event.id || event.event_id}
                    className="text-xs p-1.5 bg-orange-50 border border-orange-100 text-orange-700 rounded-lg truncate cursor-pointer hover:bg-orange-100 transition-colors"
                    title={event.title}
                  >
                    {event.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
