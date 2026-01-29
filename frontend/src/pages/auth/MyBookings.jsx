import React, { useEffect, useState } from "react";
import { Loader } from "lucide-react";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/users/bookings", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (res.ok) {
          setBookings(data);
        } else {
          console.error("Failed to fetch bookings:", data.message);
        }
      } catch (error) {
        console.error("Error fetching bookings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">My Bookings</h1>

      {bookings.length === 0 ? (
        <div className="rounded-lg bg-white p-8 text-center shadow">
          <p className="text-gray-500">You haven't made any bookings yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.booking_id}
              className="flex flex-col gap-4 rounded-xl border bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex-1">
                <div className="mb-2 flex items-center justify-between sm:justify-start sm:gap-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium uppercase
                            ${
                              booking.booking_status === "CONFIRMED"
                                ? "bg-green-100 text-green-700"
                                : booking.booking_status === "PENDING"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : booking.booking_status === "CANCELLED"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-gray-100 text-gray-700"
                            }`}
                  >
                    {booking.booking_status}
                  </span>
                  <span className="text-xs text-gray-400">
                    #{booking.booking_id}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-gray-900">
                  {booking.Event?.title || "Event Title"}
                </h3>

                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
                  <p>
                    <span className="font-medium text-gray-900">Date: </span>
                    {new Date(
                      booking.Event?.event_start_datetime,
                    ).toLocaleString()}
                  </p>
                  <p>
                    <span className="font-medium text-gray-900">Venue: </span>
                    {booking.Event?.venue}
                  </p>
                </div>

                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-900">Seats:</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {booking.BookingSeats?.map((bs) => (
                      <span
                        key={bs.id}
                        className="bg-gray-100 px-2 py-1 rounded text-xs"
                      >
                        {bs.Seat?.seat_row}
                        {bs.Seat?.seat_number} ({bs.Seat?.seat_type})
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start gap-3 sm:items-end">
                <div className="text-right">
                  <p className="text-sm text-gray-500">Total Amount</p>
                  <p className="text-xl font-bold">₹{booking.total_amount}</p>
                </div>

                {booking.booking_status === "CONFIRMED" && (
                  <div className="mt-2 text-center">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${booking.qr_code}`}
                      alt="Ticket QR"
                      className="w-20 h-20 border p-1 rounded"
                    />
                    <p className="text-[10px] text-gray-400 mt-1">
                      Scan at entry
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
