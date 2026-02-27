'use client';

import { useState, useEffect } from 'react';
import api from '../services/apiService/api';
import Cookies from 'js-cookie';
import { Trash } from "lucide-react";
const API = 'https://housepridiction-backend.onrender.com';

const fmt = (p) => `$${p.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const condLabel = ['', 'Poor', 'Fair', 'Average', 'Good', 'Excellent'];
const viewLabel = ['None', 'Fair', 'Average', 'Good', 'Excellent'];

const formatDate = (iso) => {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    time: d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
  };
};

/* ── Stat card for statistics tab ── */
function StatCard({ value, label, color, icon }) {
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 16, padding: '24px 20px', textAlign: 'center',
      transition: 'border-color .2s',
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border2)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      <div style={{
        width: 48, height: 48, borderRadius: 14, margin: '0 auto 16px',
        background: `${color}18`, border: `1px solid ${color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
      }}>{icon}</div>
      <div style={{ fontFamily: 'var(--serif)', fontSize: 26, color: 'var(--text)', letterSpacing: '-.5px', marginBottom: 6 }}>{value}</div>
      <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--muted)', letterSpacing: '.1em', textTransform: 'uppercase' }}>{label}</div>
    </div>
  );
}

/* ── Prediction Card ── */
function PredictionCard({ prediction, onDelete }) {
  const { prediction_data, timestamp, _id } = prediction;
  const { predicted_price, price_per_sqft, input_summary, model_used } = prediction_data;
  const { date, time } = formatDate(timestamp);
  const [hovered, setHovered] = useState(false);

  // Rough meter (WA range $200k–$2M)
  const meterPct = Math.min(100, Math.max(2, (predicted_price - 200000) / 1800000 * 100));

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'var(--surface)', borderRadius: 16,
        border: `1px solid ${hovered ? 'rgba(124,90,248,.3)' : 'var(--border)'}`,
        overflow: 'hidden', transition: 'all .2s', position: 'relative',
        boxShadow: hovered ? '0 8px 30px rgba(0,0,0,.3)' : 'none',
      }}
    >
      {/* Top accent line */}
      <div style={{ height: 3, background: 'linear-gradient(90deg,var(--accent),#c084fc,var(--gold))' }} />

      <div style={{ padding: '20px 22px' }}>
        {/* Price row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
          <div>
            <div style={{
              fontFamily: 'var(--serif)', fontSize: 28, letterSpacing: '-.8px',
              background: 'linear-gradient(135deg,#a78bfa 0%,#e879f9 60%,var(--gold) 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              lineHeight: 1,
            }}>
              {fmt(predicted_price)}
            </div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
              ${price_per_sqft} / sq ft
            </div>
          </div>
          <button
            onClick={() => onDelete(_id)}
            title="Delete"
            style={{
              opacity: hovered ? 1 : 0, transition: 'opacity .2s',
              background: 'none', border: '1px solid transparent', borderRadius: 8,
              width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'var(--muted)', fontSize: 15,
            }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--red)'; e.currentTarget.style.borderColor = 'rgba(248,113,113,.3)'; e.currentTarget.style.background = 'rgba(248,113,113,.08)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--muted)'; e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.background = 'none'; }}
          >
            <Trash size={16} width={15} height={15}/>
          </button>
        </div>

        {/* Meter */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ height: 4, background: 'var(--surface2)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${meterPct}%`, background: 'linear-gradient(90deg,var(--accent),#e879f9,var(--gold))', borderRadius: 99 }} />
          </div>
        </div>

        {/* Details grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', marginBottom: 14 }}>
          {[
            ['📍', input_summary.city],
            ['🏠', `${input_summary.sqft_living.toLocaleString()} sq ft`],
            ['🛏', `${input_summary.bedrooms} bed`],
            ['🚿', `${input_summary.bathrooms} bath`],
            ['📅', `${input_summary.house_age} yr old`],
            ['📏', `${input_summary.floors} fl`],
            ['👁', viewLabel[input_summary.view]],
            ['⭐', condLabel[input_summary.condition]],
          ].map(([icon, val]) => (
            <div key={icon + val} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 13 }}>{icon}</span>
              <span style={{ fontSize: 12, color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{val}</span>
            </div>
          ))}
        </div>

        {/* Badges */}
        {(input_summary.waterfront === 1 || input_summary.was_renovated) && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
            {input_summary.waterfront === 1 && (
              <span style={{ padding: '3px 10px', borderRadius: 99, background: 'rgba(59,130,246,.1)', border: '1px solid rgba(59,130,246,.2)', color: '#60a5fa', fontSize: 11, fontWeight: 600 }}>🌊 Waterfront</span>
            )}
            {input_summary.was_renovated && (
              <span style={{ padding: '3px 10px', borderRadius: 99, background: 'rgba(52,211,153,.1)', border: '1px solid rgba(52,211,153,.2)', color: 'var(--green)', fontSize: 11, fontWeight: 600 }}>🔧 Renovated</span>
            )}
          </div>
        )}

        {/* Footer */}
        <div style={{ paddingTop: 12, borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 11, color: 'var(--subtle)' }}>🕐 {date} · {time}</span>
          <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 6, background: 'rgba(124,90,248,.12)', border: '1px solid rgba(124,90,248,.2)', color: 'var(--accent2)' }}>{model_used}</span>
        </div>
      </div>
    </div>
  );
}

