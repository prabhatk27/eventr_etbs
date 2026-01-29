import { useState, useRef, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Search,
  Calendar,
  MapPin,
  ArrowLeft,
  Upload,
} from "lucide-react";

// Initial Mock Data
const INITIAL_EVENTS = [
  {
    id: 1,
    title: "Stranger Things Experience",
    description: "Immersive fan experience with sets and actors from the show.",
    date: "2025-11-28",
    location: "Phoenix Marketcity, Pune",
    category: "Entertainment",
    image:
      "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=300",
    cast: [
      { name: "Millie Bobby Brown", image: "https://via.placeholder.com/150" },
      { name: "Finn Wolfhard", image: "https://via.placeholder.com/150" },
    ],
    gallery: [
      "https://via.placeholder.com/300x200",
      "https://via.placeholder.com/300x200",
    ],
  },
  {
    id: 2,
    title: "Sunburn Festival 2025",
    description: "Asia's biggest electronic music festival.",
    date: "2025-12-30",
    location: "Oxford Golf Resort, Pune",
    category: "Music",
    image:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=300",
    cast: [],
    gallery: [],
  },
];

export default function EventsManager({ initialDate, onClearDate }) {
  // --- State Management ---

  // View State: 'list' | 'form'
  const [view, setView] = useState("list");

  // Events State (with LocalStorage persistence)
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]); // Dynamic Categories State

  // Auto-open form if date provided
  useEffect(() => {
    if (initialDate) {
      setFormData((prev) => ({ ...prev, date: initialDate }));
      setView("form");
      // Optional: Clear parent date so we don't get stuck in form loop if we go back
      if (onClearDate) {
        // We delay clearing slightly or depend on user navigation
        // Actually, better to just consume it.
        // We will clear it when user submits or cancels if needed?
        // For now, React key prop in parent helps reset component state, so this effect runs once on mount.
      }
    }
  }, [initialDate]);

  // Fetch Events on Mount
  useEffect(() => {
    // 1. Fetch Categories
    fetch("http://localhost:5000/api/events/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.error("Failed to fetch categories", err));

    // 2. Fetch Events
    fetch("http://localhost:5000/api/events")
      .then((res) => res.json())
      .then((data) => {
        // Map backend fields to frontend expected fields
        const mappedEvents = data.map((e) => ({
          ...e,
          id: e.event_id,
          // Use start datetime for display date if needed, or keep full ISO
          date: e.event_start_datetime
            ? new Date(e.event_start_datetime).toISOString().split("T")[0]
            : "",
          event_start_datetime: e.event_start_datetime,
          event_end_datetime: e.event_end_datetime,
          organized_by: e.organized_by,
          language: e.language,
          total_duration_minutes: e.total_duration_minutes,
          location: `${e.venue}, ${e.city}`, // Map venue/city to location
          category: e.EventCategory
            ? e.EventCategory.event_category_name
            : e.category || "Entertainment",
          price: "Dynamic", // No price on event
        }));
        setEvents(mappedEvents);
      })
      .catch((err) => console.error("Failed to fetch events", err));
  }, []);

  const [isEditing, setIsEditing] = useState(false);
  const [currentEventId, setCurrentEventId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Refs for file inputs
  const posterInputRef = useRef(null);
  const castImageInputRef = useRef(null);
  const galleryImageInputRef = useRef(null);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    organized_by: "",
    language: "English",
    total_duration_minutes: 120,
    event_start_datetime: "",
    event_end_datetime: "",
    location: "",
    category: "Entertainment",
    image: "",
    cast: [],
    gallery: [],
    // Seat Config
    total_rows: 20,
    seats_per_row: 10,
    vip_rows: 2,
    balcony_rows: 0,
    pricing: {
      VIP: 1000,
      REGULAR: 500,
      BALCONY: 300,
    },
  });

  // --- Handlers ---

  const handleFileSelect = (e, callback) => {
    const file = e.target.files[0];
    if (file) {
      // 1. Create Preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        callback(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddNew = () => {
    setFormData({
      title: "",
      description: "",
      organized_by: "",
      language: "English",
      total_duration_minutes: 120,
      event_start_datetime: "",
      event_end_datetime: "",
      location: "",
      category: "Entertainment",
      image: "",
      cast: [],
      gallery: [],
      total_rows: 20,
      seats_per_row: 10,
      vip_rows: 2,
      balcony_rows: 0,
      pricing: { VIP: 1000, REGULAR: 500, BALCONY: 300 },
    });
    setIsEditing(false);
    setView("form");
  };

  const handleEdit = (event) => {
    setFormData({
      ...event,
      // Format datetimes for datetime-local input (YYYY-MM-DDTHH:mm)
      event_start_datetime: event.event_start_datetime
        ? event.event_start_datetime.substring(0, 16)
        : "",
      event_end_datetime: event.event_end_datetime
        ? event.event_end_datetime.substring(0, 16)
        : "",
      cast: event.cast || [],
      gallery: event.gallery || [],
    });
    setCurrentEventId(event.id);
    setIsEditing(true);
    setView("form");
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      try {
        const response = await fetch(`http://localhost:5000/api/events/${id}`, {
          method: "DELETE",
        });

        if (response.ok) {
          setEvents(events.filter((e) => e.id !== id));
          alert("Event deleted successfully");
          // If deleting from detail view, go back to list
          if (view === "detail") setView("list");
        } else {
          console.error("Failed to delete event");
          alert("Failed to delete event");
        }
      } catch (error) {
        console.error("Error deleting event:", error);
        alert("Error deleting event");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("organized_by", formData.organized_by);
      data.append("language", formData.language);
      data.append("total_duration_minutes", formData.total_duration_minutes);
      data.append("event_start_datetime", formData.event_start_datetime);
      data.append("event_end_datetime", formData.event_end_datetime);

      data.append("location", formData.location);
      data.append(
        "venue",
        formData.location.split(",")[0] || formData.location,
      );
      data.append("city", formData.location.split(",")[1] || "Unknown");
      data.append("category", formData.category);

      // Find the ID for the selected category
      const selectedCategory = categories.find(
        (c) => c.event_category_name === formData.category,
      );
      const categoryId = selectedCategory
        ? selectedCategory.event_category_id
        : 1; // Fallback to 1 if not found (though should be found)
      data.append("event_category_id", categoryId);

      // Append Image File ONLY if changed (if ref has file)
      if (posterInputRef.current && posterInputRef.current.files[0]) {
        data.append("image", posterInputRef.current.files[0]);
      }

      // Send JSON strings for complex arrays
      data.append("gallery", JSON.stringify(formData.gallery));
      data.append("cast", JSON.stringify(formData.cast));

      if (isEditing) {
        const response = await fetch(
          `http://localhost:5000/api/events/${currentEventId}`,
          {
            method: "PUT",
            body: data,
          },
        );

        if (response.ok) {
          const result = await response.json();
          // Update local state with returned event
          setEvents(
            events.map((e) =>
              e.id === currentEventId
                ? {
                    ...result.event,
                    id: result.event.event_id,
                    date: result.event.event_start_datetime.split("T")[0],
                    category: result.event.EventCategory
                      ? result.event.EventCategory.event_category_name
                      : formData.category,
                  }
                : e,
            ),
          );
          alert("Event Updated Successfully!");
          setView("detail");
        } else {
          console.error("Failed to update event");
          alert("Failed to update event");
        }
      } else {
        // 1. Create Event
        const response = await fetch("http://localhost:5000/api/events", {
          method: "POST",
          body: data,
        });

        if (response.ok) {
          const newEventData = await response.json();
          const eventId = newEventData.event.event_id;

          // 2. Generate Seats
          const seatConfig = {
            total_rows: formData.total_rows,
            seats_per_row: formData.seats_per_row,
            vip_rows: formData.vip_rows,
            balcony_rows: formData.balcony_rows,
            pricing: formData.pricing,
          };

          const seatResponse = await fetch(
            `http://localhost:5000/api/events/${eventId}/seats`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(seatConfig),
            },
          );

          if (seatResponse.ok) {
            setEvents([
              ...events,
              {
                ...formData,
                id: eventId,
                date: formData.event_start_datetime.split("T")[0],
                image: newEventData.event.image,
              },
            ]);
            alert("Event and Seats created successfully!");
            setView("list");
          } else {
            console.error("Event created but Seat Generation Failed");
            alert("Event created, but failed to generate seats.");
          }
        } else {
          const errData = await response
            .clone()
            .json()
            .catch(() => ({}));
          console.error(
            "Failed to create event. Status:",
            response.status,
            "Error:",
            errData,
          );
          alert(`Failed to create event: ${errData.message || "Server Error"}`);
        }
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Error creating event");
    }
  };

  // Cast Helpers
  const [newCast, setNewCast] = useState({ name: "", image: "" });
  const addCastMember = () => {
    if (newCast.name && newCast.image) {
      setFormData({
        ...formData,
        cast: [...formData.cast, newCast],
      });
      setNewCast({ name: "", image: "" });
    }
  };
  const removeCastMember = (index) => {
    const updated = [...formData.cast];
    updated.splice(index, 1);
    setFormData({ ...formData, cast: updated });
  };

  // Gallery Helpers
  const addGalleryImage = (url) => {
    setFormData({
      ...formData,
      gallery: [...formData.gallery, url],
    });
  };
  const removeGalleryImage = (index) => {
    const updated = [...formData.gallery];
    updated.splice(index, 1);
    setFormData({ ...formData, gallery: updated });
  };

  // --- Renderers ---

  const filteredEvents = events.filter((e) =>
    e.title.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (view === "detail" && currentEventId) {
    const event = events.find((e) => e.id === currentEventId);
    if (!event) return setView("list");

    return (
      <div className="p-4 sm:p-6 bg-gray-50/50 min-h-full">
        {/* Detail Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setView("list")}
              className="p-2 hover:bg-white rounded-xl transition-colors border border-transparent hover:border-gray-200 hover:shadow-sm"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Event Details</h1>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => {
                setView("seat_config");
                // Reset form with potentially existing config if we fetched it?
                // For now defaults.
              }}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
            >
              
              Manage Seats
            </button>
            <button
              onClick={() => handleEdit(event)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 hover:text-blue-600 transition-colors shadow-sm"
            >
              <Edit2 className="w-4 h-4" />
              Update
            </button>
            <button
              onClick={() => {
                handleDelete(event.id);
                setView("list");
              }}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors shadow-sm"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </div>

        <div className="max-w-5xl mx-auto space-y-8">
          {/* Top Section: Image & Info */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Poster */}
            <div className="lg:col-span-1">
              <div className="aspect-[3/4] rounded-2xl overflow-hidden shadow-lg bg-gray-100">
                <img
                  src={
                    event.image ||
                    "https://via.placeholder.com/400x600?text=No+Poster"
                  }
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Info */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <span className="inline-block px-3 py-1 bg-orange-100 text-orange-700 text-sm font-medium rounded-full mb-4">
                  {event.category}
                </span>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  {event.title}
                </h2>
                <div className="text-gray-500 font-medium mb-4">
                  by {event.organized_by}
                </div>

                <div className="flex flex-wrap gap-4 text-gray-600 mt-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-semibold">
                        {new Date(event.event_start_datetime).toDateString()}
                      </p>
                      <p className="text-xs">
                        {new Date(
                          event.event_start_datetime,
                        ).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        -{" "}
                        {new Date(event.event_end_datetime).toLocaleTimeString(
                          [],
                          { hour: "2-digit", minute: "2-digit" },
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 flex items-center justify-center bg-gray-100 rounded text-xs font-bold text-gray-500">
                      {event.language
                        ? event.language.substring(0, 2).toUpperCase()
                        : "EN"}
                    </div>
                    <span>{event.language}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <span>{event.location}</span>
                  </div>
                </div>
              </div>

              <div className="prose text-gray-600">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  About Event
                </h3>
                <p className="whitespace-pre-wrap">{event.description}</p>
              </div>

              {/* Cast */}
              {event.cast && event.cast.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Cast & Artists
                  </h3>
                  <div className="flex flex-wrap gap-4">
                    {event.cast.map((member, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 shadow-sm pr-6"
                      >
                        <img
                          src={member.image || "https://via.placeholder.com/60"}
                          className="w-10 h-10 rounded-full object-cover"
                          alt={member.name}
                        />
                        <span className="font-medium text-gray-900">
                          {member.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Gallery */}
          {event.gallery && event.gallery.length > 0 && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Event Gallery
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {event.gallery.map((img, idx) => (
                  <div
                    key={idx}
                    className="aspect-square rounded-xl overflow-hidden shadow-sm bg-gray-100 hover:shadow-md transition-shadow"
                  >
                    <img
                      src={img}
                      className="w-full h-full object-cover"
                      alt={`Gallery ${idx + 1}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- Seat Config View ---
  if (view === "seat_config" && currentEventId) {
    const event = events.find((e) => e.id === currentEventId);
    if (!event) return setView("list");

    return (
      <div className="p-4 sm:p-6 bg-gray-50/50 min-h-full">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <button
              onClick={() => setView("detail")}
              className="p-2 hover:bg-white rounded-xl transition-colors border border-transparent hover:border-gray-200 hover:shadow-sm"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Manage Seats</h1>
              <p className="text-gray-500 text-sm mt-1">
                Configure seating for {event.title}
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Layout */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Layout
                </h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total Rows
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.total_rows}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        total_rows: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Seats Per Row
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.seats_per_row}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        seats_per_row: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    VIP Rows (Back)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.vip_rows}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        vip_rows: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Balcony Rows (Middle)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.balcony_rows}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        balcony_rows: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Pricing (₹)
                </h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    VIP Price
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.pricing.VIP}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        pricing: {
                          ...formData.pricing,
                          VIP: parseFloat(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Balcony Price
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.pricing.BALCONY}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        pricing: {
                          ...formData.pricing,
                          BALCONY: parseFloat(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Regular Price
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.pricing.REGULAR}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        pricing: {
                          ...formData.pricing,
                          REGULAR: parseFloat(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                onClick={async () => {
                  // Explicit Generate Logic call for existing event
                  const seatConfig = {
                    total_rows: formData.total_rows,
                    seats_per_row: formData.seats_per_row,
                    vip_rows: formData.vip_rows,
                    balcony_rows: formData.balcony_rows,
                    pricing: formData.pricing,
                  };
                  const seatResponse = await fetch(
                    `http://localhost:5000/api/events/${currentEventId}/seats`,
                    {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(seatConfig),
                    },
                  );
                  if (seatResponse.ok) {
                    alert("Seats Generated Successfully!");
                    setView("detail");
                  } else {
                    const err = await seatResponse.json();
                    alert(`Failed: ${err.message}`);
                  }
                }}
                className="px-8 py-3 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 transition-all shadow-lg active:scale-95"
              >
                Generate Seats
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === "form") {
    return (
      <div className="p-4 sm:p-6 bg-gray-50/50 min-h-full">
        {/* Form Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setView("list")}
              className="p-2 hover:bg-white rounded-xl transition-colors border border-transparent hover:border-gray-200 hover:shadow-sm"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {isEditing ? "Edit Event" : "Create New Event"}
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Fill in the details below
              </p>
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* 1. Basic Information Card */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-4">
                Basic Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Event Title
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
                      placeholder="e.g. Summer Music Festival"
                    />
                  </div>

                  {/* Organized By */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Organized By
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.organized_by}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          organized_by: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
                      placeholder="e.g. Acme Corp"
                    />
                  </div>

                  {/* Language & Duration */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Language
                      </label>
                      <select
                        required
                        value={formData.language}
                        onChange={(e) =>
                          setFormData({ ...formData, language: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all bg-white"
                      >
                        <option value="" disabled>
                          Select Language
                        </option>
                        <option value="English">English</option>
                        <option value="Hindi">Hindi</option>
                        <option value="Kannada">Kannada</option>
                        <option value="Marathi">Marathi</option>
                        <option value="Telugu">Telugu</option>
                        <option value="Tamil">Tamil</option>
                        <option value="Punjabi">Punjabi</option>
                        <option value="Bengali">Bengali</option>
                        <option value="Malayalam">Malayalam</option>
                        <option value="Gujarati">Gujarati</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Duration (mins)
                      </label>
                      <input
                        type="number"
                        required
                        value={formData.total_duration_minutes}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            total_duration_minutes:
                              parseInt(e.target.value) || 0,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all bg-white"
                    >
                      <option value="" disabled>
                        Select Category
                      </option>
                      {categories.map((cat) => (
                        <option
                          key={cat.event_category_id}
                          value={cat.event_category_name}
                        >
                          {cat.event_category_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date Times */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Start Date & Time
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={formData.event_start_datetime}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            event_start_datetime: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        End Date & Time
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={formData.event_end_datetime}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            event_end_datetime: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        required
                        value={formData.location}
                        onChange={(e) =>
                          setFormData({ ...formData, location: e.target.value })
                        }
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
                        placeholder="Venue Name, City"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      required
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      rows={9}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all resize-none"
                      placeholder="Event details..."
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Media Section (Poster & Gallery) */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-4">
                Media
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Poster Image */}
                <div className="md:col-span-1 space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Poster Image
                  </label>
                  <div
                    onClick={() => posterInputRef.current?.click()}
                    className="aspect-[3/4] border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors relative overflow-hidden group"
                  >
                    {formData.image ? (
                      <>
                        <img
                          src={formData.image}
                          alt="Poster"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-white font-medium">
                            Change Poster
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="text-center p-4">
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-500">Upload Poster</p>
                        <p className="text-xs text-gray-400">Vertical Aspect</p>
                      </div>
                    )}
                    <input
                      type="file"
                      ref={posterInputRef}
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        // Still do preview
                        handleFileSelect(e, (url) =>
                          setFormData({ ...formData, image: url }),
                        );
                      }}
                    />
                  </div>
                </div>

                {/* Gallery */}
                <div className="md:col-span-2 space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Event Gallery
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {formData.gallery.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative aspect-square rounded-lg overflow-hidden group border border-gray-100"
                      >
                        <img src={img} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(idx)}
                          className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}

                    {/* Add Gallery Button */}
                    <div
                      onClick={() => galleryImageInputRef.current?.click()}
                      className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <Plus className="w-6 h-6 text-gray-400" />
                      <input
                        type="file"
                        ref={galleryImageInputRef}
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileSelect(e, (url) => addGalleryImage(url))
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Cast & Artists */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-4">
                Cast & Artists
              </h2>

              <div className="space-y-4">
                <div className="flex gap-4 items-end bg-gray-50 p-4 rounded-xl">
                  <div
                    className="w-16 h-16 bg-white border border-gray-200 rounded-lg flex items-center justify-center overflow-hidden cursor-pointer"
                    onClick={() => castImageInputRef.current?.click()}
                  >
                    {newCast.image ? (
                      <img
                        src={newCast.image}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Upload className="w-5 h-5 text-gray-400" />
                    )}
                    <input
                      type="file"
                      ref={castImageInputRef}
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileSelect(e, (url) =>
                          setNewCast({ ...newCast, image: url }),
                        )
                      }
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Artist Name
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-500/20"
                      placeholder="Enter name"
                      value={newCast.name}
                      onChange={(e) =>
                        setNewCast({ ...newCast, name: e.target.value })
                      }
                    />
                  </div>
                  <button
                    type="button"
                    onClick={addCastMember}
                    className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors mb-[1px]"
                  >
                    Add
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {formData.cast.map((member, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl bg-white shadow-sm"
                    >
                      <img
                        src={member.image || "https://via.placeholder.com/60"}
                        className="w-10 h-10 rounded-full object-cover bg-gray-100"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">
                          {member.name}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCastMember(idx)}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Seat Configuration (Only for New Events) */}
            {!isEditing && (
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-4">
                  Seat Configuration & Pricing
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Layout */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                      Layout
                    </h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Total Rows
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={formData.total_rows}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            total_rows: parseInt(e.target.value) || 0,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Seats Per Row
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={formData.seats_per_row}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            seats_per_row: parseInt(e.target.value) || 0,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        VIP Rows (Back)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.vip_rows}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            vip_rows: parseInt(e.target.value) || 0,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Balcony Rows (Middle)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.balcony_rows}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            balcony_rows: parseInt(e.target.value) || 0,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20"
                      />
                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                      Pricing (₹)
                    </h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        VIP Price
                      </label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={formData.pricing.VIP}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            pricing: {
                              ...formData.pricing,
                              VIP: parseFloat(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Balcony Price
                      </label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={formData.pricing.BALCONY}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            pricing: {
                              ...formData.pricing,
                              BALCONY: parseFloat(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Regular Price
                      </label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={formData.pricing.REGULAR}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            pricing: {
                              ...formData.pricing,
                              REGULAR: parseFloat(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Actions */}
            <div className="flex justify-end gap-4 pt-4">
              <button
                type="button"
                onClick={() => setView("list")}
                className="px-6 py-3 text-gray-600 bg-white border border-gray-200 rounded-xl font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-8 py-3 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20 active:scale-95"
              >
                {isEditing ? "Update Event" : "Create Event"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // --- List View ---
  return (
    <div className="p-4 sm:p-6 bg-gray-50/50 min-h-full">
      {/* List Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Events Manager</h1>
          <p className="text-gray-500 text-sm mt-1">
            Create, update and manage your events
          </p>
        </div>
        <button
          onClick={handleAddNew}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-orange-500/20 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Add New Event
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm mb-6 flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
          />
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredEvents.map((event) => (
          <div
            key={event.id}
            onClick={() => {
              setCurrentEventId(event.id);
              setView("detail");
            }}
            className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer"
          >
            {/* Card Image */}
            <div className="relative h-48 overflow-hidden bg-gray-100">
              <img
                src={
                  event.image ||
                  "https://via.placeholder.com/400x200?text=No+Image"
                }
                alt={event.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                {/* Optional: Quick actions could still exist, but user asked for them in detail view. 
                     Let's keep the view clean for now as requested. */}
              </div>
              <div className="absolute bottom-3 left-3">
                <span className="px-2.5 py-1 bg-white/90 backdrop-blur text-xs font-semibold rounded-md shadow-sm">
                  {event.category}
                </span>
              </div>
            </div>

            {/* Card Content */}
            <div className="p-5">
              <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1">
                {event.title}
              </h3>
              <p className="text-gray-500 text-sm mb-4 line-clamp-2 min-h-[40px]">
                {event.description}
              </p>

              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span>{event.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="truncate">{event.location}</span>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Empty State */}
        {filteredEvents.length === 0 && (
          <div className="col-span-full py-12 flex flex-col items-center justify-center text-gray-400">
            <Search className="w-12 h-12 mb-4 opacity-20" />
            <p>No events found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
