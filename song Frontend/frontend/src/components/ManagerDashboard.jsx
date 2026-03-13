import { useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const baseApi = (api.defaults.baseURL||'').replace(/\/$/,'');
const emptyForm = { name:'', event_type:'', postal_code:'', event_date:'', is_active:true };

function toInputDateTime(v) {
  if (!v) return '';
  const d = new Date(v);
  if (isNaN(d)) return '';
  const p = n => String(n).padStart(2,'0');
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

*, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

:root {
  --bg:    #03040e;
  --bg1:   #06091a;
  --bg2:   #090e26;
  --bg3:   #0d1332;
  --champ: #e8c96a;
  --gold:  #f5a623;
  --ivory: #fdf6e3;
  --navy:  #162050;
  --blue:  #4488ff;
  --white: #f4f0ff;
  --dim:   #2a3460;
  --dim2:  #6a78a8;
  --green: #44ddaa;
  --red:   #ff4466;
  --glass: rgba(232,201,106,.03);
  --gb:    rgba(232,201,106,.08);
  --ease:  cubic-bezier(.16,1,.3,1);
  --ff-serif: 'Cormorant Garamond', Georgia, serif;
  --ff-body:  'Plus Jakarta Sans', sans-serif;
}

/* ═══════════════════════
   KEYFRAMES
═══════════════════════ */
@keyframes fadeUp  { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
@keyframes fadeIn  { from{opacity:0} to{opacity:1} }
@keyframes slideIn { from{opacity:0;transform:translateX(-12px)} to{opacity:1;transform:translateX(0)} }
@keyframes card-in { from{opacity:0;transform:translateY(10px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }

/* rotating diamond grid */
@keyframes grid-spin { 0%{transform:rotate(0deg) scale(1.6)} 100%{transform:rotate(45deg) scale(1.6)} }

/* shimmer text */
@keyframes shimmer-champ {
  0%   { background-position:-300% center; }
  100% { background-position:300% center; }
}

/* border shimmer */
@keyframes border-shine {
  0%   { background-position:0% 50%; }
  100% { background-position:400% 50%; }
}

/* cog rings */
@keyframes cog-cw  { to{transform:rotate(360deg)} }
@keyframes cog-ccw { to{transform:rotate(-360deg)} }

/* bubble rise */
@keyframes bubble-rise {
  0%   { transform:translateY(0) scale(1); opacity:.45; }
  100% { transform:translateY(-100vh) scale(.25); opacity:0; }
}

/* pulse dot */
@keyframes blink { 0%,100%{opacity:1} 50%{opacity:.2} }

/* stat pop */
@keyframes stat-pop { 0%{transform:scale(.7);opacity:0} 70%{transform:scale(1.06)} 100%{transform:scale(1);opacity:1} }

/* ticker */
@keyframes ticker { from{transform:translateX(0)} to{transform:translateX(-50%)} }

/* hot wire top */
@keyframes hot-wire { 0%{background-position:-200% 0} 100%{background-position:200% 0} }

/* float notes */
@keyframes note-up   { 0%{transform:translateY(0) rotate(0deg);opacity:0} 8%{opacity:.9} 85%{opacity:.7} 100%{transform:translateY(-90vh) rotate(360deg);opacity:0} }
@keyframes note-sway { 0%,100%{margin-left:0} 30%{margin-left:20px} 70%{margin-left:-16px} }

/* scanline */
@keyframes scan { 0%{top:-6%;opacity:0} 5%{opacity:1} 95%{opacity:1} 100%{top:106%;opacity:0} }

/* EQ bar */
@keyframes eq-c { 0%,100%{height:4px} 50%{height:var(--h,20px)} }

/* modal */
@keyframes backdropIn { from{opacity:0} to{opacity:1} }
@keyframes modalPop   { 0%{opacity:0;transform:translate(-50%,-50%) scale(.86)} 70%{transform:translate(-50%,-50%) scale(1.03)} 100%{opacity:1;transform:translate(-50%,-50%) scale(1)} }
@keyframes modalShake { 0%,100%{transform:translate(-50%,-50%)} 20%{transform:translate(calc(-50% - 7px),-50%)} 40%{transform:translate(calc(-50% + 7px),-50%)} 60%{transform:translate(calc(-50% - 4px),-50%)} 80%{transform:translate(calc(-50% + 4px),-50%)} }
@keyframes modal-ring { to{transform:rotate(360deg)} }

/* ═══════════════════════
   ROOT
═══════════════════════ */
.mgr {
  min-height:100vh; background:var(--bg);
  font-family:var(--ff-body); color:var(--white);
  position:relative; overflow-x:hidden;
}

/* rotating diamond grid */
.mgr::before {
  content:'';
  position:fixed; inset:-60%;
  background-image:
    linear-gradient(rgba(232,201,106,.035) 1px,transparent 1px),
    linear-gradient(90deg,rgba(232,201,106,.035) 1px,transparent 1px);
  background-size:52px 52px;
  animation:grid-spin 50s linear infinite;
  pointer-events:none; z-index:0;
}
/* top radial glow */
.mgr::after {
  content:'';
  position:fixed; top:-25%; left:50%; transform:translateX(-50%);
  width:1000px; height:500px; border-radius:50%;
  background:radial-gradient(ellipse,rgba(232,201,106,.09) 0%,transparent 62%);
  pointer-events:none; z-index:0;
}

/* scanline */
.mgr-scan {
  position:fixed; inset:0; pointer-events:none; z-index:200; overflow:hidden;
}
.mgr-scan::before {
  content:''; position:absolute; left:0; right:0; height:6%;
  background:linear-gradient(180deg,transparent,rgba(232,201,106,.03),transparent);
  animation:scan 10s linear infinite;
}

/* ── BUBBLES ── */
.mgr-bubbles { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
.mgr-bubble  {
  position:absolute; border-radius:50%;
  background:radial-gradient(circle,rgba(232,201,106,.5) 0%,transparent 70%);
  animation:bubble-rise linear infinite;
}

/* ── MUSIC NOTES ── */
.mgr-notes { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
.mgr-note  { position:absolute; bottom:-40px; filter:drop-shadow(0 0 5px currentColor); animation:note-up linear infinite, note-sway ease-in-out infinite; }

/* ── TICKER ── */
.mgr-ticker {
  overflow:hidden; border-bottom:1px solid rgba(232,201,106,.12);
  background:rgba(232,201,106,.03); padding:8px 0;
  white-space:nowrap; position:sticky; top:0; z-index:100;
  backdrop-filter:blur(12px);
}
.mgr-ticker-track { display:inline-flex; gap:52px; animation:ticker 22s linear infinite; }
.mgr-ticker-item  { display:inline-flex; align-items:center; gap:10px; font-size:11px; font-weight:700; letter-spacing:.15em; text-transform:uppercase; color:rgba(232,201,106,.45); }
.mgr-ticker-dot   { width:4px; height:4px; border-radius:50%; background:var(--champ); box-shadow:0 0 6px var(--champ); }

/* ══════════════════
   INNER
══════════════════ */
.mgr-inner   { position:relative; z-index:1; max-width:1500px; margin:0 auto; }
.mgr-content { padding:28px 44px; }

/* ── NAV ── */
.mgr-nav {
  display:flex; align-items:center; justify-content:space-between;
  margin-bottom:36px; gap:20px;
  animation:fadeUp .7s var(--ease) both;
}
.mgr-nav-l { display:flex; align-items:center; gap:18px; }
.mgr-nav-r { display:flex; align-items:center; gap:12px; }

/* crest */
.mgr-crest { position:relative; width:56px; height:56px; flex-shrink:0; }
.mgr-crest-r1 { position:absolute; inset:0;   border-radius:50%; border:1.5px solid rgba(232,201,106,.3);  animation:cog-cw  16s linear infinite; }
.mgr-crest-r2 { position:absolute; inset:6px; border-radius:50%; border:1px dashed rgba(232,201,106,.18); animation:cog-ccw 10s linear infinite; }
.mgr-crest-core {
  position:absolute; inset:12px; border-radius:50%;
  background:linear-gradient(135deg,var(--champ),var(--gold));
  display:grid; place-items:center; font-size:18px;
  box-shadow:0 0 22px rgba(232,201,106,.45);
}
/* crest dot on outer ring */
.mgr-crest-dot {
  position:absolute; width:7px; height:7px; border-radius:50%;
  top:50%; left:-2px; transform:translateY(-50%);
  background:var(--champ); box-shadow:0 0 10px var(--champ),0 0 20px rgba(232,201,106,.4);
}

.mgr-brand-name {
  font-family:var(--ff-serif); font-size:26px; font-weight:700; letter-spacing:.03em; line-height:1;
  background:linear-gradient(135deg,var(--ivory) 0%,var(--champ) 40%,var(--gold) 65%,var(--ivory) 100%);
  background-size:200%;
  -webkit-background-clip:text; -webkit-text-fill-color:transparent;
  background-clip:text; animation:shimmer-champ 5s linear infinite;
}
.mgr-brand-sub { font-size:11px; color:var(--dim2); letter-spacing:.16em; text-transform:uppercase; margin-top:3px; }

.mgr-live {
  display:flex; align-items:center; gap:8px; padding:6px 16px; border-radius:99px;
  background:rgba(68,221,170,.07); border:1px solid rgba(68,221,170,.2);
  font-size:12px; color:var(--green); font-weight:700; letter-spacing:.08em;
}
.mgr-live-dot { width:7px; height:7px; border-radius:50%; background:var(--green); box-shadow:0 0 9px var(--green),0 0 18px rgba(68,221,170,.3); animation:blink 1.2s ease-in-out infinite; }

/* nav EQ */
.mgr-nav-eq { display:flex; align-items:flex-end; gap:2.5px; height:20px; }
.mgr-nav-eq-b { width:3.5px; border-radius:2px 2px 0 0; background:linear-gradient(to top,var(--champ),var(--ivory)); box-shadow:0 0 5px rgba(232,201,106,.4); }
.mgr-nav-eq-b:nth-child(1){--h:8px; animation:eq-c .55s ease-in-out infinite}
.mgr-nav-eq-b:nth-child(2){--h:18px;animation:eq-c .7s .1s ease-in-out infinite}
.mgr-nav-eq-b:nth-child(3){--h:12px;animation:eq-c .5s .2s ease-in-out infinite}
.mgr-nav-eq-b:nth-child(4){--h:20px;animation:eq-c .8s .05s ease-in-out infinite}
.mgr-nav-eq-b:nth-child(5){--h:14px;animation:eq-c .6s .15s ease-in-out infinite}

/* ── BUTTONS ── */
.btn {
  height:42px; padding:0 20px; border-radius:12px;
  border:1px solid var(--gb); background:var(--glass);
  color:var(--dim2); font-family:var(--ff-body); font-size:14px; font-weight:600;
  cursor:pointer; display:inline-flex; align-items:center; gap:8px;
  transition:all .2s var(--ease);
}
.btn:hover { border-color:rgba(232,201,106,.28); color:var(--white); background:rgba(232,201,106,.07); }
.btn:disabled { opacity:.5; cursor:not-allowed; }

.btn-champ {
  position:relative; padding:1.5px; border:none; border-radius:14px;
  background:linear-gradient(90deg,var(--champ),var(--ivory),var(--gold),var(--champ));
  background-size:400%; animation:border-shine 3s linear infinite; cursor:pointer;
}
.btn-champ-inner {
  display:flex; align-items:center; justify-content:center; gap:8px;
  height:40px; padding:0 22px; border-radius:13px;
  background:linear-gradient(135deg,#080a1c,var(--bg2));
  color:var(--champ); font-family:var(--ff-body); font-size:14px; font-weight:800;
  white-space:nowrap; transition:background .2s; cursor:pointer; border:none;
}
.btn-champ-inner:hover { background:linear-gradient(135deg,var(--navy),#080a1c); }

.btn-danger { border-color:rgba(255,68,102,.2); color:var(--red); background:rgba(255,68,102,.05); }
.btn-danger:hover { border-color:var(--red); background:rgba(255,68,102,.1); color:var(--red); }

/* ── STATS ── */
.mgr-stats {
  display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:32px;
  animation:fadeUp .6s .1s var(--ease) both;
}
.mgr-stat {
  background:var(--bg1); border:1px solid var(--gb); border-radius:20px; padding:22px 24px;
  display:flex; gap:16px; align-items:center;
  position:relative; overflow:hidden;
  transition:transform .2s, border-color .2s;
  animation:card-in .5s var(--ease) both;
}
.mgr-stat:nth-child(1){animation-delay:.1s}
.mgr-stat:nth-child(2){animation-delay:.18s}
.mgr-stat:nth-child(3){animation-delay:.26s}
.mgr-stat:nth-child(4){animation-delay:.34s}
.mgr-stat:hover { transform:translateY(-3px); border-color:rgba(232,201,106,.22); box-shadow:0 8px 28px rgba(0,0,0,.5); }
.mgr-stat::before { content:''; position:absolute; top:0; left:0; right:0; height:2px; background:linear-gradient(90deg,var(--champ),var(--ivory),var(--gold),var(--ivory),var(--champ)); background-size:300%; animation:hot-wire 4s linear infinite; }
.mgr-stat::after  { content:''; position:absolute; top:-20%; right:-10%; width:80px; height:80px; border-radius:50%; background:radial-gradient(circle,rgba(232,201,106,.07) 0%,transparent 65%); pointer-events:none; }

/* cog stat icon */
.mgr-stat-cog { position:relative; width:52px; height:52px; flex-shrink:0; }
.mgr-stat-cog-r1 { position:absolute; inset:0;   border-radius:50%; border:1.5px solid rgba(232,201,106,.22); animation:cog-cw  12s linear infinite; }
.mgr-stat-cog-r2 { position:absolute; inset:-5px;border-radius:50%; border:1px dashed rgba(232,201,106,.1);  animation:cog-ccw 8s  linear infinite; }
.mgr-stat-cog-core { position:absolute; inset:10px; border-radius:50%; display:grid; place-items:center; font-size:18px; }
.mgr-stat-cog-core.c { background:rgba(232,201,106,.1); border:1px solid rgba(232,201,106,.18); }
.mgr-stat-cog-core.g { background:rgba(68,221,170,.1);  border:1px solid rgba(68,221,170,.18); }
.mgr-stat-cog-core.b { background:rgba(68,136,255,.1);  border:1px solid rgba(68,136,255,.18); }
.mgr-stat-cog-core.r { background:rgba(255,68,102,.1);  border:1px solid rgba(255,68,102,.18); }

.mgr-stat-val { font-family:var(--ff-serif); font-size:40px; font-weight:700; letter-spacing:-.02em; line-height:1; animation:stat-pop .6s var(--ease) both; }
.mgr-stat-val.c { color:var(--champ); } .mgr-stat-val.g { color:var(--green); }
.mgr-stat-val.b { color:var(--blue);  } .mgr-stat-val.r { color:var(--red); }
.mgr-stat-lbl { font-size:10px; color:var(--dim2); text-transform:uppercase; letter-spacing:.14em; font-weight:700; margin-top:4px; }

/* ── TABS ── */
.mgr-tabs {
  display:flex; gap:4px; background:var(--bg1); border:1px solid var(--gb);
  border-radius:16px; padding:5px; width:fit-content; margin-bottom:28px;
  animation:fadeUp .6s .15s var(--ease) both;
}
.mgr-tab {
  height:38px; padding:0 24px; border-radius:12px; border:none;
  background:transparent; color:var(--dim2); font-family:var(--ff-body);
  font-size:14px; font-weight:700; cursor:pointer; transition:all .2s var(--ease);
}
.mgr-tab.on {
  background:linear-gradient(135deg,var(--navy),#0c1130);
  color:var(--champ); box-shadow:0 0 20px rgba(232,201,106,.15);
  border:1px solid rgba(232,201,106,.2);
}
.mgr-tab:not(.on):hover { color:var(--white); background:rgba(232,201,106,.05); }

/* ── LAYOUT ── */
.mgr-grid { display:grid; grid-template-columns:400px 1fr; gap:24px; align-items:start; animation:fadeUp .6s .2s var(--ease) both; }
.mgr-wide { max-width:980px; animation:fadeUp .6s .2s var(--ease) both; }

/* ── PANELS ── */
.panel {
  background:var(--bg1); border-radius:24px; overflow:hidden;
  border:1px solid var(--gb); position:relative;
}
.panel::before { content:''; position:absolute; top:0; left:0; right:0; height:2px; background:linear-gradient(90deg,transparent,rgba(232,201,106,.35),transparent); }

.ph {
  padding:22px 28px; border-bottom:1px solid var(--gb);
  background:linear-gradient(135deg,var(--bg2),var(--bg1));
  display:flex; justify-content:space-between; align-items:center;
}
.ph-l  { display:flex; align-items:center; gap:12px; }
.ph-ic { width:34px; height:34px; border-radius:10px; display:grid; place-items:center; font-size:15px; }
.ph-ic.c { background:rgba(232,201,106,.1); border:1px solid rgba(232,201,106,.18); }
.ph-ic.b { background:rgba(68,136,255,.1);  border:1px solid rgba(68,136,255,.15); }
.ph-ic.a { background:rgba(232,201,106,.07);border:1px solid rgba(232,201,106,.12); }
.ph h2   { font-family:var(--ff-serif); font-size:20px; font-weight:700; letter-spacing:.02em; }
.ph small{ font-size:13px; color:var(--dim2); margin-top:2px; display:block; }
.ph-badge{ padding:3px 12px; border-radius:99px; font-size:12px; font-weight:700; background:var(--bg2); color:var(--dim2); border:1px solid var(--gb); }
.pb { padding:28px; }

/* ── FORM ── */
.form { display:grid; gap:16px; }
.frow { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
.field { display:grid; gap:8px; }
.field label { font-size:11px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--dim2); }
.field input, .field select {
  width:100%; height:48px; background:var(--bg2);
  border:1px solid rgba(255,255,255,.07); border-radius:13px;
  padding:0 16px; font-family:var(--ff-body); font-size:14px; color:var(--white);
  transition:border-color .2s, box-shadow .2s;
}
.field input::placeholder { color:var(--dim2); }
.field select option { background:var(--bg2); }
.field input:focus, .field select:focus { outline:none; border-color:var(--champ); box-shadow:0 0 0 3px rgba(232,201,106,.1); }
.fcheck { display:flex; align-items:center; gap:10px; font-size:14px; color:var(--dim2); cursor:pointer; }
.fcheck input[type=checkbox] { width:18px; height:18px; accent-color:var(--champ); }
.faction { display:flex; gap:10px; margin-top:4px; }

/* ── EVENT LIST ── */
.ev-list { display:grid; gap:14px; max-height:76vh; overflow-y:auto; padding-right:4px; }
.ev-list::-webkit-scrollbar { width:3px; }
.ev-list::-webkit-scrollbar-thumb { background:rgba(232,201,106,.2); border-radius:2px; }

.ev-empty { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:52px 20px; gap:14px; color:var(--dim2); font-size:15px; text-align:center; }

.evc {
  background:var(--bg2); border:1px solid rgba(255,255,255,.06);
  border-radius:18px; padding:20px 22px;
  transition:border-color .2s, transform .2s, box-shadow .2s;
  animation:slideIn .3s var(--ease) both;
  position:relative; overflow:hidden;
}
.evc::before { content:''; position:absolute; top:0; left:0; right:0; height:1px; background:linear-gradient(90deg,transparent,rgba(232,201,106,.18),transparent); }
.evc:hover { border-color:rgba(232,201,106,.22); transform:translateY(-2px); box-shadow:0 8px 32px rgba(0,0,0,.5); }
.evc.editing { border-color:rgba(232,201,106,.42); background:linear-gradient(135deg,rgba(232,201,106,.04),var(--bg2)); box-shadow:0 0 32px rgba(232,201,106,.08); }

.evc-top { display:flex; justify-content:space-between; align-items:flex-start; gap:14px; margin-bottom:14px; }
.evc-info h3 { font-family:var(--ff-serif); font-size:19px; font-weight:700; letter-spacing:.02em; margin-bottom:8px; }
.evc-meta { display:grid; gap:3px; font-size:13px; color:var(--dim2); }
.evc-meta a { color:var(--champ); text-decoration:none; font-weight:700; }
.evc-meta a:hover { text-decoration:underline; }
.evc-right { display:flex; flex-direction:column; align-items:flex-end; gap:10px; flex-shrink:0; }

.pill { display:inline-flex; align-items:center; gap:6px; padding:4px 12px; border-radius:99px; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.08em; }
.pill.on  { background:rgba(68,221,170,.1); color:var(--green); border:1px solid rgba(68,221,170,.25); }
.pill.off { background:rgba(255,68,102,.1); color:var(--red);   border:1px solid rgba(255,68,102,.2); }
.pill-dot { width:6px; height:6px; border-radius:50%; background:currentColor; animation:blink 1.2s ease-in-out infinite; }

.evc-qr      { width:80px; height:80px; border-radius:10px; border:1px solid var(--gb); object-fit:cover; }
.evc-actions { display:flex; gap:8px; flex-wrap:wrap; }

/* ── DJ ROW ── */
.dj-form-row { display:grid; grid-template-columns:1fr 1fr 1fr auto; gap:14px; align-items:end; margin-bottom:24px; }
.dj-list { display:grid; gap:10px; }
.dj-row {
  background:var(--bg2); border:1px solid var(--gb); border-radius:16px;
  padding:16px 20px; display:flex; justify-content:space-between; align-items:center; gap:14px;
  transition:border-color .2s, transform .2s;
  animation:slideIn .3s var(--ease) both;
  position:relative; overflow:hidden;
}
.dj-row::before { content:''; position:absolute; top:0; left:0; right:0; height:1px; background:linear-gradient(90deg,transparent,rgba(232,201,106,.14),transparent); }
.dj-row:hover { border-color:rgba(232,201,106,.22); transform:translateY(-2px); box-shadow:0 6px 20px rgba(0,0,0,.4); }
.dj-row-left { display:flex; align-items:center; gap:14px; }
.dj-row-avatar {
  width:40px; height:40px; border-radius:12px; flex-shrink:0;
  background:linear-gradient(135deg,var(--navy),var(--bg3));
  border:1px solid rgba(232,201,106,.2);
  display:grid; place-items:center; font-size:18px;
}
.dj-row-name { font-family:var(--ff-serif); font-size:17px; font-weight:700; }
.dj-row-meta { font-size:13px; color:var(--dim2); margin-top:2px; }
.dj-empty    { color:var(--dim2); text-align:center; padding:32px 0; font-size:14px; }

/* ── MODAL ── */
.modal-bd {
  position:fixed; inset:0; z-index:1000; background:rgba(0,0,0,.85);
  backdrop-filter:blur(10px); animation:backdropIn .2s var(--ease);
}
.modal {
  position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); z-index:1001;
  width:min(480px,90vw); background:var(--bg1); border-radius:28px;
  border:1px solid rgba(255,68,102,.22);
  box-shadow:0 0 0 1px rgba(255,68,102,.08),0 50px 100px rgba(0,0,0,.85);
  animation:modalPop .4s var(--ease) both; overflow:hidden;
}
.modal.shake { animation:modalShake .35s var(--ease); }
.modal::before { content:''; display:block; height:2px; background:linear-gradient(90deg,transparent,var(--red),transparent); }

.modal-body { padding:36px 36px 24px; display:flex; flex-direction:column; align-items:center; text-align:center; gap:16px; }
.modal-cog  { position:relative; width:74px; height:74px; display:grid; place-items:center; }
.modal-cog-r1 { position:absolute; inset:0;   border-radius:50%; border:1.5px solid rgba(255,68,102,.22); animation:modal-ring 10s linear infinite; }
.modal-cog-r2 { position:absolute; inset:-6px;border-radius:50%; border:1px dashed rgba(255,68,102,.12); animation:modal-ring 6s linear infinite reverse; }
.modal-cog-core { width:52px; height:52px; border-radius:50%; background:rgba(255,68,102,.08); border:1px solid rgba(255,68,102,.22); display:grid; place-items:center; font-size:24px; }
.modal-title  { font-family:var(--ff-serif); font-size:1.6rem; font-weight:700; letter-spacing:.01em; }
.modal-msg    { font-size:15px; color:var(--dim2); line-height:1.65; max-width:34ch; }
.modal-target { display:inline-flex; align-items:center; gap:8px; padding:8px 18px; background:rgba(255,68,102,.06); border:1px solid rgba(255,68,102,.15); border-radius:10px; font-size:14px; font-weight:700; color:var(--red); }

.modal-footer  { padding:0 28px 28px; display:grid; grid-template-columns:1fr 1fr; gap:12px; }
.modal-cancel  { height:48px; border-radius:14px; border:1px solid var(--gb); background:var(--glass); color:var(--dim2); font-family:var(--ff-body); font-size:15px; font-weight:700; cursor:pointer; transition:all .2s var(--ease); }
.modal-cancel:hover { border-color:rgba(255,255,255,.14); color:var(--white); background:rgba(255,255,255,.05); }
.modal-confirm { height:48px; border-radius:14px; border:1px solid rgba(255,68,102,.3); background:linear-gradient(135deg,#4a0c16,#2a060e); color:var(--red); font-family:var(--ff-body); font-size:15px; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px; transition:all .2s var(--ease); }
.modal-confirm:hover { background:linear-gradient(135deg,#6a1020,#3a0810); box-shadow:0 0 28px rgba(255,68,102,.25); color:#ff7788; transform:translateY(-1px); }

@media(max-width:1280px){ .mgr-stats{grid-template-columns:repeat(2,1fr);} .mgr-grid{grid-template-columns:1fr;} }
@media(max-width:768px) { .mgr-content{padding:24px 22px;} .frow{grid-template-columns:1fr;} .dj-form-row{grid-template-columns:1fr;} }
@media(max-width:480px) { .mgr-stats{grid-template-columns:1fr;} .evc-top{flex-direction:column;} }
`;

// ── Confirm Modal ─────────────────────────────────────────────
function ConfirmModal({isOpen,title,message,target,targetIcon,confirmLabel='Delete',shaking,onConfirm,onCancel}) {
  if (!isOpen) return null;
  return (
    <>
      <div className="modal-bd" onClick={onCancel}/>
      <div className={`modal${shaking?' shake':''}`}>
        <div className="modal-body">
          <div className="modal-cog">
            <div className="modal-cog-r1"/>
            <div className="modal-cog-r2"/>
            <div className="modal-cog-core">{targetIcon||'🗑️'}</div>
          </div>
          <div className="modal-title">{title}</div>
          <div className="modal-msg">{message}</div>
          {target && <div className="modal-target"><span>⚠</span>{target}</div>}
        </div>
        <div className="modal-footer">
          <button className="modal-cancel"  onClick={onCancel}>Cancel</button>
          <button className="modal-confirm" onClick={onConfirm}><span>🗑</span>{confirmLabel}</button>
        </div>
      </div>
    </>
  );
}

// ── Bubbles ───────────────────────────────────────────────────
const BUBBLES = Array.from({length:22}, (_,i) => ({
  left:  Math.round(2+i*4.4),
  size:  Math.round(2+(i%5)),
  dur:   Math.round(9+i*.8),
  delay: Math.round(i*.65),
}));

// ── Notes ─────────────────────────────────────────────────────
const MGR_NOTES = [
  {l:8,  n:'♪',  color:'rgba(232,201,106,.65)', dur:12,delay:0, size:17,sw:3.5},
  {l:20, n:'♫',  color:'rgba(245,166,35,.6)',   dur:15,delay:3, size:20,sw:4},
  {l:34, n:'🎵', color:'rgba(232,201,106,.55)', dur:11,delay:7, size:16,sw:3},
  {l:48, n:'♩',  color:'rgba(245,166,35,.55)',  dur:14,delay:1, size:21,sw:4.5},
  {l:62, n:'♬',  color:'rgba(232,201,106,.6)',  dur:10,delay:9, size:18,sw:3.5},
  {l:76, n:'♫',  color:'rgba(245,166,35,.5)',   dur:16,delay:4, size:19,sw:4},
  {l:89, n:'🎶', color:'rgba(232,201,106,.55)', dur:12,delay:2, size:17,sw:3},
];

// ── Ticker ────────────────────────────────────────────────────
const MGR_TICKER = [
  '👑 MANAGER PANEL','📅 EVENT CONTROL','🎧 DJ MANAGEMENT','📊 LIVE STATS',
  '🎛️ FULL CONTROL','🔑 ADMIN ACCESS','🌟 PREMIUM SUITE','🎪 EVENT HQ',
  '👑 MANAGER PANEL','📅 EVENT CONTROL','🎧 DJ MANAGEMENT','📊 LIVE STATS',
  '🎛️ FULL CONTROL','🔑 ADMIN ACCESS','🌟 PREMIUM SUITE','🎪 EVENT HQ',
];

export default function ManagerDashboard() {
  const {user, logout} = useAuth();
  const navigate       = useNavigate();

  const [events,       setEvents]       = useState([]);
  const [djs,          setDjs]          = useState([]);
  const [form,         setForm]         = useState(emptyForm);
  const [editingToken, setEditingToken] = useState('');
  const [loading,      setLoading]      = useState(false);
  const [djForm,       setDjForm]       = useState({username:'',password:'',event_token:''});
  const [djLoading,    setDjLoading]    = useState(false);
  const [tab,          setTab]          = useState('events');
  const [modal,        setModal]        = useState({open:false,title:'',message:'',target:'',targetIcon:'',confirmLabel:'Delete',shaking:false,onConfirm:null});

  const openModal  = cfg => setModal(m => ({...m,open:true,shaking:false,...cfg}));
  const closeModal = ()  => setModal(m => ({...m,open:false,shaking:false}));
  const shakeModal = ()  => { setModal(m=>({...m,shaking:true})); setTimeout(()=>setModal(m=>({...m,shaking:false})),400); };

  const selectedEvent = useMemo(() => events.find(e => e.event_token===editingToken)||null, [events,editingToken]);
  const activeCount   = useMemo(() => events.filter(e => e.is_active).length, [events]);
  const assignedCount = useMemo(() => events.filter(e => e.assigned_dj).length, [events]);

  const loadAll = async () => {
    const [ev,dj] = await Promise.allSettled([api.get('/my-events/'),api.get('/djs/')]);
    if (ev.status==='fulfilled') setEvents(ev.value.data||[]);
    if (dj.status==='fulfilled') setDjs(dj.value.data||[]); else setDjs([]);
  };

  useEffect(() => {
    if (!user?.role) return;
    if (user.role !== 'MANAGER') { navigate('/dj/dashboard'); return; }
    loadAll().catch(() => {});
  }, [user?.role, navigate]);

  const resetForm = () => { setEditingToken(''); setForm(emptyForm); };
  const startEdit = ev => {
    setEditingToken(ev.event_token);
    setForm({name:ev.name||'',event_type:ev.event_type||'',postal_code:ev.postal_code||'',event_date:toInputDateTime(ev.event_date),is_active:Boolean(ev.is_active)});
    setTab('events');
  };

  const onSubmit = async e => {
    e.preventDefault(); setLoading(true);
    const payload = {...form, event_date:form.event_date?new Date(form.event_date).toISOString():null};
    try {
      if (editingToken) await api.patch(`/events/${editingToken}/update/`,payload);
      else              await api.post('/events/create/',payload);
      await loadAll(); resetForm();
    } catch(err) { console.error(err?.response?.data?.error||'Failed'); }
    finally { setLoading(false); }
  };

  const onDelete = (token,name) => openModal({
    title:'Delete Event', targetIcon:'📅', confirmLabel:'Yes, Delete Event',
    message:'This will permanently remove the event and all its song requests. This cannot be undone.',
    target: name,
    onConfirm: async () => {
      closeModal();
      await api.delete(`/events/${token}/delete/`);
      await loadAll();
      if (editingToken===token) resetForm();
    },
  });

  const onCreateDj = async e => {
    e.preventDefault();
    if (!djForm.username||!djForm.password) return;
    setDjLoading(true);
    try { await api.post('/djs/create/',djForm); setDjForm({username:'',password:'',event_token:''}); await loadAll(); }
    catch(err) { console.error(err?.response?.data?.error||'Failed'); }
    finally { setDjLoading(false); }
  };

  const onDeleteDj = (id,name) => openModal({
    title:'Remove DJ Account', targetIcon:'🎧', confirmLabel:'Yes, Remove DJ',
    message:'This DJ account will be permanently deleted and removed from all events.',
    target: name,
    onConfirm: async () => {
      closeModal();
      try { await api.delete(`/djs/${id}/delete/`); await loadAll(); }
      catch(err) { console.error(err?.response?.data?.error||'Failed'); }
    },
  });

  return (
    <>
      <style>{CSS}</style>

      <ConfirmModal
        isOpen={modal.open} title={modal.title} message={modal.message}
        target={modal.target} targetIcon={modal.targetIcon}
        confirmLabel={modal.confirmLabel} shaking={modal.shaking}
        onCancel={() => { shakeModal(); setTimeout(closeModal,380); }}
        onConfirm={modal.onConfirm}
      />

      <div className="mgr">
        <div className="mgr-scan" aria-hidden="true"/>

        {/* Bubbles */}
        <div className="mgr-bubbles" aria-hidden="true">
          {BUBBLES.map((b,i) => (
            <div key={i} className="mgr-bubble" style={{
              left:`${b.left}%`, bottom:0, width:b.size, height:b.size,
              animationDuration:`${b.dur}s`, animationDelay:`${b.delay}s`,
            }}/>
          ))}
        </div>

        {/* Notes */}
        <div className="mgr-notes" aria-hidden="true">
          {MGR_NOTES.map((n,i) => (
            <span key={i} className="mgr-note" style={{
              left:`${n.l}%`, fontSize:n.size, color:n.color,
              animationDuration:`${n.dur}s, ${n.sw}s`,
              animationDelay:`${n.delay}s, ${n.delay*.5}s`,
            }}>{n.n}</span>
          ))}
        </div>

        <div className="mgr-inner">
          {/* TICKER */}
          <div className="mgr-ticker">
            <div className="mgr-ticker-track">
              {MGR_TICKER.map((item,i) => (
                <span key={i} className="mgr-ticker-item">
                  <span className="mgr-ticker-dot"/>{item}
                </span>
              ))}
            </div>
          </div>

          <div className="mgr-content">
            {/* NAV */}
            <nav className="mgr-nav">
              <div className="mgr-nav-l">
                <div className="mgr-crest">
                  <div className="mgr-crest-r1"><div className="mgr-crest-dot"/></div>
                  <div className="mgr-crest-r2"/>
                  <div className="mgr-crest-core">🎛️</div>
                </div>
                <div>
                  <div className="mgr-brand-name">NightQueue Manager</div>
                  <div className="mgr-brand-sub">Event Control · {user?.username}</div>
                </div>
                <div className="mgr-live"><div className="mgr-live-dot"/>Live</div>
              </div>
              <div className="mgr-nav-r">
                <div className="mgr-nav-eq">
                  {[1,2,3,4,5].map(i => <div key={i} className="mgr-nav-eq-b"/>)}
                </div>
                <button className="btn btn-danger" onClick={() => { logout(); navigate('/dj/login'); }}>Sign Out</button>
              </div>
            </nav>

            {/* STATS */}
            <div className="mgr-stats">
              {[
                {icon:'📅',val:events.length, lbl:'Total Events',  vc:'c',cc:'c'},
                {icon:'✅',val:activeCount,   lbl:'Active Events', vc:'g',cc:'g'},
                {icon:'🎧',val:djs.length,    lbl:'DJ Accounts',   vc:'b',cc:'b'},
                {icon:'🔗',val:assignedCount, lbl:'Assigned DJs',  vc:'r',cc:'r'},
              ].map(({icon,val,lbl,vc,cc}) => (
                <div className="mgr-stat" key={lbl}>
                  <div className="mgr-stat-cog">
                    <div className="mgr-stat-cog-r1"/>
                    <div className="mgr-stat-cog-r2"/>
                    <div className={`mgr-stat-cog-core ${cc}`}>{icon}</div>
                  </div>
                  <div>
                    <div className={`mgr-stat-val ${vc}`}>{val}</div>
                    <div className="mgr-stat-lbl">{lbl}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* TABS */}
            <div className="mgr-tabs">
              <button className={`mgr-tab${tab==='events'?' on':''}`} onClick={() => setTab('events')}>📅 Events</button>
              <button className={`mgr-tab${tab==='djs'?' on':''}`}    onClick={() => setTab('djs')}>🎧 DJ Accounts</button>
            </div>

            {/* EVENTS TAB */}
            {tab==='events' && (
              <div className="mgr-grid">
                {/* FORM */}
                <div className="panel">
                  <div className="ph">
                    <div className="ph-l">
                      <div className="ph-ic c">✏️</div>
                      <div>
                        <h2>{editingToken ? 'Update Event' : 'Create Event'}</h2>
                        {editingToken && <small>Editing: {selectedEvent?.name}</small>}
                      </div>
                    </div>
                  </div>
                  <div className="pb">
                    <form className="form" onSubmit={onSubmit}>
                      <div className="frow">
                        <div className="field"><label>Event Name</label><input required placeholder="Midnight Gala" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
                        <div className="field"><label>Event Type</label><input required placeholder="Wedding, Gala, Club…" value={form.event_type} onChange={e=>setForm({...form,event_type:e.target.value})}/></div>
                      </div>
                      <div className="frow">
                        <div className="field"><label>Postal Code</label><input required placeholder="10001" value={form.postal_code} onChange={e=>setForm({...form,postal_code:e.target.value})}/></div>
                        <div className="field"><label>Date & Time</label><input type="datetime-local" required value={form.event_date} onChange={e=>setForm({...form,event_date:e.target.value})}/></div>
                      </div>
                      <label className="fcheck">
                        <input type="checkbox" checked={form.is_active} onChange={e=>setForm({...form,is_active:e.target.checked})}/>
                        Event is active
                      </label>
                      <div className="faction">
                        <div className="btn-champ">
                          <button className="btn-champ-inner" type="submit" disabled={loading}>
                            {loading ? 'Saving…' : editingToken ? 'Save Changes' : '+ Create Event'}
                          </button>
                        </div>
                        {editingToken && <button className="btn" type="button" onClick={resetForm}>Cancel</button>}
                      </div>
                    </form>
                  </div>
                </div>

                {/* EVENT LIST */}
                <div className="panel">
                  <div className="ph">
                    <div className="ph-l">
                      <div className="ph-ic b">📋</div>
                      <h2>Your Events</h2>
                    </div>
                    <span className="ph-badge">{events.length} total</span>
                  </div>
                  <div className="pb">
                    <div className="ev-list">
                      {events.length === 0
                        ? <div className="ev-empty"><span style={{fontSize:44,opacity:.2}}>📅</span>No events yet — create your first</div>
                        : events.map(ev => {
                            const qrUrl = `${baseApi}/events/${ev.event_token}/qr/`;
                            return (
                              <div className={`evc${editingToken===ev.event_token?' editing':''}`} key={ev.id}>
                                <div className="evc-top">
                                  <div className="evc-info">
                                    <h3>{ev.name}</h3>
                                    <div className="evc-meta">
                                      <span>🎭 {ev.event_type}</span>
                                      <span>📅 {new Date(ev.event_date).toLocaleString()}</span>
                                      <span>📮 {ev.postal_code}</span>
                                      <span>🎧 {ev.assigned_dj_username||'Unassigned'}</span>
                                      <span>🔗 <a href={ev.event_url} target="_blank" rel="noreferrer">Guest Page</a></span>
                                    </div>
                                  </div>
                                  <div className="evc-right">
                                    <span className={`pill ${ev.is_active?'on':'off'}`}>
                                      <span className="pill-dot"/>{ev.is_active?'Active':'Inactive'}
                                    </span>
                                    <div style={{textAlign:'center'}}>
                                      <img className="evc-qr" src={qrUrl} alt={`QR ${ev.name}`}/>
                                      <div style={{marginTop:6}}>
                                        <a href={qrUrl} target="_blank" rel="noreferrer" style={{color:'var(--champ)',fontSize:12,fontWeight:700,textDecoration:'none'}}>Open QR</a>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="evc-actions">
                                  <button className="btn" onClick={() => startEdit(ev)}>✏️ Edit</button>
                                  <button className="btn btn-danger" onClick={() => onDelete(ev.event_token,ev.name)}>🗑 Delete</button>
                                  <button className="btn" onClick={() => navigate(`/event/${ev.event_token}`)}>👁 Guest Page</button>
                                </div>
                              </div>
                            );
                          })
                      }
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* DJS TAB */}
            {tab==='djs' && (
              <div className="mgr-wide">
                <div className="panel">
                  <div className="ph">
                    <div className="ph-l">
                      <div className="ph-ic a">🎧</div>
                      <div>
                        <h2>DJ Accounts</h2>
                        <small>Create and manage DJ logins with event assignments</small>
                      </div>
                    </div>
                  </div>
                  <div className="pb">
                    <form className="dj-form-row" onSubmit={onCreateDj}>
                      <div className="field"><label>Username</label><input value={djForm.username} onChange={e=>setDjForm({...djForm,username:e.target.value})} placeholder="dj_username" required/></div>
                      <div className="field"><label>Password</label><input type="password" value={djForm.password} onChange={e=>setDjForm({...djForm,password:e.target.value})} placeholder="min 6 chars" required/></div>
                      <div className="field">
                        <label>Assign Event</label>
                        <select value={djForm.event_token} onChange={e=>setDjForm({...djForm,event_token:e.target.value})}>
                          <option value="">No assignment</option>
                          {events.map(ev => (
                            <option key={ev.event_token} value={ev.event_token} disabled={Boolean(ev.assigned_dj)}>
                              {ev.name}{ev.assigned_dj?' (assigned)':''}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="btn-champ" style={{alignSelf:'end'}}>
                        <button className="btn-champ-inner" type="submit" disabled={djLoading}>{djLoading?'…':'+ Add DJ'}</button>
                      </div>
                    </form>
                    <div className="dj-list">
                      {djs.length === 0
                        ? <div className="dj-empty">No DJs yet — add your first one above.</div>
                        : djs.map(dj => (
                          <div className="dj-row" key={dj.id}>
                            <div className="dj-row-left">
                              <div className="dj-row-avatar">🎧</div>
                              <div>
                                <div className="dj-row-name">{dj.username}</div>
                                <div className="dj-row-meta">Active: {dj.active_events} · Total: {dj.total_events}</div>
                              </div>
                            </div>
                            <button className="btn btn-danger" onClick={() => onDeleteDj(dj.id,dj.username)}>Remove</button>
                          </div>
                        ))
                      }
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
}




// import { useEffect, useMemo, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import api from '../services/api';
// import { useAuth } from '../context/AuthContext';

// const baseApi = (api.defaults.baseURL||'').replace(/\/$/,'');
// const emptyForm = { name:'', event_type:'', postal_code:'', event_date:'', is_active:true };

// function toInputDateTime(v) {
//   if (!v) return '';
//   const d = new Date(v);
//   if (isNaN(d)) return '';
//   const p = n => String(n).padStart(2,'0');
//   return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
// }

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Cabinet+Grotesk:wght@400;500;700;800&display=swap');

// *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}

// :root{
//   --bg:#080810; --bg1:#0e0e1a; --bg2:#13131f; --bg3:#191927;
//   --gold:#f0a500; --gold2:#ffcb47; --gold3:#7a5200;
//   --white:#f0eff8; --dim:#6a6880; --dim2:#9997b0;
//   --red:#ff5566; --green:#2ecc71; --blue:#4d9fff;
//   --glass:rgba(255,255,255,.04); --glass-b:rgba(255,255,255,.08);
//   --ff-serif:'Playfair Display',serif;
//   --ff-sans:'Cabinet Grotesk',sans-serif;
//   --ease:cubic-bezier(.16,1,.3,1);
// }

// @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
// @keyframes blink{0%,100%{opacity:1;box-shadow:0 0 8px var(--gold)}50%{opacity:.3;box-shadow:none}}
// @keyframes borderFlow{0%{background-position:0% 50%}100%{background-position:200% 50%}}
// @keyframes slideIn{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:translateX(0)}}
// @keyframes orb{0%,100%{transform:translate(0,0)}50%{transform:translate(-40px,30px)}}

// /* ROOT */
// .mgr{
//   min-height:100vh; background:var(--bg);
//   font-family:var(--ff-sans); color:var(--white);
//   position:relative; overflow-x:hidden;
// }

// /* grid texture */
// .mgr::before{
//   content:''; position:fixed; inset:0;
//   background-image:
//     linear-gradient(rgba(240,165,0,.025) 1px,transparent 1px),
//     linear-gradient(90deg,rgba(240,165,0,.025) 1px,transparent 1px);
//   background-size:60px 60px;
//   pointer-events:none; z-index:0;
// }
// /* ambient orb */
// .mgr::after{
//   content:''; position:fixed; bottom:-30%; right:-15%;
//   width:700px; height:700px; border-radius:50%;
//   background:radial-gradient(circle,rgba(240,165,0,.07) 0%,transparent 65%);
//   pointer-events:none; z-index:0;
//   animation:orb 20s ease-in-out infinite;
// }

// .mgr-inner{ position:relative; z-index:1; max-width:1500px; margin:0 auto; padding:32px 40px; }

// /* ── NAV ── */
// .mgr-nav{
//   display:flex; justify-content:space-between; align-items:center;
//   margin-bottom:40px;
//   animation:fadeUp .6s var(--ease) both;
// }
// .mgr-nav-l{ display:flex; align-items:center; gap:16px; }
// .mgr-logo{
//   width:46px; height:46px; border-radius:12px;
//   background:linear-gradient(135deg,var(--gold),var(--gold3));
//   display:grid; place-items:center; font-size:22px;
//   box-shadow:0 0 24px rgba(240,165,0,.35);
// }
// .mgr-brand h1{
//   font-family:var(--ff-serif); font-size:22px; font-weight:700; letter-spacing:-.02em;
// }
// .mgr-brand small{ font-size:12px; color:var(--dim2); }

// /* ── BUTTONS ── */
// .btn{
//   height:42px; border-radius:12px; border:1px solid var(--glass-b);
//   background:var(--glass); color:var(--dim2); padding:0 20px;
//   font-family:var(--ff-sans); font-size:14px; font-weight:600;
//   cursor:pointer; display:inline-flex; align-items:center; gap:8px;
//   backdrop-filter:blur(8px);
//   transition:all .2s var(--ease);
// }
// .btn:hover{ border-color:rgba(240,165,0,.3); color:var(--white); background:rgba(240,165,0,.06); }
// .btn:disabled{ opacity:.5; cursor:not-allowed; }

// .btn-gold{
//   position:relative; padding:1px; border:none; border-radius:13px;
//   background:linear-gradient(90deg,var(--gold),var(--gold2),#fff8e1,var(--gold));
//   background-size:300%; animation:borderFlow 3s linear infinite;
// }
// .btn-gold-inner{
//   display:flex; align-items:center; justify-content:center; gap:8px;
//   height:40px; padding:0 20px; border-radius:12px;
//   background:linear-gradient(135deg,#1a1508,var(--bg2));
//   color:var(--gold2); font-family:var(--ff-sans);
//   font-size:14px; font-weight:800; white-space:nowrap;
//   transition:background .2s var(--ease);
//   cursor:pointer;
// }
// .btn-gold-inner:hover{ background:linear-gradient(135deg,var(--gold3),#1a1508); }

// .btn-danger{ border-color:rgba(255,85,102,.2); color:var(--red); background:rgba(255,85,102,.06); }
// .btn-danger:hover{ border-color:var(--red); background:rgba(255,85,102,.12); color:var(--red); }

// /* ── STAT STRIP ── */
// .mgr-stats{
//   display:grid; grid-template-columns:repeat(4,1fr); gap:16px;
//   margin-bottom:36px;
//   animation:fadeUp .6s .1s var(--ease) both;
// }
// .stat{
//   background:var(--bg1); border:1px solid var(--glass-b);
//   border-radius:20px; padding:22px 26px;
//   display:flex; gap:16px; align-items:center;
//   position:relative; overflow:hidden;
//   transition:border-color .25s,transform .2s;
// }
// .stat:hover{ border-color:rgba(240,165,0,.2); transform:translateY(-2px); }
// .stat::after{
//   content:''; position:absolute; top:0; left:0; right:0; height:1px;
//   background:linear-gradient(90deg,transparent,rgba(240,165,0,.35),transparent);
// }
// .stat-orb{
//   width:48px; height:48px; border-radius:14px;
//   display:grid; place-items:center; font-size:20px; flex-shrink:0;
// }
// .stat-orb.g { background:rgba(46,204,113,.1); }
// .stat-orb.a { background:rgba(240,165,0,.1); }
// .stat-orb.r { background:rgba(255,85,102,.1); }
// .stat-orb.b { background:rgba(77,159,255,.1); }
// .stat-val{
//   font-family:var(--ff-serif); font-size:34px; font-weight:900;
//   letter-spacing:-.04em; line-height:1; margin-bottom:4px;
// }
// .stat-val.g{ color:var(--green); }
// .stat-val.a{ color:var(--gold2); }
// .stat-val.r{ color:var(--red); }
// .stat-val.b{ color:var(--blue); }
// .stat-lbl{ font-size:11px; color:var(--dim); text-transform:uppercase; letter-spacing:.1em; font-weight:700; }

// /* ── TABS ── */
// .mgr-tabs{
//   display:flex; gap:4px;
//   background:var(--bg1); border:1px solid var(--glass-b);
//   border-radius:16px; padding:5px; width:fit-content;
//   margin-bottom:28px;
//   animation:fadeUp .6s .15s var(--ease) both;
// }
// .mgr-tab{
//   height:38px; padding:0 22px; border-radius:12px;
//   border:none; background:transparent;
//   color:var(--dim2); font-family:var(--ff-sans);
//   font-size:14px; font-weight:700; cursor:pointer;
//   transition:all .2s var(--ease); letter-spacing:.01em;
// }
// .mgr-tab.on{
//   background:linear-gradient(135deg,var(--gold3),#2a1f00);
//   color:var(--gold2);
//   box-shadow:0 0 20px rgba(240,165,0,.2);
// }
// .mgr-tab:not(.on):hover{ color:var(--white); background:rgba(240,165,0,.06); }

// /* ── LAYOUT ── */
// .mgr-grid{ display:grid; grid-template-columns:400px 1fr; gap:24px; align-items:start; animation:fadeUp .6s .2s var(--ease) both; }
// .mgr-wide{ max-width:960px; animation:fadeUp .6s .2s var(--ease) both; }

// /* ── PANEL ── */
// .panel{
//   background:var(--bg1); border:1px solid var(--glass-b);
//   border-radius:24px; overflow:hidden;
// }
// .ph{
//   padding:22px 28px; border-bottom:1px solid var(--glass-b);
//   background:linear-gradient(135deg,var(--bg2),var(--bg1));
//   display:flex; justify-content:space-between; align-items:center;
//   position:relative;
// }
// .ph::after{
//   content:''; position:absolute; bottom:0; left:0; right:0; height:1px;
//   background:linear-gradient(90deg,transparent,rgba(240,165,0,.25),transparent);
// }
// .ph-l{ display:flex; align-items:center; gap:12px; }
// .ph-icon{
//   width:34px; height:34px; border-radius:10px;
//   display:grid; place-items:center; font-size:15px;
// }
// .ph-icon.g{ background:rgba(240,165,0,.12); }
// .ph-icon.b{ background:rgba(77,159,255,.12); }
// .ph-icon.a{ background:rgba(240,165,0,.1); }

// .ph h2{ font-family:var(--ff-serif); font-size:18px; font-weight:700; }
// .ph small{ font-size:13px; color:var(--dim2); margin-top:2px; display:block; }
// .ph-badge{ padding:3px 12px; border-radius:99px; font-size:12px; font-weight:700; background:var(--bg2); color:var(--dim2); border:1px solid var(--glass-b); }
// .pb{ padding:28px; }

// /* FORM */
// .form{ display:grid; gap:16px; }
// .frow{ display:grid; grid-template-columns:1fr 1fr; gap:16px; }
// .field{ display:grid; gap:8px; }
// .field label{
//   font-size:11px; font-weight:700; letter-spacing:.1em;
//   text-transform:uppercase; color:var(--dim);
// }
// .field input,
// .field select{
//   width:100%; height:48px; background:var(--bg2);
//   border:1px solid rgba(255,255,255,.08); border-radius:13px;
//   padding:0 16px; font-family:var(--ff-sans); font-size:14px; color:var(--white);
//   transition:border-color .2s var(--ease),box-shadow .2s;
// }
// .field input::placeholder{ color:var(--dim); }
// .field select option{ background:var(--bg2); }
// .field input:focus,
// .field select:focus{
//   outline:none; border-color:var(--gold);
//   box-shadow:0 0 0 3px rgba(240,165,0,.12);
// }
// .fcheck{
//   display:flex; align-items:center; gap:10px;
//   font-size:14px; color:var(--dim2); cursor:pointer; user-select:none;
// }
// .fcheck input[type=checkbox]{ width:18px; height:18px; accent-color:var(--gold); }

// .faction{ display:flex; gap:10px; margin-top:4px; }

// /* EVENT CARDS */
// .ev-list{
//   display:grid; gap:14px; max-height:78vh;
//   overflow-y:auto; padding-right:4px;
// }
// .ev-list::-webkit-scrollbar{ width:3px; }
// .ev-list::-webkit-scrollbar-thumb{ background:rgba(240,165,0,.2); border-radius:2px; }

// .ev-empty{
//   display:flex; flex-direction:column; align-items:center;
//   justify-content:center; padding:56px 20px; gap:14px;
//   color:var(--dim); font-size:15px; text-align:center;
// }

// .evc{
//   background:var(--bg2); border:1px solid var(--glass-b);
//   border-radius:18px; padding:20px 22px;
//   transition:border-color .2s var(--ease),transform .2s,box-shadow .2s;
//   animation:slideIn .3s var(--ease) both;
// }
// .evc:hover{ border-color:rgba(240,165,0,.2); transform:translateY(-1px); box-shadow:0 8px 32px rgba(0,0,0,.3); }
// .evc.editing{ border-color:rgba(240,165,0,.5); background:rgba(240,165,0,.03); box-shadow:0 0 32px rgba(240,165,0,.08); }

// .evc-top{
//   display:flex; justify-content:space-between;
//   align-items:flex-start; gap:14px; margin-bottom:16px;
// }
// .evc-info h3{
//   font-family:var(--ff-serif); font-size:17px; font-weight:700;
//   letter-spacing:-.02em; margin-bottom:8px;
// }
// .evc-meta{ display:grid; gap:3px; font-size:13px; color:var(--dim2); }
// .evc-meta a{ color:var(--gold); text-decoration:none; font-weight:600; }
// .evc-meta a:hover{ text-decoration:underline; }

// .evc-right{
//   display:flex; flex-direction:column;
//   align-items:flex-end; gap:10px; flex-shrink:0;
// }

// .pill{
//   display:inline-flex; align-items:center; gap:5px;
//   padding:4px 12px; border-radius:99px;
//   font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.07em;
// }
// .pill.on{ background:rgba(46,204,113,.1); color:var(--green); border:1px solid rgba(46,204,113,.25); }
// .pill.off{ background:rgba(255,85,102,.1); color:var(--red); border:1px solid rgba(255,85,102,.2); }

// .evc-qr{ width:84px; height:84px; border-radius:12px; border:1px solid var(--glass-b); object-fit:cover; }
// .evc-actions{ display:flex; gap:8px; flex-wrap:wrap; }

// /* DJ TABLE */
// .dj-form-row{ display:grid; grid-template-columns:1fr 1fr 1fr auto; gap:14px; align-items:end; margin-bottom:24px; }
// .dj-list{ display:grid; gap:10px; }
// .dj-row{
//   background:var(--bg2); border:1px solid var(--glass-b);
//   border-radius:16px; padding:16px 20px;
//   display:flex; justify-content:space-between; align-items:center; gap:14px;
//   transition:border-color .2s,transform .2s;
//   animation:slideIn .3s var(--ease) both;
// }
// .dj-row:hover{ border-color:rgba(240,165,0,.2); transform:translateY(-1px); }
// .dj-row-name{ font-family:var(--ff-serif); font-size:16px; font-weight:700; }
// .dj-row-meta{ font-size:13px; color:var(--dim2); margin-top:3px; }

// /* RESPONSIVE */
// @media(max-width:1280px){ .mgr-stats{ grid-template-columns:repeat(2,1fr); } .mgr-grid{ grid-template-columns:1fr; } }
// @media(max-width:768px){ .mgr-inner{ padding:24px 20px; } .frow{ grid-template-columns:1fr; } .dj-form-row{ grid-template-columns:1fr; } }
// @media(max-width:480px){ .mgr-stats{ grid-template-columns:1fr; } .evc-top{ flex-direction:column; } }
// `;

// export default function ManagerDashboard() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const [events, setEvents] = useState([]);
//   const [djs, setDjs] = useState([]);
//   const [form, setForm] = useState(emptyForm);
//   const [editingToken, setEditingToken] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [djForm, setDjForm] = useState({ username:'', password:'', event_token:'' });
//   const [djLoading, setDjLoading] = useState(false);
//   const [tab, setTab] = useState('events');

//   const selectedEvent = useMemo(()=>events.find(e=>e.event_token===editingToken)||null,[events,editingToken]);
//   const activeCount = useMemo(()=>events.filter(e=>e.is_active).length,[events]);
//   const assignedCount = useMemo(()=>events.filter(e=>e.assigned_dj).length,[events]);

//   const loadAll = async () => {
//     const [ev,dj] = await Promise.allSettled([api.get('/my-events/'),api.get('/djs/')]);
//     if (ev.status==='fulfilled') setEvents(ev.value.data||[]);
//     if (dj.status==='fulfilled') setDjs(dj.value.data||[]); else setDjs([]);
//   };

//   useEffect(()=>{
//     if (!user?.role) return;
//     if (user.role!=='MANAGER'){ navigate('/dj/dashboard'); return; }
//     loadAll().catch(()=>{});
//   },[user?.role,navigate]);

//   const resetForm = ()=>{ setEditingToken(''); setForm(emptyForm); };

//   const startEdit = ev => {
//     setEditingToken(ev.event_token);
//     setForm({ name:ev.name||'', event_type:ev.event_type||'', postal_code:ev.postal_code||'', event_date:toInputDateTime(ev.event_date), is_active:Boolean(ev.is_active) });
//     setTab('events');
//   };

//   const onSubmit = async e => {
//     e.preventDefault(); setLoading(true);
//     const payload = { ...form, event_date:form.event_date?new Date(form.event_date).toISOString():null };
//     try {
//       if (editingToken) await api.patch(`/events/${editingToken}/update/`,payload);
//       else await api.post('/events/create/',payload);
//       await loadAll(); resetForm();
//     } catch(err){ console.error(err?.response?.data?.error||'Failed'); }
//     finally{ setLoading(false); }
//   };

//   const onDelete = async token => {
//     if (!window.confirm('Delete this event? All song requests will be removed.')) return;
//     await api.delete(`/events/${token}/delete/`);
//     await loadAll(); if (editingToken===token) resetForm();
//   };

//   const onCreateDj = async e => {
//     e.preventDefault(); if (!djForm.username||!djForm.password) return;
//     setDjLoading(true);
//     try { await api.post('/djs/create/',djForm); setDjForm({username:'',password:'',event_token:''}); await loadAll(); }
//     catch(err){ console.error(err?.response?.data?.error||'Failed'); }
//     finally{ setDjLoading(false); }
//   };

//   const onDeleteDj = async (id,name) => {
//     if (!window.confirm(`Remove DJ "${name}"?`)) return;
//     try { await api.delete(`/djs/${id}/delete/`); await loadAll(); }
//     catch(err){ console.error(err?.response?.data?.error||'Failed'); }
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <div className="mgr">
//         <div className="mgr-inner">

//           {/* NAV */}
//           <nav className="mgr-nav">
//             <div className="mgr-nav-l">
//               <div className="mgr-logo">🎛️</div>
//               <div className="mgr-brand">
//                 <h1>Manager Dashboard</h1>
//                 <small>Event Control Center · {user?.username}</small>
//               </div>
//             </div>
//             <button className="btn btn-danger" onClick={()=>{ logout(); navigate('/dj/login'); }}>Sign Out</button>
//           </nav>

//           {/* STATS */}
//           <div className="mgr-stats">
//             {[
//               { orb:'a', val:events.length,  lbl:'Total Events',   vcls:'a' },
//               { orb:'g', val:activeCount,    lbl:'Active Events',  vcls:'g' },
//               { orb:'b', val:djs.length,     lbl:'DJ Accounts',    vcls:'b' },
//               { orb:'r', val:assignedCount,  lbl:'Assigned DJs',   vcls:'r' },
//             ].map(({orb,val,lbl,vcls})=>(
//               <div className="stat" key={lbl}>
//                 <div className={`stat-orb ${orb}`}>
//                   {orb==='a'?'📅':orb==='g'?'✅':orb==='b'?'🎧':'🔗'}
//                 </div>
//                 <div>
//                   <div className={`stat-val ${vcls}`}>{val}</div>
//                   <div className="stat-lbl">{lbl}</div>
//                 </div>
//               </div>
//             ))}
//           </div>

//           {/* TABS */}
//           <div className="mgr-tabs">
//             <button className={`mgr-tab${tab==='events'?' on':''}`} onClick={()=>setTab('events')}>📅 Events</button>
//             <button className={`mgr-tab${tab==='djs'?' on':''}`}    onClick={()=>setTab('djs')}>🎧 DJ Accounts</button>
//           </div>

//           {/* EVENTS */}
//           {tab==='events' && (
//             <div className="mgr-grid">

//               {/* FORM */}
//               <div className="panel">
//                 <div className="ph">
//                   <div className="ph-l">
//                     <div className="ph-icon g">✏️</div>
//                     <div>
//                       <h2>{editingToken?'Update Event':'Create Event'}</h2>
//                       {editingToken && <small>Editing: {selectedEvent?.name}</small>}
//                     </div>
//                   </div>
//                 </div>
//                 <div className="pb">
//                   <form className="form" onSubmit={onSubmit}>
//                     <div className="frow">
//                       <div className="field"><label>Event Name</label><input required placeholder="Summer Night Bash" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
//                       <div className="field"><label>Event Type</label><input required placeholder="Wedding, Club, Festival…" value={form.event_type} onChange={e=>setForm({...form,event_type:e.target.value})}/></div>
//                     </div>
//                     <div className="frow">
//                       <div className="field"><label>Postal Code</label><input required placeholder="10001" value={form.postal_code} onChange={e=>setForm({...form,postal_code:e.target.value})}/></div>
//                       <div className="field"><label>Date & Time</label><input type="datetime-local" required value={form.event_date} onChange={e=>setForm({...form,event_date:e.target.value})}/></div>
//                     </div>
//                     <label className="fcheck">
//                       <input type="checkbox" checked={form.is_active} onChange={e=>setForm({...form,is_active:e.target.checked})}/>
//                       Event is active
//                     </label>
//                     <div className="faction">
//                       <div className="btn-gold">
//                         <button className="btn-gold-inner" type="submit" disabled={loading}>
//                           {loading?'Saving…':editingToken?'Save Changes':'+ Create Event'}
//                         </button>
//                       </div>
//                       {editingToken && <button className="btn" type="button" onClick={resetForm}>Cancel</button>}
//                     </div>
//                   </form>
//                 </div>
//               </div>

//               {/* EVENT LIST */}
//               <div className="panel">
//                 <div className="ph">
//                   <div className="ph-l">
//                     <div className="ph-icon b">📋</div>
//                     <h2>Your Events</h2>
//                   </div>
//                   <span className="ph-badge">{events.length} total</span>
//                 </div>
//                 <div className="pb">
//                   <div className="ev-list">
//                     {events.length===0
//                       ? <div className="ev-empty"><span style={{fontSize:44,opacity:.25}}>📅</span>No events yet — create your first one!</div>
//                       : events.map(ev=>{
//                           const qrUrl = `${baseApi}/events/${ev.event_token}/qr/`;
//                           return (
//                             <div className={`evc${editingToken===ev.event_token?' editing':''}`} key={ev.id}>
//                               <div className="evc-top">
//                                 <div className="evc-info">
//                                   <h3>{ev.name}</h3>
//                                   <div className="evc-meta">
//                                     <span>🎭 {ev.event_type}</span>
//                                     <span>📅 {new Date(ev.event_date).toLocaleString()}</span>
//                                     <span>📮 {ev.postal_code}</span>
//                                     <span>🎧 {ev.assigned_dj_username||'Unassigned'}</span>
//                                     <span>🔗 <a href={ev.event_url} target="_blank" rel="noreferrer">Guest Page</a></span>
//                                   </div>
//                                 </div>
//                                 <div className="evc-right">
//                                   <span className={`pill ${ev.is_active?'on':'off'}`}>{ev.is_active?'● Active':'○ Inactive'}</span>
//                                   <div style={{textAlign:'center'}}>
//                                     <img className="evc-qr" src={qrUrl} alt={`QR ${ev.name}`}/>
//                                     <div style={{marginTop:6}}>
//                                       <a href={qrUrl} target="_blank" rel="noreferrer" style={{color:'var(--gold)',fontSize:12,fontWeight:700,textDecoration:'none'}}>Open QR</a>
//                                     </div>
//                                   </div>
//                                 </div>
//                               </div>
//                               <div className="evc-actions">
//                                 <button className="btn" onClick={()=>startEdit(ev)}>✏️ Edit</button>
//                                 <button className="btn btn-danger" onClick={()=>onDelete(ev.event_token)}>🗑 Delete</button>
//                                 <button className="btn" onClick={()=>navigate(`/event/${ev.event_token}`)}>👁 Guest Page</button>
//                               </div>
//                             </div>
//                           );
//                         })
//                     }
//                   </div>
//                 </div>
//               </div>

//             </div>
//           )}

//           {/* DJS */}
//           {tab==='djs' && (
//             <div className="mgr-wide">
//               <div className="panel">
//                 <div className="ph">
//                   <div className="ph-l">
//                     <div className="ph-icon a">🎧</div>
//                     <div>
//                       <h2>DJ Accounts</h2>
//                       <small>Create and manage DJ logins with event assignments</small>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="pb">
//                   <form className="dj-form-row" onSubmit={onCreateDj}>
//                     <div className="field"><label>Username</label><input value={djForm.username} onChange={e=>setDjForm({...djForm,username:e.target.value})} placeholder="dj_username" required/></div>
//                     <div className="field"><label>Password</label><input type="password" value={djForm.password} onChange={e=>setDjForm({...djForm,password:e.target.value})} placeholder="min 6 characters" required/></div>
//                     <div className="field">
//                       <label>Assign Event</label>
//                       <select value={djForm.event_token} onChange={e=>setDjForm({...djForm,event_token:e.target.value})}>
//                         <option value="">No assignment</option>
//                         {events.map(ev=>(
//                           <option key={ev.event_token} value={ev.event_token} disabled={Boolean(ev.assigned_dj)}>
//                             {ev.name}{ev.assigned_dj?' (assigned)':''}
//                           </option>
//                         ))}
//                       </select>
//                     </div>
//                     <div className="btn-gold" style={{alignSelf:'end'}}>
//                       <button className="btn-gold-inner" type="submit" disabled={djLoading}>{djLoading?'…':'+ Add DJ'}</button>
//                     </div>
//                   </form>

//                   <div className="dj-list">
//                     {djs.length===0
//                       ? <div style={{color:'var(--dim)',textAlign:'center',padding:'32px 0',fontSize:14}}>No DJs yet — add your first one above.</div>
//                       : djs.map(dj=>(
//                         <div className="dj-row" key={dj.id}>
//                           <div>
//                             <div className="dj-row-name">{dj.username}</div>
//                             <div className="dj-row-meta">Active events: {dj.active_events} · Total assigned: {dj.total_events}</div>
//                           </div>
//                           <button className="btn btn-danger" onClick={()=>onDeleteDj(dj.id,dj.username)}>Remove</button>
//                         </div>
//                       ))
//                     }
//                   </div>
//                 </div>
//               </div>
//             </div>
//           )}

//         </div>
//       </div>
//     </>
//   );
// }




// import { useEffect, useMemo, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import api from '../services/api';
// import { useAuth } from '../context/AuthContext';

// const baseApi = (api.defaults.baseURL || '').replace(/\/$/, '');

// const emptyForm = {
//   name: '', event_type: '', postal_code: '', event_date: '', is_active: true,
// };

// function toInputDateTime(value) {
//   if (!value) return '';
//   const date = new Date(value);
//   if (Number.isNaN(date.getTime())) return '';
//   const pad = (n) => String(n).padStart(2, '0');
//   return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
// }

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

// *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

// :root {
//   --ink: #0a0a0f;
//   --ink2: #0d0d14;
//   --surface: #16161f;
//   --surface2: #1c1c28;
//   --rim: #252535;
//   --rim2: #2e2e42;
//   --text: #e8e8f0;
//   --muted: #6b6b8a;
//   --muted2: #9494b0;
//   --lime: #c8f135;
//   --lime2: #afd020;
//   --red: #ff4d6a;
//   --amber: #ffb340;
//   --good: #34d399;
//   --ff-head: 'Syne', sans-serif;
//   --ff-body: 'DM Sans', sans-serif;
//   --ease: cubic-bezier(0.4, 0, 0.2, 1);
// }

// .mgr-root {
//   min-height: 100vh;
//   background: var(--ink);
//   font-family: var(--ff-body);
//   color: var(--text);
//   padding: 28px 32px;
// }

// .mgr-shell { max-width: 1440px; margin: 0 auto; }

// .mgr-topbar {
//   display: flex; justify-content: space-between;
//   align-items: center; margin-bottom: 32px; gap: 16px;
// }

// .mgr-brand { display: flex; align-items: center; gap: 12px; }

// .mgr-brand-mark {
//   width: 40px; height: 40px; background: var(--lime);
//   border-radius: 10px; display: grid; place-items: center;
//   color: var(--ink); flex-shrink: 0;
// }

// .mgr-brand-info h1 {
//   font-family: var(--ff-head);
//   font-size: 20px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.1;
// }
// .mgr-brand-info small { font-size: 13px; color: var(--muted); }

// .btn {
//   height: 40px; border-radius: 10px;
//   border: 1px solid var(--rim);
//   background: var(--surface); color: var(--muted2);
//   padding: 0 18px;
//   font-family: var(--ff-body); font-size: 14px; font-weight: 500;
//   cursor: pointer;
//   display: inline-flex; align-items: center; gap: 7px;
//   transition: all 0.2s var(--ease);
// }
// .btn:hover { border-color: var(--rim2); color: var(--text); background: var(--surface2); }
// .btn:disabled { opacity: 0.5; cursor: not-allowed; }

// .btn-primary {
//   background: var(--lime); color: var(--ink);
//   border: none; font-weight: 700; font-family: var(--ff-head);
// }
// .btn-primary:hover { background: var(--lime2); box-shadow: 0 4px 16px rgba(200,241,53,0.2); color: var(--ink); border: none; }

// .btn-red { background: rgba(255,77,106,0.1); color: var(--red); border: 1px solid rgba(255,77,106,0.25); }
// .btn-red:hover { background: rgba(255,77,106,0.2); color: var(--red); border-color: var(--red); }

// .btn-ghost-red { border-color: rgba(255,77,106,0.25); color: var(--red); background: rgba(255,77,106,0.06); }
// .btn-ghost-red:hover { border-color: var(--red); background: rgba(255,77,106,0.12); color: var(--red); }

// .mgr-stats {
//   display: grid;
//   grid-template-columns: repeat(4, 1fr);
//   gap: 16px; margin-bottom: 28px;
// }

// .stat-card {
//   background: var(--surface); border: 1px solid var(--rim);
//   border-radius: 16px; padding: 20px 22px;
//   display: flex; align-items: center; gap: 14px;
//   transition: border-color 0.2s var(--ease);
// }
// .stat-card:hover { border-color: var(--rim2); }

// .stat-icon {
//   width: 44px; height: 44px; border-radius: 11px;
//   display: grid; place-items: center; font-size: 18px; flex-shrink: 0;
// }
// .stat-icon.lime  { background: rgba(200,241,53,0.1); }
// .stat-icon.blue  { background: rgba(79,142,247,0.1); }
// .stat-icon.red   { background: rgba(255,77,106,0.1); }
// .stat-icon.amber { background: rgba(255,179,64,0.1); }

// .stat-num {
//   font-family: var(--ff-head);
//   font-size: 28px; font-weight: 800; letter-spacing: -0.04em; line-height: 1; margin-bottom: 3px;
// }
// .stat-num.lime  { color: var(--lime); }
// .stat-num.blue  { color: #4f8ef7; }
// .stat-num.red   { color: var(--red); }
// .stat-num.amber { color: var(--amber); }

// .stat-label { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.07em; font-weight: 500; }

// .mgr-tabs {
//   display: flex; gap: 4px;
//   background: var(--surface); border: 1px solid var(--rim);
//   border-radius: 14px; padding: 5px;
//   width: fit-content; margin-bottom: 24px;
// }

// .mgr-tab {
//   height: 36px; padding: 0 20px; border-radius: 10px;
//   border: none; background: transparent;
//   color: var(--muted2);
//   font-family: var(--ff-body); font-size: 14px; font-weight: 500;
//   cursor: pointer; transition: all 0.2s var(--ease);
// }
// .mgr-tab.active { background: var(--lime); color: var(--ink); font-family: var(--ff-head); font-weight: 700; }
// .mgr-tab:not(.active):hover { color: var(--text); background: var(--surface2); }

// .mgr-grid {
//   display: grid;
//   grid-template-columns: 420px 1fr;
//   gap: 24px; align-items: start;
// }

// .mgr-single { max-width: 900px; }

// .panel {
//   background: var(--surface); border: 1px solid var(--rim);
//   border-radius: 20px; overflow: hidden;
// }

// .panel-head {
//   padding: 20px 24px; border-bottom: 1px solid var(--rim);
//   background: var(--ink2);
//   display: flex; justify-content: space-between; align-items: center;
// }
// .panel-head-left { display: flex; align-items: center; gap: 10px; }

// .panel-head-icon {
//   width: 32px; height: 32px; border-radius: 9px;
//   display: grid; place-items: center; font-size: 14px;
// }
// .panel-head-icon.lime  { background: rgba(200,241,53,0.12); }
// .panel-head-icon.blue  { background: rgba(79,142,247,0.12); }
// .panel-head-icon.amber { background: rgba(255,179,64,0.12); }

// .panel-head h2 { font-family: var(--ff-head); font-size: 16px; font-weight: 700; letter-spacing: -0.02em; }
// .panel-head p  { font-size: 13px; color: var(--muted); margin-top: 2px; }
// .panel-body { padding: 24px; }

// .form-grid { display: grid; gap: 14px; }
// .form-row  { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

// .field { display: grid; gap: 7px; }

// .field label {
//   font-size: 12px; font-weight: 500;
//   letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted);
// }

// .field input,
// .field select {
//   width: 100%; height: 46px;
//   background: var(--ink2); border: 1px solid var(--rim);
//   border-radius: 11px; padding: 0 14px;
//   font-family: var(--ff-body); font-size: 14px; color: var(--text);
//   transition: border-color 0.2s var(--ease), box-shadow 0.2s;
// }
// .field input::placeholder { color: var(--muted); }
// .field select option { background: var(--surface); }
// .field input:focus,
// .field select:focus {
//   outline: none; border-color: var(--lime);
//   box-shadow: 0 0 0 3px rgba(200,241,53,0.1);
// }

// .field-check {
//   display: flex; align-items: center; gap: 10px;
//   font-size: 14px; color: var(--muted2);
//   cursor: pointer; user-select: none;
// }
// .field-check input[type=checkbox] { width: 18px; height: 18px; accent-color: var(--lime); cursor: pointer; }

// .form-actions { display: flex; gap: 10px; margin-top: 4px; }

// .event-list {
//   display: grid; gap: 14px;
//   max-height: 76vh; overflow-y: auto; padding-right: 4px;
// }
// .event-list::-webkit-scrollbar { width: 4px; }
// .event-list::-webkit-scrollbar-thumb { background: var(--rim2); border-radius: 2px; }

// .event-card {
//   background: var(--ink2); border: 1px solid var(--rim);
//   border-radius: 16px; padding: 18px 20px;
//   transition: border-color 0.2s var(--ease);
// }
// .event-card:hover { border-color: var(--rim2); }
// .event-card.editing { border-color: rgba(200,241,53,0.4); background: rgba(200,241,53,0.02); }

// .event-card-top {
//   display: flex; justify-content: space-between;
//   align-items: flex-start; gap: 12px; margin-bottom: 14px;
// }

// .event-card-info h3 {
//   font-family: var(--ff-head);
//   font-size: 16px; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 6px;
// }

// .event-meta { display: grid; gap: 3px; font-size: 13px; color: var(--muted); }
// .event-meta a { color: var(--lime); text-decoration: none; font-weight: 500; }
// .event-meta a:hover { text-decoration: underline; }

// .event-card-right {
//   display: flex; flex-direction: column;
//   align-items: flex-end; gap: 10px; flex-shrink: 0;
// }

// .pill {
//   display: inline-flex; align-items: center; gap: 5px;
//   padding: 3px 10px; border-radius: 99px;
//   font-size: 11px; font-weight: 600;
//   text-transform: uppercase; letter-spacing: 0.06em;
// }
// .pill.active   { background: rgba(52,211,153,0.1); color: var(--good); border: 1px solid rgba(52,211,153,0.25); }
// .pill.inactive { background: rgba(255,77,106,0.1); color: var(--red);  border: 1px solid rgba(255,77,106,0.2); }

// .event-qr { width: 80px; height: 80px; border-radius: 10px; border: 1px solid var(--rim); object-fit: cover; }

// .event-actions { display: flex; gap: 8px; flex-wrap: wrap; }

// .dj-form-row {
//   display: grid;
//   grid-template-columns: 1fr 1fr 1fr auto;
//   gap: 12px; align-items: end; margin-bottom: 20px;
// }

// .dj-list { display: grid; gap: 10px; }

// .dj-item {
//   background: var(--ink2); border: 1px solid var(--rim);
//   border-radius: 14px; padding: 14px 18px;
//   display: flex; justify-content: space-between; align-items: center; gap: 12px;
//   transition: border-color 0.2s;
// }
// .dj-item:hover { border-color: var(--rim2); }

// .dj-item-info strong { font-family: var(--ff-head); font-size: 15px; font-weight: 700; letter-spacing: -0.02em; }
// .dj-item-meta { font-size: 13px; color: var(--muted); margin-top: 3px; }

// @media (max-width: 1200px) {
//   .mgr-stats { grid-template-columns: repeat(2, 1fr); }
//   .mgr-grid  { grid-template-columns: 1fr; }
// }
// @media (max-width: 768px) {
//   .mgr-root { padding: 20px 16px; }
//   .form-row { grid-template-columns: 1fr; }
//   .dj-form-row { grid-template-columns: 1fr; }
// }
// @media (max-width: 480px) {
//   .mgr-stats { grid-template-columns: 1fr; }
//   .event-card-top { flex-direction: column; }
//   .event-card-right { align-items: flex-start; flex-direction: row; flex-wrap: wrap; }
// }
// `;

// export default function ManagerDashboard() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();

//   const [events, setEvents] = useState([]);
//   const [djs, setDjs] = useState([]);
//   const [form, setForm] = useState(emptyForm);
//   const [editingToken, setEditingToken] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [djForm, setDjForm] = useState({ username: '', password: '', event_token: '' });
//   const [djLoading, setDjLoading] = useState(false);
//   const [tab, setTab] = useState('events');

//   const selectedEvent = useMemo(() => events.find((e) => e.event_token === editingToken) || null, [events, editingToken]);
//   const activeCount = useMemo(() => events.filter((e) => e.is_active).length, [events]);
//   const assignedDjCount = useMemo(() => events.filter((e) => e.assigned_dj).length, [events]);

//   const loadAll = async () => {
//     const [eventsRes, djsRes] = await Promise.allSettled([api.get('/my-events/'), api.get('/djs/')]);
//     if (eventsRes.status === 'fulfilled') setEvents(eventsRes.value.data || []);
//     if (djsRes.status === 'fulfilled') setDjs(djsRes.value.data || []);
//     else setDjs([]);
//   };

//   useEffect(() => {
//     if (!user?.role) return;
//     if (user.role !== 'MANAGER') { navigate('/dj/dashboard'); return; }
//     loadAll().catch(() => {});
//   }, [user?.role, navigate]);

//   const resetForm = () => { setEditingToken(''); setForm(emptyForm); };

//   const startEdit = (event) => {
//     setEditingToken(event.event_token);
//     setForm({ name: event.name || '', event_type: event.event_type || '', postal_code: event.postal_code || '', event_date: toInputDateTime(event.event_date), is_active: Boolean(event.is_active) });
//     setTab('events');
//   };

//   const onSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     const payload = { ...form, event_date: form.event_date ? new Date(form.event_date).toISOString() : null };
//     try {
//       if (editingToken) await api.patch(`/events/${editingToken}/update/`, payload);
//       else await api.post('/events/create/', payload);
//       await loadAll(); resetForm();
//     } catch (err) { console.error(err?.response?.data?.error || 'Failed to save event'); }
//     finally { setLoading(false); }
//   };

//   const onDelete = async (token) => {
//     if (!window.confirm('Delete this event? This will remove all related song requests.')) return;
//     await api.delete(`/events/${token}/delete/`);
//     await loadAll();
//     if (editingToken === token) resetForm();
//   };

//   const onCreateDj = async (e) => {
//     e.preventDefault();
//     if (!djForm.username || !djForm.password) return;
//     setDjLoading(true);
//     try {
//       await api.post('/djs/create/', djForm);
//       setDjForm({ username: '', password: '', event_token: '' });
//       await loadAll();
//     } catch (err) { console.error(err?.response?.data?.error || 'Failed to create DJ'); }
//     finally { setDjLoading(false); }
//   };

//   const onDeleteDj = async (djId, username) => {
//     if (!window.confirm(`Remove DJ "${username}"?`)) return;
//     try { await api.delete(`/djs/${djId}/delete/`); await loadAll(); }
//     catch (err) { console.error(err?.response?.data?.error || 'Failed to delete DJ'); }
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <div className="mgr-root">
//         <div className="mgr-shell">

//           <header className="mgr-topbar">
//             <div className="mgr-brand">
//               <div className="mgr-brand-mark">
//                 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
//                   <circle cx="12" cy="12" r="3" />
//                   <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
//                 </svg>
//               </div>
//               <div className="mgr-brand-info">
//                 <h1>Manager Dashboard</h1>
//                 <small>Event Control Center · {user?.username}</small>
//               </div>
//             </div>
//             <button className="btn btn-ghost-red" onClick={() => { logout(); navigate('/dj/login'); }}>Logout</button>
//           </header>

//           <div className="mgr-stats">
//             <div className="stat-card"><div className="stat-icon lime">📅</div><div><div className="stat-num lime">{events.length}</div><div className="stat-label">Total Events</div></div></div>
//             <div className="stat-card"><div className="stat-icon blue">✅</div><div><div className="stat-num blue">{activeCount}</div><div className="stat-label">Active</div></div></div>
//             <div className="stat-card"><div className="stat-icon amber">🎧</div><div><div className="stat-num amber">{djs.length}</div><div className="stat-label">DJs</div></div></div>
//             <div className="stat-card"><div className="stat-icon red">🔗</div><div><div className="stat-num red">{assignedDjCount}</div><div className="stat-label">Assigned</div></div></div>
//           </div>

//           <div className="mgr-tabs">
//             <button className={`mgr-tab${tab === 'events' ? ' active' : ''}`} onClick={() => setTab('events')}>📅 Events</button>
//             <button className={`mgr-tab${tab === 'djs' ? ' active' : ''}`} onClick={() => setTab('djs')}>🎧 DJ Accounts</button>
//           </div>

//           {tab === 'events' && (
//             <div className="mgr-grid">
//               <div className="panel">
//                 <div className="panel-head">
//                   <div className="panel-head-left">
//                     <div className="panel-head-icon lime">✏️</div>
//                     <div>
//                       <h2>{editingToken ? 'Update Event' : 'Create Event'}</h2>
//                       {editingToken && <p>Editing: {selectedEvent?.name}</p>}
//                     </div>
//                   </div>
//                 </div>
//                 <div className="panel-body">
//                   <form className="form-grid" onSubmit={onSubmit}>
//                     <div className="form-row">
//                       <div className="field"><label>Event Name</label><input required placeholder="Summer Night Bash" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
//                       <div className="field"><label>Event Type</label><input required placeholder="Wedding, Club…" value={form.event_type} onChange={(e) => setForm({ ...form, event_type: e.target.value })} /></div>
//                     </div>
//                     <div className="form-row">
//                       <div className="field"><label>Postal Code</label><input required placeholder="10001" value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} /></div>
//                       <div className="field"><label>Date & Time</label><input type="datetime-local" required value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} /></div>
//                     </div>
//                     <label className="field-check">
//                       <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
//                       Event is active
//                     </label>
//                     <div className="form-actions">
//                       <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Saving…' : editingToken ? 'Save Changes' : '+ Create Event'}</button>
//                       {editingToken && <button className="btn" type="button" onClick={resetForm}>Cancel</button>}
//                     </div>
//                   </form>
//                 </div>
//               </div>

//               <div className="panel">
//                 <div className="panel-head">
//                   <div className="panel-head-left">
//                     <div className="panel-head-icon blue">📋</div>
//                     <h2>Your Events</h2>
//                   </div>
//                   <span style={{ fontSize: 13, color: 'var(--muted)' }}>{events.length} total</span>
//                 </div>
//                 <div className="panel-body">
//                   <div className="event-list">
//                     {events.length === 0 ? (
//                       <div style={{ color: 'var(--muted)', textAlign: 'center', padding: '48px 20px', fontSize: 14 }}>No events yet. Create your first one!</div>
//                     ) : events.map((event) => {
//                       const qrUrl = `${baseApi}/events/${event.event_token}/qr/`;
//                       return (
//                         <div className={`event-card${editingToken === event.event_token ? ' editing' : ''}`} key={event.id}>
//                           <div className="event-card-top">
//                             <div className="event-card-info">
//                               <h3>{event.name}</h3>
//                               <div className="event-meta">
//                                 <span>🎭 {event.event_type}</span>
//                                 <span>📅 {new Date(event.event_date).toLocaleString()}</span>
//                                 <span>📮 {event.postal_code}</span>
//                                 <span>🎧 {event.assigned_dj_username || 'Unassigned'}</span>
//                                 <span>🔗 <a href={event.event_url} target="_blank" rel="noreferrer">Guest Page</a></span>
//                               </div>
//                             </div>
//                             <div className="event-card-right">
//                               <span className={`pill ${event.is_active ? 'active' : 'inactive'}`}>{event.is_active ? '● Active' : '○ Inactive'}</span>
//                               <div style={{ textAlign: 'center' }}>
//                                 <img className="event-qr" src={qrUrl} alt={`QR for ${event.name}`} />
//                                 <div style={{ marginTop: 5 }}><a href={qrUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--lime)', fontSize: 12, textDecoration: 'none', fontWeight: 500 }}>Open QR</a></div>
//                               </div>
//                             </div>
//                           </div>
//                           <div className="event-actions">
//                             <button className="btn" onClick={() => startEdit(event)}>✏️ Edit</button>
//                             <button className="btn btn-red" onClick={() => onDelete(event.event_token)}>🗑 Delete</button>
//                             <button className="btn" onClick={() => navigate(`/event/${event.event_token}`)}>👁 Guest Page</button>
//                           </div>
//                         </div>
//                       );
//                     })}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           )}

//           {tab === 'djs' && (
//             <div className="mgr-single">
//               <div className="panel">
//                 <div className="panel-head">
//                   <div className="panel-head-left">
//                     <div className="panel-head-icon amber">🎧</div>
//                     <div>
//                       <h2>DJ Accounts</h2>
//                       <p>Create and manage DJ accounts with event assignments</p>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="panel-body">
//                   <form className="dj-form-row" onSubmit={onCreateDj}>
//                     <div className="field"><label>DJ Username</label><input value={djForm.username} onChange={(e) => setDjForm({ ...djForm, username: e.target.value })} placeholder="dj_username" required /></div>
//                     <div className="field"><label>Password</label><input type="password" value={djForm.password} onChange={(e) => setDjForm({ ...djForm, password: e.target.value })} placeholder="min 6 characters" required /></div>
//                     <div className="field">
//                       <label>Assign Event</label>
//                       <select value={djForm.event_token} onChange={(e) => setDjForm({ ...djForm, event_token: e.target.value })}>
//                         <option value="">No assignment</option>
//                         {events.map((event) => (
//                           <option key={event.event_token} value={event.event_token} disabled={Boolean(event.assigned_dj)}>
//                             {event.name}{event.assigned_dj ? ' (assigned)' : ''}
//                           </option>
//                         ))}
//                       </select>
//                     </div>
//                     <button className="btn btn-primary" type="submit" disabled={djLoading}>{djLoading ? '…' : '+ Add DJ'}</button>
//                   </form>
//                   <div className="dj-list">
//                     {djs.length === 0 ? (
//                       <div style={{ color: 'var(--muted)', fontSize: 14, textAlign: 'center', padding: '24px 0' }}>No DJs yet.</div>
//                     ) : djs.map((dj) => (
//                       <div className="dj-item" key={dj.id}>
//                         <div className="dj-item-info">
//                           <strong>{dj.username}</strong>
//                           <div className="dj-item-meta">Active events: {dj.active_events} · Total: {dj.total_events}</div>
//                         </div>
//                         <button className="btn btn-red" onClick={() => onDeleteDj(dj.id, dj.username)}>Remove</button>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           )}

//         </div>
//       </div>
//     </>
//   );
// }




// OLD CODE //


// import { useEffect, useMemo, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import api from '../services/api';
// import { useAuth } from '../context/AuthContext';

// const baseApi = (api.defaults.baseURL || '').replace(/\/$/, '');

// const emptyForm = {
//   name: '',
//   event_type: '',
//   postal_code: '',
//   event_date: '',
//   is_active: true,
// };

// function toInputDateTime(value) {
//   if (!value) return '';
//   const date = new Date(value);
//   if (Number.isNaN(date.getTime())) return '';
//   const pad = (n) => String(n).padStart(2, '0');
//   return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
// }

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

// :root {
//   --m-bg: #f8f9fc;
//   --m-bg-2: #ffffff;
//   --m-panel: #ffffff;
//   --m-border: #e0e4e8;
//   --m-text: #2a3b4c;
//   --m-muted: #6b7a8b;
//   --m-accent: #007bff;
//   --m-good: #28a745;
//   --m-bad: #dc3545;
//   --m-warn: #ffc107;
//   --m-neutral: #6c757d;
//   --m-font: 'Inter', sans-serif;
//   --m-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
//   --m-transition: all 0.2s ease;
// }

// .mgr-root {
//   min-height: 100vh;
//   font-family: var(--m-font);
//   color: var(--m-text);
//   background: var(--m-bg);
//   padding: 32px;
// }

// .mgr-shell { max-width: 1280px; margin: 0 auto; }

// .mgr-top {
//   display: flex;
//   justify-content: space-between;
//   align-items: center;
//   gap: 16px;
//   margin-bottom: 24px;
// }

// .mgr-top h1 { 
//   margin: 0; 
//   font-size: 28px; 
//   font-weight: 700;
// }

// .mgr-top small { 
//   color: var(--m-muted); 
//   font-size: 14px;
//   display: block;
//   margin-top: 4px;
// }

// .mgr-btn {
//   height: 40px;
//   border-radius: 8px;
//   border: 1px solid var(--m-border);
//   background: var(--m-bg-2);
//   color: var(--m-text);
//   padding: 0 16px;
//   font: inherit;
//   font-weight: 500;
//   cursor: pointer;
//   transition: var(--m-transition);
// }

// .mgr-btn:hover {
//   background: #f1f3f5;
//   border-color: var(--m-accent);
// }

// .mgr-btn.primary { 
//   background: var(--m-accent); 
//   color: #ffffff; 
//   border: none; 
// }

// .mgr-btn.primary:hover { 
//   background: #0069d9; 
// }

// .mgr-btn.danger { 
//   background: var(--m-bad); 
//   color: #ffffff; 
//   border: none; 
// }

// .mgr-btn.danger:hover { 
//   background: #c82333; 
// }

// .mgr-btn:disabled { 
//   opacity: 0.6; 
//   cursor: not-allowed; 
// }

// .mgr-grid { 
//   display: grid; 
//   grid-template-columns: 1fr 1.2fr; 
//   gap: 24px; 
// }

// .mgr-subgrid { 
//   margin-top: 24px; 
//   display: grid; 
//   grid-template-columns: 1fr; 
// }

// .mgr-panel {
//   border: 1px solid var(--m-border);
//   background: var(--m-panel);
//   border-radius: 16px;
//   overflow: hidden;
//   box-shadow: var(--m-shadow);
//   transition: var(--m-transition);
// }

// .mgr-panel:hover {
//   box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
// }

// .mgr-head { 
//   padding: 20px; 
//   border-bottom: 1px solid var(--m-border); 
// }

// .mgr-head h2 { 
//   margin: 0; 
//   font-size: 20px; 
//   font-weight: 600;
// }

// .mgr-head p { 
//   margin: 6px 0 0; 
//   color: var(--m-muted); 
//   font-size: 13px; 
// }

// .mgr-body { 
//   padding: 20px; 
// }

// .mgr-form { 
//   display: grid; 
//   gap: 12px; 
// }

// .mgr-form-row { 
//   display: grid; 
//   grid-template-columns: 1fr 1fr; 
//   gap: 12px; 
// }

// .mgr-field label {
//   display: block;
//   font-size: 13px;
//   color: var(--m-muted);
//   margin-bottom: 6px;
//   font-weight: 500;
// }

// .mgr-field input,
// .mgr-field select {
//   width: 100%;
//   height: 40px;
//   border: 1px solid var(--m-border);
//   border-radius: 8px;
//   padding: 0 12px;
//   font: inherit;
//   color: var(--m-text);
//   background: var(--m-bg-2);
//   transition: var(--m-transition);
// }

// .mgr-field input:hover,
// .mgr-field input:focus,
// .mgr-field select:hover,
// .mgr-field select:focus {
//   border-color: var(--m-accent);
//   outline: none;
// }

// .mgr-check { 
//   display: flex; 
//   align-items: center; 
//   gap: 8px; 
//   color: var(--m-text); 
//   font-size: 14px; 
// }

// .mgr-actions { 
//   display: flex; 
//   gap: 12px; 
//   margin-top: 12px; 
// }

// .mgr-list { 
//   display: grid; 
//   gap: 16px; 
//   max-height: 78vh; 
//   overflow: auto; 
//   padding-right: 4px; 
// }

// .mgr-list::-webkit-scrollbar {
//   width: 6px;
// }

// .mgr-list::-webkit-scrollbar-thumb {
//   background: var(--m-border);
//   border-radius: 3px;
// }

// .mgr-card { 
//   border: 1px solid var(--m-border); 
//   border-radius: 12px; 
//   padding: 16px; 
//   background: var(--m-bg-2); 
//   transition: var(--m-transition); 
// }

// .mgr-card:hover { 
//   box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05); 
// }

// .mgr-card-top { 
//   display: grid; 
//   grid-template-columns: 1fr auto; 
//   gap: 16px; 
// }

// .mgr-card h3 { 
//   margin: 0 0 6px; 
//   font-size: 18px; 
//   font-weight: 600; 
// }

// .mgr-meta { 
//   display: grid; 
//   gap: 4px; 
//   color: var(--m-muted); 
//   font-size: 14px; 
// }

// .mgr-pill {
//   display: inline-flex;
//   align-items: center;
//   padding: 4px 12px;
//   border-radius: 999px;
//   font-size: 12px;
//   font-weight: 500;
// }

// .mgr-pill.ok { 
//   background: #d4edda; 
//   color: var(--m-good); 
// }

// .mgr-pill.off { 
//   background: #f8d7da; 
//   color: var(--m-bad); 
// }

// .mgr-qr { 
//   width: 130px; 
//   border: 1px solid var(--m-border); 
//   border-radius: 8px; 
// }

// .mgr-card-actions { 
//   display: flex; 
//   flex-wrap: wrap; 
//   gap: 12px; 
//   margin-top: 16px; 
// }

// .mgr-link { 
//   color: var(--m-accent); 
//   text-decoration: none; 
//   font-weight: 500; 
// }

// .mgr-link:hover { 
//   text-decoration: underline; 
// }

// .mgr-dj-row { 
//   display: grid; 
//   grid-template-columns: 1fr 1fr 1fr auto; 
//   gap: 12px; 
//   align-items: end; 
// }

// .mgr-dj-list { 
//   display: grid; 
//   gap: 12px; 
//   margin-top: 16px; 
// }

// .mgr-dj-item {
//   border: 1px solid var(--m-border);
//   border-radius: 12px;
//   padding: 16px;
//   display: flex;
//   justify-content: space-between;
//   align-items: center;
//   gap: 12px;
//   background: var(--m-bg-2);
//   transition: var(--m-transition);
// }

// .mgr-dj-item:hover {
//   box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
// }

// .mgr-dj-meta { 
//   color: var(--m-muted); 
//   font-size: 13px; 
//   margin-top: 4px; 
// }

// @media (max-width: 1024px) {
//   .mgr-grid { grid-template-columns: 1fr; }
//   .mgr-dj-row { grid-template-columns: 1fr 1fr; }
// }

// @media (max-width: 768px) {
//   .mgr-root { padding: 20px; }
//   .mgr-form-row { grid-template-columns: 1fr; }
//   .mgr-card-top { grid-template-columns: 1fr; }
//   .mgr-dj-row { grid-template-columns: 1fr; }
// }

// @media (max-width: 480px) {
//   .mgr-actions { flex-direction: column; gap: 8px; }
//   .mgr-actions button { width: 100%; }
//   .mgr-card-actions { flex-direction: column; gap: 8px; }
//   .mgr-card-actions button { width: 100%; }
// }
// `;

// export default function ManagerDashboard() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();

//   const [events, setEvents] = useState([]);
//   const [djs, setDjs] = useState([]);
//   const [form, setForm] = useState(emptyForm);
//   const [editingToken, setEditingToken] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [djForm, setDjForm] = useState({ username: '', password: '', event_token: '' });
//   const [djLoading, setDjLoading] = useState(false);

//   const selectedEvent = useMemo(
//     () => events.find((e) => e.event_token === editingToken) || null,
//     [events, editingToken]
//   );

//   const loadAll = async () => {
//     const [eventsRes, djsRes] = await Promise.allSettled([api.get('/my-events/'), api.get('/djs/')]);

//     if (eventsRes.status === 'fulfilled') {
//       setEvents(eventsRes.value.data || []);
//     }

//     if (djsRes.status === 'fulfilled') {
//       setDjs(djsRes.value.data || []);
//     } else {
//       setDjs([]);
//     }
//   };

//   useEffect(() => {
//     if (!user?.role) return;
//     if (user.role !== 'MANAGER') {
//       navigate('/dj/dashboard');
//       return;
//     }
//     loadAll().catch(() => {});
//   }, [user?.role, navigate]);

//   const resetForm = () => {
//     setEditingToken('');
//     setForm(emptyForm);
//   };

//   const startEdit = (event) => {
//     setEditingToken(event.event_token);
//     setForm({
//       name: event.name || '',
//       event_type: event.event_type || '',
//       postal_code: event.postal_code || '',
//       event_date: toInputDateTime(event.event_date),
//       is_active: Boolean(event.is_active),
//     });
//   };

//   const onSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     const payload = {
//       ...form,
//       event_date: form.event_date ? new Date(form.event_date).toISOString() : null,
//     };

//     try {
//       if (editingToken) await api.patch(`/events/${editingToken}/update/`, payload);
//       else await api.post('/events/create/', payload);
//       await loadAll();
//       resetForm();
//     } catch (err) {
//       console.error(err?.response?.data?.error || 'Failed to save event');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const onDelete = async (token) => {
//     const ok = window.confirm('Delete this event? This will remove all related song requests.');
//     if (!ok) return;
//     await api.delete(`/events/${token}/delete/`);
//     await loadAll();
//     if (editingToken === token) resetForm();
//   };

//   const onCreateDj = async (e) => {
//     e.preventDefault();
//     if (!djForm.username || !djForm.password) return;
//     setDjLoading(true);
//     try {
//       await api.post('/djs/create/', djForm);
//       setDjForm({ username: '', password: '', event_token: '' });
//       await loadAll();
//     } catch (err) {
//       console.error(err?.response?.data?.error || 'Failed to create DJ');
//     } finally {
//       setDjLoading(false);
//     }
//   };

//   const onDeleteDj = async (djId, username) => {
//     const ok = window.confirm(`Remove DJ "${username}"?`);
//     if (!ok) return;
//     try {
//       await api.delete(`/djs/${djId}/delete/`);
//       await loadAll();
//     } catch (err) {
//       console.error(err?.response?.data?.error || 'Failed to delete DJ');
//     }
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <main className="mgr-root">
//         <section className="mgr-shell">
//           <header className="mgr-top">
//             <div>
//               <h1>Manager Dashboard</h1>
//               <small>Event control center</small>
//             </div>
//             <button className="mgr-btn" onClick={() => { logout(); navigate('/dj/login'); }}>Logout</button>
//           </header>

//           <div className="mgr-grid">
//             <article className="mgr-panel">
//               <div className="mgr-head">
//                 <h2>{editingToken ? 'Update Event' : 'Create Event'}</h2>
//                 <p>Manage event details, assigned DJ, and availability.</p>
//               </div>

//               <div className="mgr-body">
//                 <form className="mgr-form" onSubmit={onSubmit}>
//                   <div className="mgr-form-row">
//                     <div className="mgr-field">
//                       <label>Event Name</label>
//                       <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
//                     </div>
//                     <div className="mgr-field">
//                       <label>Event Type</label>
//                       <input required value={form.event_type} onChange={(e) => setForm({ ...form, event_type: e.target.value })} />
//                     </div>
//                   </div>

//                   <div className="mgr-form-row">
//                     <div className="mgr-field">
//                       <label>Postal Code</label>
//                       <input required value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} />
//                     </div>
//                     <div className="mgr-field">
//                       <label>Date and Time</label>
//                       <input type="datetime-local" required value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} />
//                     </div>
//                   </div>

//                   <div className="mgr-form-row">
//                     <label className="mgr-check">
//                       <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
//                       Event is active
//                     </label>
//                   </div>

//                   <div className="mgr-actions">
//                     <button className="mgr-btn primary" type="submit" disabled={loading}>{editingToken ? 'Save Changes' : 'Create Event'}</button>
//                     {editingToken && <button className="mgr-btn" type="button" onClick={resetForm}>Cancel Edit</button>}
//                   </div>
//                 </form>

//                 {selectedEvent && <p style={{ color: 'var(--m-muted)', marginTop: 12 }}>Editing: {selectedEvent.name}</p>}
//               </div>
//             </article>

//             <article className="mgr-panel">
//               <div className="mgr-head">
//                 <h2>Your Events</h2>
//                 <p>{events.length} total</p>
//               </div>

//               <div className="mgr-body">
//                 <div className="mgr-list">
//                   {events.length === 0 && <p style={{ color: 'var(--m-muted)' }}>No events yet.</p>}
//                   {events.map((event) => {
//                     const qrUrl = `${baseApi}/events/${event.event_token}/qr/`;
//                     return (
//                       <div className="mgr-card" key={event.id}>
//                         <div className="mgr-card-top">
//                           <div>
//                             <h3>{event.name}</h3>
//                             <div className="mgr-meta">
//                               <span>{event.event_type} | {new Date(event.event_date).toLocaleString()}</span>
//                               <span>Postal code: {event.postal_code}</span>
//                               <span>DJ: {event.assigned_dj_username || 'Unassigned'}</span>
//                               <span>
//                                 Guest URL: <a className="mgr-link" href={event.event_url} target="_blank" rel="noreferrer">Open page</a>
//                               </span>
//                             </div>
//                           </div>

//                           <div style={{ textAlign: 'right' }}>
//                             <span className={`mgr-pill ${event.is_active ? 'ok' : 'off'}`}>{event.is_active ? 'Active' : 'Inactive'}</span>
//                             <div style={{ marginTop: 8 }}>
//                               <img className="mgr-qr" src={qrUrl} alt={`QR for ${event.name}`} />
//                               <div style={{ marginTop: 5 }}>
//                                 <a className="mgr-link" href={qrUrl} target="_blank" rel="noreferrer">Open QR</a>
//                               </div>
//                             </div>
//                           </div>
//                         </div>

//                         <div className="mgr-card-actions">
//                           <button className="mgr-btn" type="button" onClick={() => startEdit(event)}>Edit</button>
//                           <button className="mgr-btn danger" type="button" onClick={() => onDelete(event.event_token)}>Delete</button>
//                           <button className="mgr-btn" type="button" onClick={() => navigate(`/event/${event.event_token}`)}>Open Guest Page</button>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>
//             </article>
//           </div>

//           <div className="mgr-subgrid">
//             <article className="mgr-panel">
//               <div className="mgr-head">
//                 <h2>DJ Accounts</h2>
//                 <p>Create DJs with separate username/password and remove them after events are done.</p>
//               </div>
//               <div className="mgr-body">
//                 <form className="mgr-dj-row" onSubmit={onCreateDj}>
//                   <div className="mgr-field">
//                     <label>DJ Username</label>
//                     <input
//                       value={djForm.username}
//                       onChange={(e) => setDjForm({ ...djForm, username: e.target.value })}
//                       placeholder="dj_username"
//                       required
//                     />
//                   </div>
//                   <div className="mgr-field">
//                     <label>DJ Password</label>
//                     <input
//                       type="password"
//                       value={djForm.password}
//                       onChange={(e) => setDjForm({ ...djForm, password: e.target.value })}
//                       placeholder="minimum 6 characters"
//                       required
//                     />
//                   </div>
//                   <div className="mgr-field">
//                     <label>Assign Event (optional)</label>
//                     <select
//                       value={djForm.event_token}
//                       onChange={(e) => setDjForm({ ...djForm, event_token: e.target.value })}
//                     >
//                       <option value="">No event assignment</option>
//                       {events.map((event) => (
//                         <option
//                           key={event.event_token}
//                           value={event.event_token}
//                           disabled={Boolean(event.assigned_dj)}
//                         >
//                           {event.name}{event.assigned_dj ? ' (already assigned)' : ''}
//                         </option>
//                       ))}
//                     </select>
//                   </div>
//                   <button className="mgr-btn primary" type="submit" disabled={djLoading}>
//                     {djLoading ? 'Creating...' : 'Create DJ'}
//                   </button>
//                 </form>

//                 <div className="mgr-dj-list">
//                   {djs.length === 0 && <p style={{ color: 'var(--m-muted)' }}>No DJs found.</p>}
//                   {djs.map((dj) => (
//                     <div className="mgr-dj-item" key={dj.id}>
//                       <div>
//                         <strong>{dj.username}</strong>
//                         <div className="mgr-dj-meta">
//                           Active events: {dj.active_events} | Total assigned: {dj.total_events}
//                         </div>
//                       </div>
//                       <button className="mgr-btn danger" type="button" onClick={() => onDeleteDj(dj.id, dj.username)}>
//                         Remove DJ
//                       </button>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </article>
//           </div>
//         </section>
//       </main>
//     </>
//   );
// }


// import { useEffect, useMemo, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import api from '../services/api';
// import { useAuth } from '../context/AuthContext';

// const baseApi = (api.defaults.baseURL || '').replace(/\/$/, '');

// const emptyForm = {
//   name: '',
//   event_type: '',
//   postal_code: '',
//   event_date: '',
//   is_active: true,
// };

// function toInputDateTime(value) {
//   if (!value) return '';
//   const date = new Date(value);
//   if (Number.isNaN(date.getTime())) return '';
//   const pad = (n) => String(n).padStart(2, '0');
//   return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
// }

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Manrope:wght@500;700;800&display=swap');

// :root {
//   --m-bg: #f4f8fb;
//   --m-panel: #ffffff;
//   --m-border: #d7e5ee;
//   --m-text: #1f3646;
//   --m-muted: #627f92;
//   --m-accent: #0ea5c6;
//   --m-danger: #d64550;
//   --m-success: #16a34a;
//   --m-font: 'Space Grotesk', sans-serif;
//   --m-font-2: 'Manrope', sans-serif;
// }

// .mgr-root {
//   min-height: 100vh;
//   background:
//     radial-gradient(140% 90% at 0% 0%, #d6eef4 0%, transparent 58%),
//     radial-gradient(100% 80% at 100% 100%, #ffefcc 0%, transparent 55%),
//     var(--m-bg);
//   font-family: var(--m-font);
//   color: var(--m-text);
//   padding: 24px;
// }

// .mgr-shell { max-width: 1160px; margin: 0 auto; }

// .mgr-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
// .mgr-top h1 { margin: 0; font-family: var(--m-font-2); font-size: 31px; }
// .mgr-top small { color: var(--m-muted); }

// .mgr-btn {
//   border: 1px solid var(--m-border);
//   background: #fff;
//   color: var(--m-text);
//   border-radius: 10px;
//   height: 38px;
//   padding: 0 14px;
//   font: inherit;
//   font-weight: 600;
//   cursor: pointer;
// }
// .mgr-btn.primary { background: linear-gradient(90deg, #0ea5c6, #17b7dc); color: #fff; border: none; }
// .mgr-btn.danger { background: #fff; border-color: #f1c8cd; color: var(--m-danger); }
// .mgr-btn:disabled { opacity: 0.6; cursor: not-allowed; }

// .mgr-grid { display: grid; grid-template-columns: 1.1fr 1.3fr; gap: 16px; }
// .mgr-subgrid { margin-top: 16px; display: grid; grid-template-columns: 1fr; }

// .mgr-panel {
//   background: var(--m-panel);
//   border: 1px solid var(--m-border);
//   border-radius: 16px;
//   box-shadow: 0 15px 34px rgba(7, 37, 54, 0.07);
// }

// .mgr-head { padding: 18px; border-bottom: 1px solid var(--m-border); }
// .mgr-head h2 { margin: 0; font-size: 19px; }
// .mgr-head p { margin: 6px 0 0; color: var(--m-muted); font-size: 13px; }

// .mgr-body { padding: 16px 18px 18px; }

// .mgr-form { display: grid; gap: 10px; }
// .mgr-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

// .mgr-field label {
//   display: block;
//   font-size: 12px;
//   color: var(--m-muted);
//   margin-bottom: 6px;
//   text-transform: uppercase;
//   letter-spacing: 0.08em;
// }

// .mgr-field input,
// .mgr-field select {
//   width: 100%;
//   height: 40px;
//   border: 1px solid var(--m-border);
//   border-radius: 10px;
//   padding: 0 10px;
//   font: inherit;
//   color: var(--m-text);
//   background: #fff;
// }

// .mgr-check { display: flex; align-items: center; gap: 8px; color: var(--m-muted); font-size: 14px; }
// .mgr-actions { display: flex; gap: 8px; margin-top: 6px; }

// .mgr-list { display: grid; gap: 10px; max-height: 78vh; overflow: auto; padding-right: 4px; }

// .mgr-card { border: 1px solid var(--m-border); border-radius: 14px; padding: 14px; background: #fff; }
// .mgr-card-top { display: grid; grid-template-columns: 1fr auto; gap: 12px; }
// .mgr-card h3 { margin: 0 0 6px; font-size: 18px; }
// .mgr-meta { display: grid; gap: 3px; color: var(--m-muted); font-size: 13px; }

// .mgr-pill {
//   display: inline-flex;
//   align-items: center;
//   padding: 4px 9px;
//   border-radius: 999px;
//   font-size: 11px;
//   font-weight: 700;
//   letter-spacing: 0.06em;
//   text-transform: uppercase;
// }
// .mgr-pill.ok { background: #e7f8ee; color: var(--m-success); }
// .mgr-pill.off { background: #f7e6e8; color: var(--m-danger); }

// .mgr-qr { width: 130px; border: 1px solid var(--m-border); border-radius: 10px; }
// .mgr-card-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
// .mgr-link { color: var(--m-accent); text-decoration: none; }

// .mgr-dj-row { display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 10px; align-items: end; }
// .mgr-dj-list { display: grid; gap: 8px; margin-top: 12px; }
// .mgr-dj-item {
//   border: 1px solid var(--m-border);
//   border-radius: 12px;
//   padding: 10px 12px;
//   display: flex;
//   justify-content: space-between;
//   align-items: center;
//   gap: 10px;
// }
// .mgr-dj-meta { color: var(--m-muted); font-size: 12px; }

// @media (max-width: 980px) {
//   .mgr-grid { grid-template-columns: 1fr; }
// }

// @media (max-width: 620px) {
//   .mgr-root { padding: 14px; }
//   .mgr-form-row { grid-template-columns: 1fr; }
//   .mgr-card-top { grid-template-columns: 1fr; }
//   .mgr-dj-row { grid-template-columns: 1fr; }
// }
// `;

// export default function ManagerDashboard() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();

//   const [events, setEvents] = useState([]);
//   const [djs, setDjs] = useState([]);
//   const [form, setForm] = useState(emptyForm);
//   const [editingToken, setEditingToken] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [djForm, setDjForm] = useState({ username: '', password: '', event_token: '' });
//   const [djLoading, setDjLoading] = useState(false);

//   const selectedEvent = useMemo(
//     () => events.find((e) => e.event_token === editingToken) || null,
//     [events, editingToken]
//   );

//   const loadAll = async () => {
//     const [eventsRes, djsRes] = await Promise.allSettled([api.get('/my-events/'), api.get('/djs/')]);

//     if (eventsRes.status === 'fulfilled') {
//       setEvents(eventsRes.value.data || []);
//     }

//     if (djsRes.status === 'fulfilled') {
//       setDjs(djsRes.value.data || []);
//     } else {
//       setDjs([]);
//     }
//   };

//   useEffect(() => {
//     if (!user?.role) return;
//     if (user.role !== 'MANAGER') {
//       navigate('/dj/dashboard');
//       return;
//     }
//     loadAll().catch(() => {});
//   }, [user?.role, navigate]);

//   const resetForm = () => {
//     setEditingToken('');
//     setForm(emptyForm);
//   };

//   const startEdit = (event) => {
//     setEditingToken(event.event_token);
//     setForm({
//       name: event.name || '',
//       event_type: event.event_type || '',
//       postal_code: event.postal_code || '',
//       event_date: toInputDateTime(event.event_date),
//       is_active: Boolean(event.is_active),
//     });
//   };

//   const onSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     const payload = {
//       ...form,
//       event_date: form.event_date ? new Date(form.event_date).toISOString() : null,
//     };

//     try {
//       if (editingToken) await api.patch(`/events/${editingToken}/update/`, payload);
//       else await api.post('/events/create/', payload);
//       await loadAll();
//       resetForm();
//     } catch (err) {
//       console.error(err?.response?.data?.error || 'Failed to save event');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const onDelete = async (token) => {
//     const ok = window.confirm('Delete this event? This will remove all related song requests.');
//     if (!ok) return;
//     await api.delete(`/events/${token}/delete/`);
//     await loadAll();
//     if (editingToken === token) resetForm();
//   };

//   const onCreateDj = async (e) => {
//     e.preventDefault();
//     if (!djForm.username || !djForm.password) return;
//     setDjLoading(true);
//     try {
//       await api.post('/djs/create/', djForm);
//       setDjForm({ username: '', password: '', event_token: '' });
//       await loadAll();
//     } catch (err) {
//       console.error(err?.response?.data?.error || 'Failed to create DJ');
//     } finally {
//       setDjLoading(false);
//     }
//   };

//   const onDeleteDj = async (djId, username) => {
//     const ok = window.confirm(`Remove DJ "${username}"?`);
//     if (!ok) return;
//     try {
//       await api.delete(`/djs/${djId}/delete/`);
//       await loadAll();
//     } catch (err) {
//       console.error(err?.response?.data?.error || 'Failed to delete DJ');
//     }
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <main className="mgr-root">
//         <section className="mgr-shell">
//           <header className="mgr-top">
//             <div>
//               <h1>Manager Dashboard</h1>
//               <small>Event control center</small>
//             </div>
//             <button className="mgr-btn" onClick={() => { logout(); navigate('/dj/login'); }}>Logout</button>
//           </header>

//           <div className="mgr-grid">
//             <article className="mgr-panel">
//               <div className="mgr-head">
//                 <h2>{editingToken ? 'Update Event' : 'Create Event'}</h2>
//                 <p>Manage event details, assigned DJ, and availability.</p>
//               </div>

//               <div className="mgr-body">
//                 <form className="mgr-form" onSubmit={onSubmit}>
//                   <div className="mgr-form-row">
//                     <div className="mgr-field">
//                       <label>Event Name</label>
//                       <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
//                     </div>
//                     <div className="mgr-field">
//                       <label>Event Type</label>
//                       <input required value={form.event_type} onChange={(e) => setForm({ ...form, event_type: e.target.value })} />
//                     </div>
//                   </div>

//                   <div className="mgr-form-row">
//                     <div className="mgr-field">
//                       <label>Postal Code</label>
//                       <input required value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} />
//                     </div>
//                     <div className="mgr-field">
//                       <label>Date and Time</label>
//                       <input type="datetime-local" required value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} />
//                     </div>
//                   </div>

//                   <div className="mgr-form-row">
//                     <label className="mgr-check">
//                       <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
//                       Event is active
//                     </label>
//                   </div>

//                   <div className="mgr-actions">
//                     <button className="mgr-btn primary" type="submit" disabled={loading}>{editingToken ? 'Save Changes' : 'Create Event'}</button>
//                     {editingToken && <button className="mgr-btn" type="button" onClick={resetForm}>Cancel Edit</button>}
//                   </div>
//                 </form>

//                 {selectedEvent && <p style={{ color: 'var(--m-muted)', marginTop: 12 }}>Editing: {selectedEvent.name}</p>}
//               </div>
//             </article>

//             <article className="mgr-panel">
//               <div className="mgr-head">
//                 <h2>Your Events</h2>
//                 <p>{events.length} total</p>
//               </div>

//               <div className="mgr-body">
//                 <div className="mgr-list">
//                   {events.length === 0 && <p style={{ color: 'var(--m-muted)' }}>No events yet.</p>}
//                   {events.map((event) => {
//                     const qrUrl = `${baseApi}/events/${event.event_token}/qr/`;
//                     return (
//                       <div className="mgr-card" key={event.id}>
//                         <div className="mgr-card-top">
//                           <div>
//                             <h3>{event.name}</h3>
//                             <div className="mgr-meta">
//                               <span>{event.event_type} | {new Date(event.event_date).toLocaleString()}</span>
//                               <span>Postal code: {event.postal_code}</span>
//                               <span>DJ: {event.assigned_dj_username || 'Unassigned'}</span>
//                               <span>
//                                 Guest URL: <a className="mgr-link" href={event.event_url} target="_blank" rel="noreferrer">Open page</a>
//                               </span>
//                             </div>
//                           </div>

//                           <div style={{ textAlign: 'right' }}>
//                             <span className={`mgr-pill ${event.is_active ? 'ok' : 'off'}`}>{event.is_active ? 'Active' : 'Inactive'}</span>
//                             <div style={{ marginTop: 8 }}>
//                               <img className="mgr-qr" src={qrUrl} alt={`QR for ${event.name}`} />
//                               <div style={{ marginTop: 5 }}>
//                                 <a className="mgr-link" href={qrUrl} target="_blank" rel="noreferrer">Open QR</a>
//                               </div>
//                             </div>
//                           </div>
//                         </div>

//                         <div className="mgr-card-actions">
//                           <button className="mgr-btn" type="button" onClick={() => startEdit(event)}>Edit</button>
//                           <button className="mgr-btn danger" type="button" onClick={() => onDelete(event.event_token)}>Delete</button>
//                           <button className="mgr-btn" type="button" onClick={() => navigate(`/event/${event.event_token}`)}>Open Guest Page</button>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>
//             </article>
//           </div>

//           <div className="mgr-subgrid">
//             <article className="mgr-panel">
//               <div className="mgr-head">
//                 <h2>DJ Accounts</h2>
//                 <p>Create DJs with separate username/password and remove them after events are done.</p>
//               </div>
//               <div className="mgr-body">
//                 <form className="mgr-dj-row" onSubmit={onCreateDj}>
//                   <div className="mgr-field">
//                     <label>DJ Username</label>
//                     <input
//                       value={djForm.username}
//                       onChange={(e) => setDjForm({ ...djForm, username: e.target.value })}
//                       placeholder="dj_username"
//                       required
//                     />
//                   </div>
//                   <div className="mgr-field">
//                     <label>DJ Password</label>
//                     <input
//                       type="password"
//                       value={djForm.password}
//                       onChange={(e) => setDjForm({ ...djForm, password: e.target.value })}
//                       placeholder="minimum 6 characters"
//                       required
//                     />
//                   </div>
//                   <div className="mgr-field">
//                     <label>Assign Event (optional)</label>
//                     <select
//                       value={djForm.event_token}
//                       onChange={(e) => setDjForm({ ...djForm, event_token: e.target.value })}
//                     >
//                       <option value="">No event assignment</option>
//                       {events.map((event) => (
//                         <option
//                           key={event.event_token}
//                           value={event.event_token}
//                           disabled={Boolean(event.assigned_dj)}
//                         >
//                           {event.name}{event.assigned_dj ? ' (already assigned)' : ''}
//                         </option>
//                       ))}
//                     </select>
//                   </div>
//                   <button className="mgr-btn primary" type="submit" disabled={djLoading}>
//                     {djLoading ? 'Creating...' : 'Create DJ'}
//                   </button>
//                 </form>

//                 <div className="mgr-dj-list">
//                   {djs.length === 0 && <p style={{ color: 'var(--m-muted)' }}>No DJs found.</p>}
//                   {djs.map((dj) => (
//                     <div className="mgr-dj-item" key={dj.id}>
//                       <div>
//                         <strong>{dj.username}</strong>
//                         <div className="mgr-dj-meta">
//                           Active events: {dj.active_events} | Total assigned: {dj.total_events}
//                         </div>
//                       </div>
//                       <button className="mgr-btn danger" type="button" onClick={() => onDeleteDj(dj.id, dj.username)}>
//                         Remove DJ
//                       </button>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </article>
//           </div>
//         </section>
//       </main>
//     </>
//   );
// }
