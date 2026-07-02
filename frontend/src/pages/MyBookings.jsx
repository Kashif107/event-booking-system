import { useEffect, useState } from "react";
import api from "../api/axios";

const formatDate = (d) => new Date(d).toLocaleDateString("en-IN", { dateStyle: "medium" });

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openQR, setOpenQR] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .get("/bookings/mine")
      .then((res) => setBookings(res.data.bookings))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCancel = async (id) => {
    await api.put(`/bookings/${id}/cancel`);
    load();
  };

  if (loading) return <div className="page-loader">Loading your bookings...</div>;

  return (
    <div className="container">
      <h1 className="section-title">My Bookings</h1>

      {bookings.length === 0 ? (
        <div className="empty-state">You haven't booked any events yet.</div>
      ) : (
        <div className="booking-list">
          {bookings.map((b) => (
            <div className="booking-item" key={b._id}>
              <div className="booking-item-info">
                <h3>{b.event?.title}</h3>
                <p>
                  {formatDate(b.event?.startDate)} · {b.event?.venue?.city}
                </p>
                <p className="booking-tier">
                  {b.tierName} × {b.quantity} — ₹{b.totalAmount}
                </p>
                <span className={`status-badge status-${b.status}`}>{b.status}</span>
                {b.checkIn?.isCheckedIn && <span className="status-badge status-checked-in">Checked-in</span>}
              </div>
              <div className="booking-item-actions">
                {b.qrCode && (
                  <button className="btn btn-ghost" onClick={() => setOpenQR(b.qrCode === openQR ? null : b.qrCode)}>
                    {openQR === b.qrCode ? "Hide QR" : "Show QR"}
                  </button>
                )}
                {b.status === "confirmed" && (
                  <button className="btn btn-danger" onClick={() => handleCancel(b._id)}>
                    Cancel
                  </button>
                )}
              </div>
              {openQR === b.qrCode && b.qrCode && (
                <div className="ticket-qr-box">
                  <img src={b.qrCode} alt="Ticket QR" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
