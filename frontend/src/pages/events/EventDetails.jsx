import React, { useState, useEffect } from "react";
import { Clock, MapPin, Share2, Heart, Plus, Minus } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { isAuthenticated } from "../../lib/auth";

const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-gray-100 rounded-lg mb-2 overflow-hidden bg-white">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
      >
        <span className="font-medium text-gray-700">{question}</span>
        {isOpen ? (
          <Minus className="w-4 h-4 text-gray-500" />
        ) : (
          <Plus className="w-4 h-4 text-gray-500" />
        )}
      </button>
      {isOpen && (
        <div className="p-4 pt-0 text-sm text-gray-600 bg-gray-50/50">
          {answer}
        </div>
      )}
    </div>
  );
};

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    fetch(`http://localhost:5000/api/events/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch event details");
        return res.json();
      })
      .then((data) => {
        // Map backend data to frontend structure
        const formatted = {
          id: data.event_id,
          title: data.title,
          description: data.description || "No description available.",
          date: data.event_start_datetime
            ? new Date(data.event_start_datetime).toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : "TBA",
          price: "Dynamic",
          image: data.image || "https://via.placeholder.com/800x400",
          location: `${data.venue}, ${data.city}`,
          duration: `${data.total_duration_minutes} mins`,
          genres: data.EventCategory
            ? [data.EventCategory.event_category_name]
            : ["Entertainment"],
          ageRestriction: "UA16+",
          languages: [data.language],
          cast:
            typeof data.cast === "string"
              ? JSON.parse(data.cast)
              : data.cast || [],
          gallery:
            typeof data.gallery === "string"
              ? JSON.parse(data.gallery)
              : data.gallery || [],
          similarEvents: [],
          faqs: [
            {
              question: "Is parking available?",
              answer: "Please check with the venue.",
            },
            {
              question: "Is this refundable?",
              answer: "Tickets are generally non-refundable.",
            },
          ],
        };
        setEventData(formatted);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  if (loading)
    return <div className="text-center py-20">Loading details...</div>;
  if (error)
    return <div className="text-center py-20 text-red-500">Error: {error}</div>;
  if (!eventData)
    return <div className="text-center py-20">Event not found</div>;

  return (
    <div className="min-h-screen bg-[#FFF9F4] pb-20">
      {/* Hero Section */}
      <div className="relative w-full max-w-7xl mx-auto mt-6 px-4 sm:px-6 lg:px-[65px]">
        <div className="relative w-full h-[400px] md:h-[500px] rounded-3xl overflow-hidden shadow-xl">
          {/* Background Image */}
          <img
            src={eventData.image}
            alt={eventData.title}
            className="w-full h-full object-cover"
          />
          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/30"></div>

          {/* Content Top Right Endpoint */}
          <div className="absolute top-6 right-6">
            <button
              onClick={() => setIsBookmarked(!isBookmarked)}
              className="p-2 rounded-full border border-white/30 backdrop-blur-md hover:bg-white/20 transition-all text-white"
            >
              <Heart
                className={`w-6 h-6 ${isBookmarked ? "fill-white" : ""}`}
              />
            </button>
          </div>

          {/* Content Bottom */}
          <div className="absolute bottom-0 left-0 w-full p-6 md:p-10 flex flex-col md:flex-row justify-between items-end gap-6">
            {/* Text Content */}
            <div className="max-w-2xl text-white">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                {eventData.title}
              </h1>
              <p className="text-sm md:text-base text-gray-200 line-clamp-2 md:line-clamp-3 mb-4 opacity-90">
                {eventData.description}
              </p>
              <p className="font-medium text-lg">{eventData.date}</p>
            </div>

            {/* Booking Action */}
            <div className="flex flex-col items-end gap-3 min-w-max">
              <div className="text-white text-right">
                <span className="text-2xl font-bold">{eventData.price}/-</span>
                <span className="text-sm opacity-80 ml-1">Per Person</span>
              </div>
              <button
                onClick={() => {
                  if (!isAuthenticated()) {
                    navigate("/sign-in");
                  } else {
                    navigate(`/events/${id}/seats`);
                  }
                }}
                className="bg-white text-black px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors shadow-lg active:scale-95 transform duration-100"
              >
                Book Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-[65px] mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column (Main Info) */}
        <div className="lg:col-span-2 space-y-12">
          {/* About */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4">About</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              {eventData.description}
            </p>
          </section>

          {/* Cast */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Cast</h2>
            <div className="flex flex-wrap gap-6 md:gap-8">
              {eventData.cast.map((person, idx) => (
                <div key={idx} className="flex flex-col items-center gap-2">
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden border-2 border-white shadow-md">
                    <img
                      src={person.image}
                      alt={person.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-xs md:text-sm font-medium text-gray-800">
                    {person.name}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Gallery */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Gallery</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {eventData.gallery.map((img, idx) => (
                <div
                  key={idx}
                  className="aspect-square rounded-2xl overflow-hidden shadow-sm"
                >
                  <img
                    src={img}
                    alt={`Gallery ${idx}`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ))}
              <div className="aspect-square rounded-2xl bg-gray-200 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-300 transition-colors">
                <span className="font-bold text-gray-700 text-lg">+16</span>
                <span className="text-xs text-gray-500 font-medium">
                  Photos
                </span>
              </div>
            </div>
          </section>

          {/* More Like This */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              More Like This
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {eventData.similarEvents.map((event) => (
                <div key={event.id} className="group cursor-pointer">
                  <div className="aspect-3/4 rounded-xl bg-gray-200 overflow-hidden mb-2 shadow-sm">
                    <img
                      src={event.image}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <p className="text-xs font-semibold text-gray-800 group-hover:text-indigo-600 truncate">
                    {event.title}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column (Sidebar Details) */}
        <div className="lg:col-span-1">
          <div className="bg-transparent md:pl-8 space-y-8">
            {/* Duration */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                {eventData.duration}
              </h3>
              <p className="text-xs text-gray-500">Time</p>
            </div>

            {/* Genre */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                {eventData.genres.join(", ")}
              </h3>
              <p className="text-xs text-gray-500">Genre</p>
            </div>

            {/* Age */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                {eventData.ageRestriction}
              </h3>
              <p className="text-xs text-gray-500">Age Limitation</p>
            </div>

            {/* Language */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                {eventData.languages.join(", ")}
              </h3>
              <p className="text-xs text-gray-500">Language</p>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="max-w-4xl mx-auto px-4 mt-20">
        <div className="text-center mb-10">
          <div className="inline-block px-4 py-1 rounded-full border border-gray-300 text-xs font-medium text-gray-500 mb-4 tracking-wide uppercase">
            FAQ
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Get Answers To Common Questions
          </h2>
          <p className="text-gray-500 max-w-lg mx-auto text-sm">
            From basics to advanced topics, find everything you need to know
            right here. Let us help you simplify the process.
          </p>
        </div>

        <div className="space-y-3">
          {eventData.faqs.map((faq, idx) => (
            <FAQItem key={idx} question={faq.question} answer={faq.answer} />
          ))}
        </div>
      </div>
    </div>
  );
}
