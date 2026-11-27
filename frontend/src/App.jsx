import React, { useState, useEffect } from 'react';
import AdminDashboard from './AdminDashboard';
import UserPortal from './UserPortal';
import MyTickets from './MyTickets';

export default function App() {
  const [currentView, setCurrentView] = useState('events'); // 'events' | 'booking' | 'passes' | 'admin'
  const [availableEvents, setAvailableEvents] = useState([]);
  const [selectedTierId, setSelectedTierId] = useState(1);
  const [userId, setUserId] = useState(1);
  const [status, setStatus] = useState(null);
  const [activities, setActivities] = useState([
    { text: "System ready. OCC Protection Active.", type: "info" }
  ]);
  const [loading, setLoading] = useState(false);
  const [botLoading, setBotLoading] = useState(false);

  const BASE_URL = import.meta.env.VITE_API_URL || "https://dbmscapstoneproject1-production-d88cc0f8.up.railway.app";
  const API_URL = `${BASE_URL}/buy-ticket`;

  const fetchEvents = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/events`);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setAvailableEvents(data);
        if (!selectedTierId && data[0]?.tier_id) {
          setSelectedTierId(data[0].tier_id);
        }
      }
    } catch (err) {
      console.error("Error fetching events:", err);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [currentView]);

  const logActivity = (text, type = "info") => {
    const timestamp = new Date().toLocaleTimeString();
    setActivities(prev => [{ text: `[${timestamp}] ${text}`, type }, ...prev]);
  };

  const handleBooking = async (uid = userId) => {
    setLoading(true);
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: uid, tier_id: selectedTierId })
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        setStatus({ type: 'success', message: data.message });
        logActivity(data.message, 'success');
        fetchEvents();
      } else if (res.status === 409) {
        setStatus({ type: 'conflict', message: data.message });
        logActivity(`User ${uid} blocked by OCC (409 Conflict).`, 'warning');
      } else {
        setStatus({ type: 'error', message: data.message });
        logActivity(data.message || 'Error occurred.', 'error');
      }
    } catch (err) {
      setStatus({ type: 'error', message: "Could not connect to Flask backend." });
      logActivity("Connection error to backend server.", 'error');
    } finally {
      setLoading(false);
    }
  };

  const launchBotAttack = async () => {
    setBotLoading(true);
    logActivity("🚀 Launching 15 parallel bot requests...", 'info');
    const botRequests = Array.from({ length: 15 }, (_, i) => handleBooking(i + 2));
    await Promise.all(botRequests);
    setBotLoading(false);
    logActivity("🏁 Bot attack completed.", 'info');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950/40 to-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 font-sans relative overflow-hidden">
      {/* High-Intensity Sci-Fi Glowing Planets */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-cyan-500/30 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-600/30 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/3 w-80 h-80 bg-blue-500/20 rounded-full blur-[90px] pointer-events-none"></div>
      {/* Sci-Fi Screen Frame Borders */}
      <div className="mb-6 flex flex-wrap justify-center gap-2 bg-white/5 p-1.5 rounded-2xl border border-white/10 z-20">
        <button
          onClick={() => setCurrentView('events')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            currentView === 'events' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
          }`}
        >
          🌟 Upcoming Events
        </button>
        <button
          onClick={() => setCurrentView('booking')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            currentView === 'booking' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
          }`}
        >
          ⚡ Ticket Booking & Bots
        </button>
        <button
          onClick={() => setCurrentView('passes')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            currentView === 'passes' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
          }`}
        >
          🎟️ My Passes & Ledger
        </button>
        <button
          onClick={() => setCurrentView('admin')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            currentView === 'admin' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
          }`}
        >
          🛠️ Admin Portal
        </button>
      </div>

      {/* Conditional View Rendering */}
      {currentView === 'admin' ? (
        <AdminDashboard />
      ) : currentView === 'events' ? (
        <UserPortal />
      ) : currentView === 'passes' ? (
        <MyTickets />
      ) : (
        <div className="glass-card p-8 rounded-3xl shadow-2xl max-w-lg w-full border border-white/10 backdrop-blur-xl bg-white/5 text-left relative z-10">
          <div className="flex justify-between items-center mb-6">
            <span className="px-3 py-1 text-xs font-semibold tracking-wider text-purple-400 bg-purple-950/60 border border-purple-500/30 rounded-full">
              Real-time OCC Protection
            </span>
          </div>

          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-purple-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-6">
            Quick Booking Engine
          </h1>

          <div className="mb-6">
            <label className="block text-xs font-medium text-slate-300 mb-1 uppercase tracking-wide">
              Select Target Event Tier
            </label>
            <select
              value={selectedTierId}
              onChange={(e) => setSelectedTierId(Number(e.target.value))}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
            >
              {availableEvents.length === 0 ? (
                <option value={1}>Default Tier (Tier ID: 1)</option>
              ) : (
                availableEvents.map(ev => (
                  <option key={ev.tier_id} value={ev.tier_id}>
                    {ev.title} - ${ev.price} ({ev.available_stock} remaining)
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="col-span-1">
              <label className="block text-[10px] font-medium text-slate-400 mb-1 uppercase">User ID</label>
              <input
                type="number"
                value={userId}
                onChange={(e) => setUserId(Number(e.target.value))}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none font-mono"
              />
            </div>
            <div className="col-span-2 flex items-end">
              <button
                onClick={() => handleBooking(userId)}
                disabled={loading}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-90 text-white font-bold py-2.5 px-4 rounded-xl shadow-lg transition-all text-xs"
              >
                {loading ? "Processing..." : "Book Ticket"}
              </button>
            </div>
          </div>

          <button
            onClick={launchBotAttack}
            disabled={botLoading}
            className="w-full mb-6 bg-gradient-to-r from-amber-500 to-rose-600 hover:opacity-90 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all text-xs uppercase tracking-wider"
          >
            {botLoading ? "Attacking System..." : "⚡ Launch 15 Bot Concurrency Attack"}
          </button>

          {status && (
            <div className={`mb-6 p-3 rounded-xl text-xs font-semibold border ${
              status.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' :
              status.type === 'conflict' ? 'bg-amber-500/10 border-amber-500/40 text-amber-300' :
              'bg-rose-500/10 border-rose-500/40 text-rose-300'
            }`}>
              {status.message}
            </div>
          )}

          <div className="bg-black/40 rounded-2xl p-4 border border-white/10">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Live Activity Log</h3>
            <div className="space-y-1 max-h-40 overflow-y-auto font-mono text-[11px]">
              {activities.map((act, i) => (
                <div key={i} className={
                  act.type === 'success' ? 'text-emerald-400' :
                  act.type === 'warning' ? 'text-amber-400' :
                  act.type === 'error' ? 'text-rose-400' : 'text-slate-400'
                }>
                  {act.text}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
