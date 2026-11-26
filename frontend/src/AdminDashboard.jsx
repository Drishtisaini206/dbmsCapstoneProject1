import React, { useState, useEffect } from 'react';
const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState({
    total_bookings: 0,
    remaining_stock: 0,
    total_capacity: 0
  });

  const [events, setEvents] = useState([]);
  const [formData, setFormData] = useState({
    event_name: '',
    description: '',
    total_stock: 100,
    price: 499
  });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch metrics and events on load
  const fetchAdminData = async () => {
    try {
      const resMetrics = await fetch(`${API}/api/admin/metrics`);
      const metricsData = await resMetrics.json();
      setMetrics(metricsData);
    } catch (err) {
      console.error("Failed to fetch metrics", err);
    }
  };

  useEffect(() => {
    fetchAdminData();
    const interval = setInterval(fetchAdminData, 5000); // Poll every 5s for real-time updates
    return () => clearInterval(interval);
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const publishEvent = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const response = await fetch(`${API}/api/admin/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_name: formData.event_name,
          description: formData.description,
          total_stock: parseInt(formData.total_stock),
          price: parseFloat(formData.price)
        })
      });

      const data = await response.json();
      if (response.ok) {
        setStatus({ type: 'success', message: `Event "${formData.event_name}" published successfully!` });
        // Add to local events list view
        setEvents(prev => [...prev, { ...formData, event_id: data.event_id }]);
        setFormData({ event_name: '', description: '', total_stock: 100, price: 499 });
        fetchAdminData(); // Refresh metrics
      } else {
        setStatus({ type: 'error', message: data.error || "Failed to publish event." });
      }
    } catch (err) {
      setStatus({ type: 'error', message: "Network error connecting to backend." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full max-w-3xl">
      {/* Background Glow Blobs */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="glass-card p-8 rounded-3xl shadow-2xl w-full border border-white/10 relative z-10 backdrop-blur-xl bg-white/5 text-left">
        
        <div className="flex justify-between items-center mb-6">
          <span className="px-3 py-1 text-xs font-semibold tracking-wider text-purple-400 bg-purple-950/60 border border-purple-500/30 rounded-full">
            🛠️ Admin Control Center
          </span>
          <span className="text-xs text-slate-400 font-mono">Real-Time Metrics & Management</span>
        </div>

        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-purple-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-6">
          Admin & Event Management Portal
        </h1>

        {/* Real-time Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="glass-card p-4 rounded-2xl border border-white/10 bg-black/30 text-center">
            <span className="text-xs uppercase tracking-widest text-slate-400 font-bold">Total Bookings</span>
            <div className="text-3xl font-black text-cyan-400 my-1">{metrics.total_bookings}</div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-white/10 bg-black/30 text-center">
            <span className="text-xs uppercase tracking-widest text-slate-400 font-bold">Remaining Stock</span>
            <div className="text-3xl font-black text-emerald-400 my-1">{metrics.remaining_stock}</div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-white/10 bg-black/30 text-center">
            <span className="text-xs uppercase tracking-widest text-slate-400 font-bold">Total Capacity</span>
            <div className="text-3xl font-black text-indigo-400 my-1">{metrics.total_capacity}</div>
          </div>
        </div>

        {/* Create Event Form */}
        <div className="glass-card p-6 rounded-2xl border border-white/10 bg-black/20 mb-8">
          <h2 className="text-sm font-bold uppercase tracking-wider text-purple-300 mb-4">Create New Event & Ticket Tier</h2>
          
          <form onSubmit={publishEvent} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 uppercase tracking-wide">Event Name</label>
              <input
                type="text"
                name="event_name"
                value={formData.event_name}
                onChange={handleInputChange}
                required
                placeholder="e.g. Arijit Singh Concert"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none bg-black/40 border border-white/10 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 uppercase tracking-wide">Description</label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="e.g. Live performance by Bollywood star"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none bg-black/40 border border-white/10 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1 uppercase tracking-wide">Initial Stock Capacity</label>
                <input
                  type="number"
                  name="total_stock"
                  value={formData.total_stock}
                  onChange={handleInputChange}
                  required
                  className="glass-input w-full rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none bg-black/40 border border-white/10 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1 uppercase tracking-wide">Price ($)</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  className="glass-input w-full rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none bg-black/40 border border-white/10 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-90 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all transform active:scale-95 disabled:opacity-50 text-xs uppercase tracking-wider"
            >
              {loading ? "Publishing Event..." : "Publish Event & Open Inventory"}
            </button>
          </form>

          {status && (
            <div className={`mt-4 p-3 rounded-xl text-xs font-semibold border ${
              status.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' : 'bg-rose-500/10 border-rose-500/40 text-rose-300'
            }`}>
              {status.message}
            </div>
          )}
        </div>

        {/* Recently Published Events List */}
        <div className="glass-card p-6 rounded-2xl border border-white/10 bg-black/40">
          <h2 className="text-xs uppercase tracking-widest text-slate-400 font-bold mb-3">Published Events Feed</h2>
          {events.length === 0 ? (
            <p className="text-xs text-slate-500 font-mono">No new events added in this session yet. Create one above!</p>
          ) : (
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {events.map((ev, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-white/5 border border-white/10 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-purple-300">{ev.event_name}</span>
                    <p className="text-slate-400 text-[10px]">{ev.description}</p>
                  </div>
                  <div className="text-right font-mono">
                    <span className="text-emerald-400">{ev.total_stock} Seats</span>
                    <span className="text-slate-400 ml-2">${ev.price}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}