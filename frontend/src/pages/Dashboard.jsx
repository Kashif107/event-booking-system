import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from "recharts";
import api from "../api/axios";

const COLORS = ["#7c5cff", "#22d3ee", "#f472b6", "#facc15", "#34d399"];

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/analytics/overview")
      .then((res) => setData(res.data.overview))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader">Crunching numbers...</div>;
  if (!data) return <div className="empty-state">No analytics available yet.</div>;

  const statusPie = data.bookingStatusBreakdown.map((s) => ({ name: s._id, value: s.count }));
  const checkInPie = data.checkInBreakdown.map((c) => ({
    name: c._id ? "Checked-in" : "Not checked-in",
    value: c.count,
  }));

  return (
    <div className="container">
      <h1 className="section-title">Analytics Dashboard</h1>

      <div className="stat-cards">
        <div className="stat-card">
          <span className="stat-label">Total Events</span>
          <span className="stat-value">{data.totalEvents}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Revenue</span>
          <span className="stat-value">₹{data.totalRevenue.toLocaleString("en-IN")}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Tickets Sold</span>
          <span className="stat-value">{data.totalTicketsSold}</span>
        </div>
      </div>

      <div className="chart-grid">
        <div className="chart-card">
          <h3>Revenue by Event</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.revenueByEvent}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3d" />
              <XAxis dataKey="eventTitle" stroke="#a0a0c0" tick={{ fontSize: 11 }} />
              <YAxis stroke="#a0a0c0" />
              <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333" }} />
              <Bar dataKey="revenue" fill="#7c5cff" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Bookings Over Time</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.bookingsOverTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3d" />
              <XAxis dataKey="_id" stroke="#a0a0c0" tick={{ fontSize: 11 }} />
              <YAxis stroke="#a0a0c0" />
              <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333" }} />
              <Line type="monotone" dataKey="revenue" stroke="#22d3ee" strokeWidth={2} />
              <Line type="monotone" dataKey="bookings" stroke="#f472b6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Booking Status</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={statusPie} dataKey="value" nameKey="name" outerRadius={90} label>
                {statusPie.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Check-in Rate</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={checkInPie} dataKey="value" nameKey="name" outerRadius={90} label>
                {checkInPie.map((_, i) => (
                  <Cell key={i} fill={COLORS[(i + 2) % COLORS.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
