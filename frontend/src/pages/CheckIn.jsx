import { useState } from "react";
import api from "../api/axios";

// NOTE: For a live camera scanner, install `html5-qrcode` or `jsqr` and decode
// the camera feed to extract `bookingRef` from the QR payload JSON, then call
// the same handleCheckIn() function below. Kept as manual/paste input here so
// the project runs with zero extra native camera dependencies out of the box.

const CheckIn = () => {
  const [rawInput, setRawInput] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const extractBookingRef = (input) => {
    try {
      const parsed = JSON.parse(input);
      return parsed.bookingRef || input;
    } catch {
      return input.trim();
    }
  };

  const handleCheckIn = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const bookingRef = extractBookingRef(rawInput);
      const res = await api.post("/bookings/checkin", { bookingRef });
      setResult(res.data);
      setRawInput("");
    } catch (err) {
      setError(err.response?.data?.message || "Check-in failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1 className="section-title">QR Ticket Check-in</h1>
      <p className="section-subtitle">
        Scan a ticket QR with any scanner app and paste the decoded content below, or type the booking
        reference directly.
      </p>

      <form className="form-card checkin-card" onSubmit={handleCheckIn}>
        <label>Scanned QR content / Booking reference</label>
        <input
          autoFocus
          required
          placeholder="Paste scanned QR JSON or booking ref..."
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
        />
        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Verifying..." : "Verify & Check-in"}
        </button>
      </form>

      {error && <div className="alert-error">{error}</div>}

      {result && (
        <div className={`checkin-result ${result.alreadyCheckedIn ? "warning" : "success"}`}>
          <h3>{result.alreadyCheckedIn ? "⚠ Already Checked In" : "✅ Check-in Successful"}</h3>
          <p>{result.message}</p>
          <div className="checkin-details">
            <p><strong>Attendee:</strong> {result.booking.user?.name} ({result.booking.user?.email})</p>
            <p><strong>Event:</strong> {result.booking.event?.title}</p>
            <p><strong>Tier:</strong> {result.booking.tierName} × {result.booking.quantity}</p>
            <p><strong>Booking Ref:</strong> {result.booking.bookingRef}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckIn;
