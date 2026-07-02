import { Link } from "react-router-dom";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

const EventCard = ({ event }) => {
  const lowestPrice = event.ticketTiers?.length
    ? Math.min(...event.ticketTiers.map((t) => t.price))
    : 0;

  return (
    <Link to={`/events/${event._id}`} className="event-card">
      <div className="event-card-cover">
        {event.coverImage ? (
          <img src={event.coverImage} alt={event.title} />
        ) : (
          <div className="event-card-placeholder">{event.title?.[0]}</div>
        )}
        <span className="event-card-category">{event.category}</span>
      </div>
      <div className="event-card-body">
        <h3>{event.title}</h3>
        <p className="event-card-meta">{formatDate(event.startDate)} · {event.venue?.city}</p>
        <div className="event-card-footer">
          <span className="event-card-price">{lowestPrice === 0 ? "Free" : `₹${lowestPrice}+`}</span>
          <span className="event-card-cta">View details →</span>
        </div>
      </div>
    </Link>
  );
};

export default EventCard;