/* ── Main ── */
export default function PredictionHistory() {
  const [history, setHistory]         = useState([]);
  const [stats, setStats]             = useState(null);
  const [loading, setLoading]         = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError]             = useState(null);
  const [page, setPage]               = useState(0);
  const [hasMore, setHasMore]         = useState(true);
  const [activeTab, setActiveTab]     = useState('history');
  const PER_PAGE = 20;

  useEffect(() => { loadHistory(); loadStats(); }, [page]);

  const loadHistory = async () => {
    const token = Cookies.get('token');
    if (!token) { setError('Not authenticated'); setLoading(false); return; }
    try {
      setLoading(true);
      const { data } = await api.get(`/history?limit=${PER_PAGE}&skip=${page * PER_PAGE}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(data.history);
      setHasMore(data.history.length === PER_PAGE);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load history');
    } finally { setLoading(false); }
  };

  const loadStats = async () => {
    const token = Cookies.get('token');
    if (!token) return;
    try {
      setStatsLoading(true);
      const { data } = await api.get(`/history/stats`, { headers: { Authorization: `Bearer ${token}` } });
      setStats(data.statistics);
    } catch { /* silent */ }
    finally { setStatsLoading(false); }
  };

  const deletePrediction = async (id) => {
    if (!confirm('Delete this prediction?')) return;
    const token = Cookies.get('token');
    try {
      await api.delete(`/history/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      await loadHistory(); await loadStats();
    } catch (err) { alert('Delete failed: ' + (err.response?.data?.detail || err.message)); }
  };

  const clearAll = async () => {
    if (!confirm('Delete ALL predictions? This cannot be undone.')) return;
    const token = Cookies.get('token');
    try {
      await api.delete(`/history`, { headers: { Authorization: `Bearer ${token}` } });
      setPage(0); await loadHistory(); await loadStats();
    } catch (err) { alert('Failed: ' + (err.response?.data?.detail || err.message)); }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&display=swap');
        :root {
          --bg:#09090f; --surface:#0f0e1a; --surface2:#141228;
          --border:#1e1c35; --border2:#2a2750;
          --accent:#7c5af8; --accent2:#a78bfa;
          --gold:#f0c060; --green:#34d399; --red:#f87171;
          --text:#e8e6f0; --muted:#6b6885; --subtle:#3d3a5c;
          --serif:'DM Serif Display',Georgia,serif;
          --sans:'DM Sans',system-ui,sans-serif;
        }
        .ph-spinner { width:40px;height:40px;border:3px solid var(--border2);border-top-color:var(--accent);border-radius:50%;animation:ph-spin 1s linear infinite;margin:0 auto 16px; }
        @keyframes ph-spin { to{transform:rotate(360deg)} }
        @keyframes ph-fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        .ph-fadeUp { animation:ph-fadeUp .4s ease-out both; }
        .ph-tab { padding:9px 20px;border-radius:9px;font-size:13px;font-weight:600;cursor:pointer;border:1px solid var(--border);background:none;color:var(--muted);transition:all .2s;font-family:var(--sans); }
        .ph-tab.active { background:linear-gradient(135deg,rgba(124,90,248,.22),rgba(167,139,250,.1));border-color:rgba(124,90,248,.4);color:#fff; }
        .ph-tab:not(.active):hover { color:var(--text);border-color:var(--border2); }
        .ph-page-btn { padding:8px 18px;border-radius:9px;font-size:13px;font-weight:600;cursor:pointer;border:1px solid var(--border);background:none;color:var(--muted);transition:all .2s;font-family:var(--sans); }
        .ph-page-btn:not(:disabled):hover { color:var(--text);border-color:var(--accent); }
        .ph-page-btn:disabled { opacity:.35;cursor:not-allowed; }
        .stats-grid { display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin-bottom:32px; }
        .history-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:20px;margin-bottom:32px; }
        @media(max-width:600px) { .history-grid{grid-template-columns:1fr;} }
      `}</style>

      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '36px 28px 80px', fontFamily: 'var(--sans)' }}>

        {/* Page heading */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display:'inline-flex',alignItems:'center',gap:6,background:'rgba(124,90,248,.1)',border:'1px solid rgba(124,90,248,.22)',padding:'4px 12px',borderRadius:20,fontSize:11,fontWeight:700,color:'var(--accent2)',letterSpacing:'.06em',marginBottom:14 }}>
            <span style={{ width:5,height:5,borderRadius:'50%',background:'var(--accent2)',display:'block' }} /> Prediction History
          </div>
          <h1 style={{ fontFamily:'var(--serif)',fontSize:'clamp(24px,3vw,36px)',color:'var(--text)',letterSpacing:'-.5px',lineHeight:1.1,marginBottom:8 }}>
            Your Valuation Records
          </h1>
          <p style={{ fontSize:14,color:'var(--muted)' }}>Browse past predictions and review your analytics.</p>
        </div>

        {/* Toolbar */}
        <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:28,flexWrap:'wrap',gap:12 }}>
          <div style={{ display:'flex',gap:8 }}>
            <button className={`ph-tab ${activeTab==='history'?'active':''}`} onClick={() => setActiveTab('history')}>
              🕐 History
            </button>
            <button className={`ph-tab ${activeTab==='stats'?'active':''}`} onClick={() => setActiveTab('stats')}>
              📊 Statistics
            </button>
          </div>

          {activeTab === 'history' && history.length > 0 && (
            <button onClick={clearAll}
              style={{ padding:'8px 16px',borderRadius:9,border:'1px solid rgba(248,113,113,.25)',background:'rgba(248,113,113,.07)',color:'var(--red)',fontSize:13,fontWeight:600,cursor:'pointer',fontFamily:'var(--sans)',transition:'all .2s' }}
              onMouseEnter={e=>{e.currentTarget.style.background='rgba(248,113,113,.14)';}}
              onMouseLeave={e=>{e.currentTarget.style.background='rgba(248,113,113,.07)';}}
              className='flex gap-2 items-center justify-center'
              >
              <Trash size={16} width={15} height={15}/> Clear All
            </button>
          )}
        </div>

        {/* ── STATS TAB ── */}
        {activeTab === 'stats' && (
          <div className="ph-fadeUp">
            {statsLoading ? (
              <div style={{ textAlign:'center',padding:'60px 0' }}>
                <div className="ph-spinner" />
                <p style={{ fontSize:13,color:'var(--muted)' }}>Loading statistics…</p>
              </div>
            ) : stats && stats.total_predictions > 0 ? (
              <>
                <div className="stats-grid">
                  <StatCard value={stats.total_predictions}           label="Total Predictions" color="#7c5af8" icon="📐" />
                  <StatCard value={fmt(stats.average_predicted_price)} label="Average Price"      color="#34d399" icon="📊" />
                  <StatCard value={fmt(stats.max_predicted_price)}     label="Highest Estimate"  color="#60a5fa" icon="🔺" />
                  <StatCard value={fmt(stats.min_predicted_price)}     label="Lowest Estimate"   color="#a78bfa" icon="🔻" />
                </div>

                {/* Price range visual */}
                <div style={{ background:'var(--surface)',border:'1px solid var(--border)',borderRadius:16,padding:'24px 26px' }}>
                  <div style={{ fontFamily:'var(--serif)',fontSize:16,color:'var(--text)',marginBottom:20 }}>Price Range Overview</div>
                  <div style={{ display:'flex',alignItems:'center',gap:12,marginBottom:8 }}>
                    <span style={{ fontSize:12,color:'var(--muted)',minWidth:80 }}>{fmt(stats.min_predicted_price)}</span>
                    <div style={{ flex:1,height:8,background:'var(--surface2)',borderRadius:99,overflow:'hidden' }}>
                      <div style={{ height:'100%',width:'100%',background:'linear-gradient(90deg,var(--accent),#e879f9,var(--gold))',borderRadius:99 }} />
                    </div>
                    <span style={{ fontSize:12,color:'var(--muted)',minWidth:80,textAlign:'right' }}>{fmt(stats.max_predicted_price)}</span>
                  </div>
                  <div style={{ textAlign:'center',marginTop:12 }}>
                    <span style={{ fontSize:13,color:'var(--muted)' }}>Avg: </span>
                    <span style={{ fontFamily:'var(--serif)',fontSize:18,color:'var(--accent2)' }}>{fmt(stats.average_predicted_price)}</span>
                  </div>
                </div>
              </>
            ) : (
              <div style={{ background:'var(--surface)',border:'1px solid var(--border)',borderRadius:16,padding:'60px 24px',textAlign:'center' }}>
                <div style={{ fontSize:48,marginBottom:16 }}>📊</div>
                <h3 style={{ fontFamily:'var(--serif)',fontSize:20,color:'var(--text)',marginBottom:8 }}>No Statistics Yet</h3>
                <p style={{ fontSize:14,color:'var(--muted)' }}>Make some predictions to see your analytics here.</p>
              </div>
            )}
          </div>
        )}

        {/* ── HISTORY TAB ── */}
        {activeTab === 'history' && (
          <div className="ph-fadeUp">
            {loading && history.length === 0 ? (
              <div style={{ textAlign:'center',padding:'60px 0' }}>
                <div className="ph-spinner" />
                <p style={{ fontSize:13,color:'var(--muted)' }}>Loading history…</p>
              </div>
            ) : error ? (
              <div style={{ background:'var(--surface)',border:'1px solid rgba(248,113,113,.2)',borderRadius:16,padding:'60px 24px',textAlign:'center' }}>
                <div style={{ fontSize:48,marginBottom:16 }}>⚠️</div>
                <h3 style={{ fontFamily:'var(--serif)',fontSize:20,color:'var(--red)',marginBottom:8 }}>Error Loading History</h3>
                <p style={{ fontSize:14,color:'var(--muted)' }}>{error}</p>
              </div>
            ) : history.length === 0 ? (
              <div style={{ background:'var(--surface)',border:'1px solid var(--border)',borderRadius:16,padding:'60px 24px',textAlign:'center' }}>
                <div style={{ fontSize:48,marginBottom:16 }}>🏡</div>
                <h3 style={{ fontFamily:'var(--serif)',fontSize:22,color:'var(--text)',marginBottom:8 }}>No Predictions Yet</h3>
                <p style={{ fontSize:14,color:'var(--muted)' }}>Your valuation history will appear here after your first prediction.</p>
              </div>
            ) : (
              <>
                {/* Count badge */}
                <div style={{ fontSize:12,color:'var(--muted)',marginBottom:18 }}>
                  Showing <span style={{ color:'var(--accent2)',fontWeight:700 }}>{history.length}</span> prediction{history.length !== 1 ? 's' : ''} · Page {page + 1}
                </div>

                <div className="history-grid">
                  {history.map((item) => (
                    <PredictionCard key={item._id} prediction={item} onDelete={deletePrediction} />
                  ))}
                </div>

                {/* Pagination */}
                <div style={{ display:'flex',alignItems:'center',justifyContent:'center',gap:16 }}>
                  <button className="ph-page-btn" disabled={page === 0} onClick={() => setPage(p => Math.max(0, p - 1))}>
                    ← Previous
                  </button>
                  <div style={{ display:'flex',gap:6 }}>
                    {page > 0 && (
                      <button className="ph-page-btn" onClick={() => setPage(0)}
                        style={{ padding:'8px 12px' }}>1</button>
                    )}
                    <div style={{ padding:'8px 16px',borderRadius:9,fontSize:13,fontWeight:700,background:'rgba(124,90,248,.18)',border:'1px solid rgba(124,90,248,.35)',color:'#fff' }}>
                      {page + 1}
                    </div>
                  </div>
                  <button className="ph-page-btn" disabled={!hasMore} onClick={() => setPage(p => p + 1)}>
                    Next →
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}