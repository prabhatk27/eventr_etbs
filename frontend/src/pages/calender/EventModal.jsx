export default function EventModal({ event, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-black"
        >
          ✕
        </button>

        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm px-2 py-1 rounded-full bg-gray-100">
            {event.category}
          </span>
        </div>

        <h2 className="text-xl font-semibold">{event.title}</h2>

        <p className="text-sm text-gray-500 mt-1">
          {event.date?.toDateString()}
        </p>

        <p className="mt-4 text-gray-700">{event.description}</p>

        <p className="mt-2 text-sm text-gray-600">
          📍 {event.location}
        </p>
      </div>
    </div>
  );
}
