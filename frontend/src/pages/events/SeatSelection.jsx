import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const SeatSelection = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [eventTitle, setEventTitle] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    // Fetch Event Info for Title
    fetch(`http://localhost:5000/api/events/${eventId}`)
      .then((res) => res.json())
      .then((data) => setEventTitle(data.title))
      .catch((err) => console.error(err));

    // Fetch Seats
    fetch(`http://localhost:5000/api/events/${eventId}/seats`)
      .then((res) => res.json())
      .then((data) => {
        setSeats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching seats:", err);
        setLoading(false);
      });
  }, [eventId]);

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const toggleSeat = (seat) => {
    if (seat.seat_status === "BOOKED" || seat.seat_status === "LOCKED") return;

    if (selectedSeats.find((s) => s.seat_id === seat.seat_id)) {
      setSelectedSeats(selectedSeats.filter((s) => s.seat_id !== seat.seat_id));
    } else {
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const calculateTotal = () => {
    return selectedSeats.reduce(
      (total, seat) => total + parseFloat(seat.price),
      0,
    );
  };

  const handlePayment = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login to book tickets");
      navigate("/signin"); // Assuming /signin route exists
      return;
    }

    setProcessing(true);

    const res = await loadRazorpay();
    if (!res) {
      alert("Razorpay SDK failed to load. Are you online?");
      setProcessing(false);
      return;
    }

    try {
      // 1. Create Order
      const response = await fetch("http://localhost:5000/api/payment/order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          event_id: eventId,
          seat_ids: selectedSeats.map((s) => s.seat_id),
        }),
      });

      const orderData = await response.json();
      if (!response.ok) {
        throw new Error(orderData.message || "Error creating order");
      }

      // 2. Open Razorpay
      const options = {
        key: orderData.key_id,
        amount: orderData.amount, // Amount in paise
        currency: orderData.currency,
        name: "Eventr",
        description: `Booking for ${eventTitle}`,
        order_id: orderData.order_id,
        handler: async function (response) {
          try {
            // 3. Verify Payment
            const verifyRes = await fetch(
              "http://localhost:5000/api/payment/verify",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  booking_id: orderData.booking_id,
                }),
              },
            );

            const verifyData = await verifyRes.json();
            if (verifyRes.ok) {
              alert("Booking Confirmed!");
              navigate("/my-bookings"); // Redirect to bookings page
            } else {
              alert(verifyData.message || "Payment verification failed");
            }
          } catch (err) {
            console.error(err);
            alert("Payment verification failed");
          }
        },
        prefill: {
          name: orderData.user_name,
          email: orderData.user_email,
          contact: orderData.user_contact,
        },
        theme: {
          color: "#000000",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
      setProcessing(false);
    } catch (error) {
      console.error(error);
      alert(error.message);
      setProcessing(false);
    }
  };

  // Group seats by row
  const seatsByRow = seats.reduce((acc, seat) => {
    if (!acc[seat.seat_row]) acc[seat.seat_row] = [];
    acc[seat.seat_row].push(seat);
    return acc;
  }, {});

  const rowLabels = Object.keys(seatsByRow).sort();

  if (loading) return <div className="p-10 text-center">Loading seats...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white p-4 shadow-sm flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-xl font-bold">
              {eventTitle || "Select Seats"}
            </h1>
            <p className="text-sm text-gray-500">
              {selectedSeats.length} seats selected
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-8 overflow-auto">
        <div className="max-w-4xl mx-auto">
          {/* Screen */}
          <div className="mb-12 text-center">
            <div className="h-2 bg-gray-300 w-full rounded-full mb-4 mx-auto max-w-2xl shadow-lg"></div>
            <p className="text-gray-400 text-sm uppercase tracking-widest">
              Stage / Screen
            </p>
          </div>

          {/* Seats Grid */}
          <div className="flex flex-col gap-4 items-center">
            {seats.length === 0 ? (
              <div className="text-center text-gray-500">
                No seats configuration found for this event.
              </div>
            ) : (
              rowLabels.map((row) => (
                <div key={row} className="flex items-center gap-4">
                  <div className="w-8 text-center font-bold text-gray-400">
                    {row}
                  </div>
                  <div className="flex gap-2">
                    {seatsByRow[row].map((seat) => {
                      const isSelected = selectedSeats.find(
                        (s) => s.seat_id === seat.seat_id,
                      );
                      const isBooked =
                        seat.seat_status === "BOOKED" ||
                        seat.seat_status === "LOCKED";
                      // Color logic
                      let bgClass =
                        "bg-white border-gray-300 hover:border-blue-500";
                      if (isBooked)
                        bgClass =
                          "bg-gray-200 border-transparent cursor-not-allowed";
                      else if (isSelected)
                        bgClass = "bg-green-500 border-green-500 text-white";
                      else if (seat.seat_type === "VIP")
                        bgClass =
                          "bg-amber-50 border-amber-200 hover:border-amber-400";

                      return (
                        <button
                          key={seat.seat_id}
                          disabled={isBooked}
                          onClick={() => toggleSeat(seat)}
                          className={`w-10 h-10 rounded-t-lg border-2 flex items-center justify-center text-xs font-medium transition-all ${bgClass} shadow-sm relative group`}
                        >
                          {seat.seat_number}

                          {/* Tooltip */}
                          {!isBooked && (
                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20">
                              {seat.seat_type} - ₹{seat.price}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Footer / Checkout Bar */}
      {selectedSeats.length > 0 && (
        <div className="bg-white border-t p-4 shadow-lg sticky bottom-0">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Price</p>
              <p className="text-2xl font-bold">₹{calculateTotal()}</p>
            </div>
            <button
              className="bg-black text-white px-8 py-3 rounded-xl font-bold hover:bg-gray-800 transition-colors disabled:opacity-50"
              onClick={handlePayment}
              disabled={processing}
            >
              {processing
                ? "Processing..."
                : `Book ${selectedSeats.length} Seats`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeatSelection;
