import React, { useState, useEffect } from 'react';
const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export default function UserPortal() {
  const [events, setEvents] = useState([]);
  const [userId, setUserId] = useState(1);
  const [status, setStatus] = useState(null);
  const [loadingTierId, setLoadingTierId] = useState(null);

  const fetchEvents = async () => {
    try {
      const res = await fetch(`${API}/api/events`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setEvents(data);
      }
    } catch (err) {
      console.error("Failed to fetch upcoming events", err);
    }
  };

  useEffect(() => {
    fetchEvents();
    const interval = setInterval(fetchEvents, 4000); // Poll for live inventory changes
    return () => clearInterval(interval);
  }, []);

  const handleBookTicket = async (tierId, eventTitle) => {
    setLoadingTierId(tierId);
    setStatus(null);

    try {
      const response = await fetch(`${API}/buy-ticket`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: Number(userId),
          tier_id: tierId
        })
      });

      const data = await response.json();
      if (response.ok && data.status === 'success') {
        setStatus({ type: 'success', message: `Successfully booked ticket for "${eventTitle}"!` });
        fetchEvents(); // Immediate inventory refresh
      } else if (response.status === 409) {
        setStatus({ type: 'conflict', message: `Concurrency conflict on "${eventTitle}". Please retry.` });
      } else {
        setStatus({ type: 'error', message: data.message || "Booking failed." });
      }
    } catch (err) {
      setStatus({ type: 'error', message: "Network error connecting to backend." });
    } finally {
      setLoadingTierId(null);
    }
  };

  return (
    <div className="relative w-full max-w-4xl">
      {/* Background Glow Blobs */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="glass-card p-8 rounded-3xl shadow-2xl w-full border border-white/10 relative z-10 backdrop-blur-xl bg-white/5 text-left">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <span className="px-3 py-1 text-xs font-semibold tracking-wider text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 rounded-full">
              🌟 Public Event Discovery
            </span>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent mt-2">
              Upcoming Events Catalog
            </h1>
          </div>

          {/* User ID Configuration */}
          <div className="bg-black/40 p-3 rounded-2xl border border-white/10 flex items-center gap-3">
            <label className="text-xs font-medium text-slate-300 uppercase tracking-wide">Booking as User ID:</label>
            <input
              type="number"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-16 bg-black/60 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white font-mono text-center focus:outline-none"
            />
          </div>
        </div>

        {status && (
          <div className={`mb-6 p-3 rounded-xl text-xs font-semibold border ${
            status.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' :
            status.type === 'conflict' ? 'bg-amber-500/10 border-amber-500/40 text-amber-300' :
            'bg-rose-500/10 border-rose-500/40 text-rose-300'
          }`}>
            {status.message}
          </div>
        )}

        {/* Events Grid */}
        {events.length === 0 ? (
          <div className="glass-card p-10 rounded-2xl border border-white/10 bg-black/20 text-center">
            <p className="text-sm text-slate-400 font-mono">No active events found. Head over to the Admin Portal to publish one!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((ev) => (
              <div key={ev.tier_id} className="glass-card p-6 rounded-2xl border border-white/10 bg-black/30 flex flex-col justify-between hover:border-cyan-500/40 transition-all">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-cyan-300 bg-cyan-950/50 px-2.5 py-1 rounded-lg border border-cyan-500/20">
                      ${ev.price}
                    </span>
                    <span className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-md ${
                      ev.available_stock > 0 ? 'text-emerald-400 bg-emerald-950/40' : 'text-rose-400 bg-rose-950/40'
                    }`}>
                      {ev.available_stock > 0 ? `${ev.available_stock} Seats Left` : 'Sold Out'}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-1">{ev.title}</h3>
                  <p className="text-xs text-slate-400 mb-4 line-clamp-2">{ev.description || "Live performance and exclusive access pass."}</p>
                </div>

                <button
                  onClick={() => handleBookTicket(ev.tier_id, ev.title)}
                  disabled={loadingTierId === ev.tier_id || ev.available_stock <= 0}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-90 text-white font-bold py-2.5 px-4 rounded-xl shadow-lg transition-all text-xs uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {loadingTierId === ev.tier_id ? "Reserving..." : ev.available_stock > 0 ? "Book Pass Now" : "Sold Out"}
                </button>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}