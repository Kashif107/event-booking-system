import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const emptyTier = () => ({ name: "", price: 0, quantity: 50 });

const CreateEvent = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "General",
    coverImage: "",
    venue: { name: "", address: "", city: "" },
    startDate: "",
    endDate: "",
    isOnline: false,
  });
  const [tiers, setTiers] = useState([{ name: "General", price: 0, quantity: 100 }]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => setForm({ ...form, [field]: value });
  const updateVenue = (field, value) => setForm({ ...form, venue: { ...form.venue, [field]: value } });

  const updateTier = (idx, field, value) => {
    const next = [...tiers];
    next[idx][field] = field === "name" ? value : Number(value);
    setTiers(next);
  };

  const addTier = () => setTiers([...tiers, emptyTier()]);
  const removeTier = (idx) => setTiers(tiers.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/events", { ...form, ticketTiers: tiers });
      navigate(`/events/${res.data.event._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1 className="section-title">Create a New Event</h1>
      <form className="form-card" onSubmit={handleSubmit}>
        {error && <div className="alert-error">{error}</div>}

        <div className="form-row">
          <div className="form-group">
            <label>Event Title</label>
            <input required value={form.title} onChange={(e) => updateField("title", e.target.value)} />
          </div>
          <div className="form-group">
            <label>Category</label>
            <input value={form.category} onChange={(e) => updateField("category", e.target.value)} />
          </div>
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Cover Image URL (optional)</label>
          <input value={form.coverImage} onChange={(e) => updateField("coverImage", e.target.value)} />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Venue Name</label>
            <input required value={form.venue.name} onChange={(e) => updateVenue("name", e.target.value)} />
          </div>
          <div className="form-group">
            <label>City</label>
            <input required value={form.venue.city} onChange={(e) => updateVenue("city", e.target.value)} />
          </div>
        </div>

        <div className="form-group">
          <label>Address</label>
          <input value={form.venue.address} onChange={(e) => updateVenue("address", e.target.value)} />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Start Date & Time</label>
            <input
              type="datetime-local"
              required
              value={form.startDate}
              onChange={(e) => updateField("startDate", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>End Date & Time</label>
            <input
              type="datetime-local"
              required
              value={form.endDate}
              onChange={(e) => updateField("endDate", e.target.value)}
            />
          </div>
        </div>

        <h3 className="subsection-title">Ticket Tiers</h3>
        {tiers.map((t, idx) => (
          <div className="tier-row" key={idx}>
            <input
              placeholder="Tier name (e.g. General, VIP)"
              required
              value={t.name}
              onChange={(e) => updateTier(idx, "name", e.target.value)}
            />
            <input
              type="number"
              min={0}
              placeholder="Price (₹)"
              required
              value={t.price}
              onChange={(e) => updateTier(idx, "price", e.target.value)}
            />
            <input
              type="number"
              min={1}
              placeholder="Quantity"
              required
              value={t.quantity}
              onChange={(e) => updateTier(idx, "quantity", e.target.value)}
            />
            {tiers.length > 1 && (
              <button type="button" className="btn btn-ghost" onClick={() => removeTier(idx)}>
                Remove
              </button>
            )}
          </div>
        ))}
        <button type="button" className="btn btn-ghost" onClick={addTier}>
          + Add another tier
        </button>

        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Publishing..." : "Publish Event"}
        </button>
      </form>
    </div>
  );
};

export default CreateEvent;
