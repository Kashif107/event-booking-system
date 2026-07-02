import { useEffect, useState } from "react";
import api from "../api/axios";
import EventCard from "../components/EventCard";

const Home = () => {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchEvents = async (q = "") => {
    setLoading(true);
    try {
      const res = await api.get("/events", { params: { search: q } });
      setEvents(res.data.events);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents(search);
  };

  return (
    <div className="container">
      <section className="hero">
        <h1>Find your next experience</h1>
        <p>Discover concerts, workshops, meetups & conferences. Book instantly with QR-based check-in.</p>
        <form className="search-bar" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search events by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
      </section>

      <section>
        <h2 className="section-title">Upcoming Events</h2>
        {loading ? (
          <div className="page-loader">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="empty-state">No events found. Check back soon!</div>
        ) : (
          <div className="event-grid">
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
