import React, { useState, useEffect } from 'react';
const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export default function MyTickets() {
  const [userId, setUserId] = useState(1);
  const [userTickets, setUserTickets] = useState([]);
  const [recentLedger, setRecentLedger] = useState([]);

  const fetchData = async () => {
    try {
      const [userRes, allRes] = await Promise.all([
        fetch(`${API}/api/orders?user_id=${userId}`),
        fetch(`${API}/api/orders`)
      ]);
      const userData = await userRes.json();
      const allData = await allRes.json();
      if (Array.isArray(userData)) setUserTickets(userData);
      if (Array.isArray(allData)) setRecentLedger(allData);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [userId]);

  return (
    <div className="w-full max-w-4xl space-y-6 text-left">
      {/* Header & User Filter */}
      <div className="glass-card p-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <span className="px-3 py-1 text-xs font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 rounded-full">
            Verified ACID & OCC Records
          </span>
          <h1 className="text-2xl font-extrabold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent mt-2">
            My Passes & Live Order Ledger
          </h1>
        </div>

        <div className="flex items-center gap-3 bg-black/40 p-3 rounded-2xl border border-white/10">
          <label className="text-xs text-slate-300 uppercase font-semibold">Filter User ID:</label>
          <input
            type="number"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="w-20 bg-black/60 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white font-mono text-center"
          />
          <button
            onClick={fetchData}
            className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 rounded-xl text-xs font-bold"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Digital Ticket Cards for Selected User */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {userTickets.length === 0 ? (
          <div className="col-span-2 p-8 rounded-2xl border border-white/10 bg-white/5 text-center text-xs text-slate-400 font-mono">
            No passes booked yet for User ID {userId}. Book a ticket to generate a digital pass!
          </div>
        ) : (
          userTickets.map((ticket) => (
            <div key={ticket.order_id} className="p-5 rounded-2xl border border-dashed border-cyan-500/40 bg-gradient-to-br from-slate-900 to-indigo-950/40 flex justify-between items-center shadow-lg">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
                  PASS #{ticket.order_id} • {ticket.tier_name}
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">{ticket.event_title}</h3>
                <p className="text-xs text-slate-400 mt-1">Holder: User #{ticket.user_id} • Paid: ${ticket.price}</p>
              </div>
              <div className="text-right">
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  CONFIRMED
                </span>
                <div className="mt-2 font-mono text-[10px] text-slate-500">|||| || ||| ||||</div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Live Database Orders Table */}
      <div className="glass-card p-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4">
          Recent Database Transactions (Last 20 Confirmed Orders)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 uppercase text-[10px]">
                <th className="py-2 px-3">Order ID</th>
                <th className="py-2 px-3">User ID</th>
                <th className="py-2 px-3">Event</th>
                <th className="py-2 px-3">Price</th>
                <th className="py-2 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono">
              {recentLedger.map((row) => (
                <tr key={row.order_id} className="hover:bg-white/5">
                  <td className="py-2.5 px-3 text-cyan-400">#{row.order_id}</td>
                  <td className="py-2.5 px-3">User {row.user_id}</td>
                  <td className="py-2.5 px-3 font-sans font-semibold text-white">{row.event_title}</td>
                  <td className="py-2.5 px-3">${row.price}</td>
                  <td className="py-2.5 px-3 text-emerald-400 uppercase">{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}