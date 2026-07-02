import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const formatDate = (d) =>
  new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

const EventDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [selectedTier, setSelectedTier] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [ticketQR, setTicketQR] = useState(null);

  useEffect(() => {
    api.get(`/events/${id}`).then((res) => {
      setEvent(res.data.event);
      if (res.data.event.ticketTiers?.length) {
        setSelectedTier(res.data.event.ticketTiers[0].name);
      }
    });
  }, [id]);

  const tier = event?.ticketTiers?.find((t) => t.name === selectedTier);

  const handleBooking = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    setProcessing(true);
    setMessage("");
    try {
      // 1. Create booking
      const bookingRes = await api.post("/bookings", {
        eventId: event._id,
        tierName: selectedTier,
        quantity,
      });
      const booking = bookingRes.data.booking;

      // 2. Create payment order (mock or real gateway depending on backend config)
      const orderRes = await api.post("/payments/create-order", { bookingId: booking._id });

      // 3. Verify payment
      //    In MOCK mode this auto-succeeds. In real Razorpay mode you'd open
      //    the Razorpay checkout widget here using orderRes.data.order details.
      const verifyRes = await api.post("/payments/verify", { paymentId: orderRes.data.paymentId });

      // 4. Confirm booking -> generates QR ticket
      const confirmRes = await api.post(`/bookings/${verifyRes.data.bookingId}/confirm`);

      setTicketQR(confirmRes.data.booking.qrCode);
      setMessage("Booking confirmed! Your ticket QR is ready below.");
    } catch (err) {
      setMessage(err.response?.data?.message || "Booking failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (!event) return <div className="page-loader">Loading event...</div>;

  return (
    <div className="container event-details">
      <div className="event-details-header">
        <span className="event-card-category">{event.category}</span>
        <h1>{event.title}</h1>
        <p className="event-details-meta">
          {formatDate(event.startDate)} → {formatDate(event.endDate)} · {event.venue?.name}, {event.venue?.city}
        </p>
        <p className="event-organizer">Hosted by {event.organizer?.name}</p>
      </div>

      <div className="event-details-grid">
        <div className="event-description">
          <h3>About this event</h3>
          <p>{event.description}</p>
        </div>

        <div className="booking-panel">
          <h3>Book Tickets</h3>

          <label>Ticket Tier</label>
          <select value={selectedTier} onChange={(e) => setSelectedTier(e.target.value)}>
            {event.ticketTiers.map((t) => (
              <option key={t._id} value={t.name} disabled={t.quantity - t.sold <= 0}>
                {t.name} — {t.price === 0 ? "Free" : `₹${t.price}`} ({t.quantity - t.sold} left)
              </option>
            ))}
          </select>

          <label>Quantity</label>
          <input
            type="number"
            min={1}
            max={tier ? tier.quantity - tier.sold : 1}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          />

          <div className="booking-total">
            Total: <strong>₹{tier ? tier.price * quantity : 0}</strong>
          </div>

          <button className="btn btn-primary btn-block" onClick={handleBooking} disabled={processing}>
            {processing ? "Processing payment..." : "Book & Pay"}
          </button>

          {message && <div className="alert-info">{message}</div>}

          {ticketQR && (
            <div className="ticket-qr-box">
              <p>Show this QR at the venue for check-in</p>
              <img src={ticketQR} alt="Ticket QR Code" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
