import { useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@400;500;600;700&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg:     #020205;
  --bg1:    #07070f;
  --bg2:    #0c0c1a;
  --bg3:    #111126;
  --cyan:   #00f5ff;
  --purple: #b624ff;
  --pink:   #ff2d78;
  --lime:   #aaff00;
  --white:  #eeeeff;
  --dim:    #3a3858;
  --dim2:   #7a78a0;
  --glass:  rgba(255,255,255,.03);
  --gb:     rgba(255,255,255,.07);
  --ff-display: 'Orbitron', monospace;
  --ff-body:    'Rajdhani', sans-serif;
  --ease: cubic-bezier(.16,1,.3,1);
}

/* ════════════════════════════════════
   KEYFRAMES
════════════════════════════════════ */
@keyframes fadeUp   { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
@keyframes fadeIn   { from{opacity:0} to{opacity:1} }
@keyframes fadeLeft { from{opacity:0;transform:translateX(-14px)} to{opacity:1;transform:translateX(0)} }
@keyframes slideUp  { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }

@keyframes border-flow {
  0%   { background-position:0% 50%; }
  100% { background-position:400% 50%; }
}

@keyframes orb-1 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(80px,-60px) scale(1.2)} 66%{transform:translate(-40px,70px) scale(.85)} }
@keyframes orb-2 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(-70px,50px) scale(1.15)} 66%{transform:translate(60px,-40px) scale(.9)} }
@keyframes orb-3 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(40px,-80px) scale(1.1)} }

@keyframes spin-cw  { to{transform:rotate(360deg)} }
@keyframes spin-ccw { to{transform:rotate(-360deg)} }

@keyframes particle-rise {
  0%   { transform:translateY(0) translateX(0) scale(1); opacity:.8; }
  50%  { transform:translateY(-45vh) translateX(var(--sway)) scale(.7); opacity:.5; }
  100% { transform:translateY(-90vh) translateX(0) scale(.2); opacity:0; }
}

@keyframes laser-h1 { 0%{transform:translateX(-100%) rotate(-1deg);opacity:0} 10%{opacity:1} 90%{opacity:1} 100%{transform:translateX(100vw) rotate(-1deg);opacity:0} }
@keyframes laser-h2 { 0%{transform:translateX(100vw) rotate(1deg);opacity:0} 10%{opacity:.7} 90%{opacity:.7} 100%{transform:translateX(-100%) rotate(1deg);opacity:0} }
@keyframes laser-v1 { 0%{transform:translateY(-100%);opacity:0} 10%{opacity:.5} 90%{opacity:.5} 100%{transform:translateY(100vh);opacity:0} }

@keyframes scanline { 0%{top:-8%} 100%{top:108%} }

@keyframes blink      { 0%,100%{opacity:1} 50%{opacity:.15} }
@keyframes blink-soft { 0%,100%{opacity:.8} 50%{opacity:.3} }

@keyframes note-float {
  0%   { transform:translateY(0) rotate(0deg) scale(1); opacity:0; }
  8%   { opacity:.9; }
  85%  { opacity:.7; }
  100% { transform:translateY(-88vh) rotate(380deg) scale(.4); opacity:0; }
}
@keyframes note-sway {
  0%,100% { margin-left:0; }
  30%     { margin-left:22px; }
  70%     { margin-left:-18px; }
}

@keyframes star-warp { 0%{transform:scale(0) translate(-50%,-50%);opacity:0} 30%{opacity:1} 100%{transform:scale(1) translate(-50%,-50%);opacity:0} }

@keyframes ticker { from{transform:translateX(0)} to{transform:translateX(-50%)} }

@keyframes beat { 0%,100%{transform:scale(1)} 50%{transform:scale(1.06)} }

/* EQ bars */
@keyframes eq-a { 0%,100%{height:4px} 50%{height:var(--h,22px)} }
@keyframes sb1 { 0%,100%{height:4px}  50%{height:16px} }
@keyframes sb2 { 0%,100%{height:16px} 50%{height:5px}  }
@keyframes sb3 { 0%,100%{height:10px} 50%{height:18px} }
@keyframes sb4 { 0%,100%{height:7px}  50%{height:20px} }
@keyframes sb5 { 0%,100%{height:18px} 50%{height:4px}  }
@keyframes sb6 { 0%,100%{height:12px} 50%{height:16px} }

/* stat pop */
@keyframes stat-pop { 0%{transform:scale(.7);opacity:0} 70%{transform:scale(1.06)} 100%{transform:scale(1);opacity:1} }

/* card in */
@keyframes card-in { from{opacity:0;transform:translateY(10px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }

/* glow pulse */
@keyframes glow-cyan {
  0%,100% { box-shadow:0 0 12px rgba(0,245,255,.3), 0 0 28px rgba(0,245,255,.12); border-color:rgba(0,245,255,.4); }
  50%     { box-shadow:0 0 28px rgba(0,245,255,.65), 0 0 56px rgba(0,245,255,.28); border-color:rgba(0,245,255,.75); }
}
@keyframes glow-purple {
  0%,100% { box-shadow:0 0 12px rgba(182,36,255,.3), 0 0 28px rgba(182,36,255,.12); }
  50%     { box-shadow:0 0 28px rgba(182,36,255,.6),  0 0 56px rgba(182,36,255,.25); }
}

/* shimmer sweep */
@keyframes card-shimmer { 0%{transform:translateX(-100%) skewX(-15deg)} 100%{transform:translateX(300%) skewX(-15deg)} }

/* ════════════════════════════════════
   ROOT
════════════════════════════════════ */
.dj {
  min-height:100vh; background:var(--bg);
  font-family:var(--ff-body); color:var(--white);
  position:relative; overflow-x:hidden;
}

/* ── SCANLINE OVERLAY ── */
.dj-scanline {
  position:fixed; inset:0; pointer-events:none; z-index:200; overflow:hidden;
}
.dj-scanline::before {
  content:'';
  position:absolute; left:0; right:0; height:8%;
  background:linear-gradient(180deg,transparent,rgba(0,245,255,.025),transparent);
  animation:scanline 7s linear infinite;
}
.dj-scanline::after {
  content:'';
  position:fixed; inset:0;
  background:repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,245,255,.008) 3px,rgba(0,245,255,.008) 4px);
  pointer-events:none;
}

/* ── AMBIENT ORBS ── */
.dj-orbs { position:fixed; inset:0; pointer-events:none; z-index:0; }
.dj-orb  { position:absolute; border-radius:50%; mix-blend-mode:screen; }
.dj-orb-1 { width:600px;height:600px;top:-20%;left:-15%;background:radial-gradient(circle,rgba(182,36,255,.2) 0%,transparent 62%);animation:orb-1 20s ease-in-out infinite; }
.dj-orb-2 { width:500px;height:500px;bottom:-15%;right:-10%;background:radial-gradient(circle,rgba(0,245,255,.16) 0%,transparent 62%);animation:orb-2 24s ease-in-out infinite; }
.dj-orb-3 { width:350px;height:350px;top:35%;left:35%;background:radial-gradient(circle,rgba(255,45,120,.12) 0%,transparent 62%);animation:orb-3 16s ease-in-out infinite; }
.dj-orb-4 { width:200px;height:200px;top:65%;left:5%; background:radial-gradient(circle,rgba(170,255,0,.08) 0%,transparent 62%);animation:orb-1 18s 5s ease-in-out infinite; }

/* ── LASER BEAMS ── */
.dj-lasers { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
.dj-laser  { position:absolute; }
.dj-laser-h1 { top:22%; left:0; width:100%; height:1.5px; background:linear-gradient(90deg,transparent,rgba(0,245,255,.45),transparent); filter:blur(.5px); animation:laser-h1 11s 1s ease-in-out infinite; }
.dj-laser-h2 { top:58%; left:0; width:100%; height:1px;   background:linear-gradient(90deg,transparent,rgba(182,36,255,.4),transparent); filter:blur(.5px); animation:laser-h2 15s 4s ease-in-out infinite; }
.dj-laser-h3 { top:78%; left:0; width:100%; height:1px;   background:linear-gradient(90deg,transparent,rgba(255,45,120,.3),transparent); filter:blur(.5px); animation:laser-h1 19s 8s ease-in-out infinite; }
.dj-laser-v1 { top:0; left:28%; width:1px; height:100%; background:linear-gradient(180deg,transparent,rgba(0,245,255,.25),transparent); filter:blur(.5px); animation:laser-v1 13s 3s ease-in-out infinite; }

/* ── PARTICLES ── */
.dj-particles { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
.dj-particle  { position:absolute; border-radius:50%; animation:particle-rise linear infinite; }

/* ── MUSIC NOTES ── */
.dj-notes { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
.dj-note  { position:absolute; bottom:-40px; font-size:20px; filter:drop-shadow(0 0 6px currentColor); animation:note-float linear infinite, note-sway ease-in-out infinite; }

/* ── WARP STARS ── */
.dj-stars { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
.dj-star  { position:absolute; top:50%; left:50%; border-radius:50%; animation:star-warp linear infinite; }

/* ════════════════════════════════════
   INNER WRAP
════════════════════════════════════ */
.dj-inner { position:relative; z-index:1; max-width:1500px; margin:0 auto; }

/* ── TICKER ── */
.dj-ticker {
  overflow:hidden; border-bottom:1px solid rgba(0,245,255,.1);
  background:rgba(0,245,255,.025); padding:9px 0;
  white-space:nowrap; position:sticky; top:0; z-index:100;
  backdrop-filter:blur(14px);
}
.dj-ticker-track { display:inline-flex; gap:52px; animation:ticker 20s linear infinite; }
.dj-ticker-item  { display:inline-flex; align-items:center; gap:10px; font-family:var(--ff-display); font-size:9px; letter-spacing:.22em; text-transform:uppercase; color:rgba(0,245,255,.45); }
.dj-ticker-dot   { width:4px; height:4px; border-radius:50%; background:var(--cyan); box-shadow:0 0 6px var(--cyan); }

/* ── TOP BAR ── */
.dj-top {
  display:flex; align-items:center; justify-content:space-between;
  padding:22px 44px; gap:20px;
  border-bottom:1px solid rgba(0,245,255,.07);
  background:linear-gradient(180deg,rgba(0,245,255,.04) 0%,transparent 100%);
  animation:fadeIn .7s var(--ease) both;
}
.dj-top-l { display:flex; align-items:center; gap:18px; }
.dj-top-r { display:flex; align-items:center; gap:12px; }

/* logo mark */
.dj-logo-wrap { position:relative; width:52px; height:52px; flex-shrink:0; }
.dj-logo-ring-1 {
  position:absolute; inset:0; border-radius:50%;
  border:1.5px solid rgba(0,245,255,.3);
  animation:spin-cw 14s linear infinite;
}
.dj-logo-ring-1-dot {
  position:absolute; width:6px; height:6px; border-radius:50%;
  top:50%; left:-1px; transform:translateY(-50%);
  background:var(--cyan); box-shadow:0 0 8px var(--cyan),0 0 16px rgba(0,245,255,.4);
}
.dj-logo-ring-2 {
  position:absolute; inset:6px; border-radius:50%;
  border:1px dashed rgba(182,36,255,.2);
  animation:spin-ccw 20s linear infinite;
}
.dj-logo-core {
  position:absolute; inset:12px; border-radius:50%;
  background:linear-gradient(135deg,var(--purple),var(--cyan));
  display:grid; place-items:center;
  font-family:var(--ff-display); font-size:14px; font-weight:900; color:#000;
  box-shadow:0 0 22px rgba(182,36,255,.5);
  animation:beat 2.4s ease-in-out infinite;
}

.dj-brand-name {
  font-family:var(--ff-display); font-size:18px; font-weight:900; letter-spacing:.12em;
  background:linear-gradient(90deg,var(--cyan),var(--purple),var(--pink),var(--lime),var(--cyan));
  background-size:300%;
  -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
  animation:border-flow 5s linear infinite;
}
.dj-brand-sub { font-size:10px; color:var(--dim2); letter-spacing:.2em; text-transform:uppercase; margin-top:2px; }

/* live badge */
.dj-live {
  display:flex; align-items:center; gap:8px; padding:7px 16px; border-radius:99px;
  background:rgba(0,245,255,.05); border:1px solid rgba(0,245,255,.18);
  font-family:var(--ff-display); font-size:9px; color:var(--cyan); font-weight:700; letter-spacing:.18em;
  max-width:200px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
}
.dj-live-dot {
  width:7px; height:7px; border-radius:50%; flex-shrink:0;
  background:var(--cyan); box-shadow:0 0 10px var(--cyan),0 0 20px rgba(0,245,255,.4);
  animation:blink 1.2s ease-in-out infinite;
}

/* top EQ bars */
.dj-top-eq { display:flex; align-items:flex-end; gap:2.5px; height:20px; }
.dj-top-eq-b { width:3.5px; border-radius:2px 2px 0 0; }
.dj-top-eq-b:nth-child(1){height:4px; background:var(--cyan); animation:sb1 .55s ease-in-out infinite}
.dj-top-eq-b:nth-child(2){height:16px;background:var(--purple);animation:sb2 .7s .1s ease-in-out infinite}
.dj-top-eq-b:nth-child(3){height:10px;background:var(--pink); animation:sb3 .5s .2s ease-in-out infinite}
.dj-top-eq-b:nth-child(4){height:7px; background:var(--lime); animation:sb4 .8s .05s ease-in-out infinite}
.dj-top-eq-b:nth-child(5){height:18px;background:var(--cyan); animation:sb5 .6s .15s ease-in-out infinite}
.dj-top-eq-b:nth-child(6){height:12px;background:var(--purple);animation:sb6 .65s .25s ease-in-out infinite}

/* ── BUTTONS ── */
.btn {
  height:42px; padding:0 20px; border-radius:12px;
  border:1px solid rgba(255,255,255,.07); background:var(--bg1);
  color:var(--dim2); font-family:var(--ff-display); font-size:10px; font-weight:700; letter-spacing:.12em;
  cursor:pointer; display:inline-flex; align-items:center; gap:8px;
  transition:all .2s var(--ease);
}
.btn:hover { border-color:rgba(0,245,255,.3); color:var(--white); background:rgba(0,245,255,.06); }

.btn-glow {
  position:relative; padding:1.5px; border-radius:14px; border:none;
  background:linear-gradient(90deg,var(--purple),var(--cyan),var(--pink),var(--lime),var(--purple));
  background-size:400%; animation:border-flow 3s linear infinite; cursor:pointer;
}
.btn-glow-inner {
  display:flex; align-items:center; justify-content:center; gap:8px;
  height:40px; padding:0 22px; border-radius:13px;
  background:linear-gradient(135deg,#100820,var(--bg2));
  color:var(--cyan); font-family:var(--ff-display); font-size:10px; font-weight:700; letter-spacing:.16em;
  white-space:nowrap; transition:all .2s; cursor:pointer; border:none;
}
.btn-glow-inner:hover { background:linear-gradient(135deg,#1a0a2e,#0a1020); color:var(--white); }

.btn-danger {
  border-color:rgba(255,45,120,.2); color:var(--pink); background:rgba(255,45,120,.05);
}
.btn-danger:hover { border-color:rgba(255,45,120,.5); background:rgba(255,45,120,.1); color:var(--pink); }

/* ── SELECT ── */
.dj-select {
  height:42px; padding:0 14px; border-radius:12px;
  background:var(--bg1); border:1px solid rgba(0,245,255,.15);
  color:var(--white); font-family:var(--ff-display); font-size:10px; letter-spacing:.1em;
  cursor:pointer; outline:none; appearance:none; min-width:160px;
}
.dj-select:focus { border-color:rgba(0,245,255,.4); }
.dj-select option { background:var(--bg1); }

/* ── EQ CANVAS STRIP ── */
.dj-eq-strip {
  height:60px; background:linear-gradient(180deg,rgba(0,245,255,.04) 0%,transparent 100%);
  border-bottom:1px solid rgba(0,245,255,.07); overflow:hidden;
}
.dj-eq-canvas { width:100%; height:100%; display:block; }

/* ── CONTENT ── */
.dj-body { padding:32px 44px; }

/* ── NOW PLAYING BANNER ── */
.dj-now {
  display:flex; align-items:center; gap:22px;
  padding:20px 28px; margin-bottom:28px; border-radius:20px;
  background:linear-gradient(135deg,rgba(0,245,255,.06),rgba(182,36,255,.04));
  border:1px solid rgba(0,245,255,.22);
  animation:glow-cyan 2.5s ease-in-out infinite, fadeUp .5s var(--ease) both;
  position:relative; overflow:hidden;
}
.dj-now::before {
  content:''; position:absolute; top:0; left:0; right:0; height:2px;
  background:linear-gradient(90deg,var(--cyan),var(--purple),var(--pink),var(--lime),var(--cyan));
  background-size:400%; animation:border-flow 3s linear infinite;
}
/* shimmer sweep */
.dj-now::after {
  content:''; position:absolute; inset:0;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.025),transparent);
  background-size:200%; animation:border-flow 4s linear infinite;
}
.dj-now-disk-wrap { position:relative; width:58px; height:58px; flex-shrink:0; }
.dj-now-ring-1 { position:absolute; inset:0;   border-radius:50%; border:1.5px solid rgba(0,245,255,.35); animation:spin-cw  5s linear infinite; }
.dj-now-ring-2 { position:absolute; inset:5px; border-radius:50%; border:1px dashed rgba(182,36,255,.25); animation:spin-ccw 8s linear infinite; }
.dj-now-disk   {
  position:absolute; inset:11px; border-radius:50%;
  background:repeating-conic-gradient(#04040f 0deg,#0a0a1e 6deg,#04040f 12deg);
  border:2px solid rgba(0,245,255,.35); display:grid; place-items:center;
  animation:spin-cw 3s linear infinite; box-shadow:0 0 18px rgba(0,245,255,.25);
}
.dj-now-disk::after {
  content:''; width:8px; height:8px; border-radius:50%;
  background:radial-gradient(circle,var(--cyan),var(--purple));
  box-shadow:0 0 10px var(--cyan);
}
.dj-now-info { flex:1; min-width:0; }
.dj-now-label {
  font-family:var(--ff-display); font-size:9px; color:var(--cyan);
  letter-spacing:.22em; text-transform:uppercase; margin-bottom:6px;
}
.dj-now-title {
  font-family:var(--ff-display); font-size:20px; font-weight:900; letter-spacing:.06em;
  background:linear-gradient(90deg,var(--white),var(--cyan));
  -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
}
.dj-now-meta { font-size:14px; color:var(--dim2); margin-top:4px; }
.dj-now-eq {
  display:flex; align-items:flex-end; gap:3px; height:38px; flex-shrink:0;
}
.dj-now-eq-b { border-radius:2px 2px 0 0; flex-shrink:0; }
.dj-now-eq-b:nth-child(1){width:3.5px;--h:10px;background:var(--cyan); animation:eq-a .5s ease-in-out infinite}
.dj-now-eq-b:nth-child(2){width:3.5px;--h:26px;background:var(--purple);animation:eq-a .7s .1s ease-in-out infinite}
.dj-now-eq-b:nth-child(3){width:3.5px;--h:18px;background:var(--pink);  animation:eq-a .55s .2s ease-in-out infinite}
.dj-now-eq-b:nth-child(4){width:3.5px;--h:32px;background:var(--lime);  animation:eq-a .8s .05s ease-in-out infinite}
.dj-now-eq-b:nth-child(5){width:3.5px;--h:14px;background:var(--cyan);  animation:eq-a .6s .15s ease-in-out infinite}
.dj-now-eq-b:nth-child(6){width:3.5px;--h:22px;background:var(--purple);animation:eq-a .65s .25s ease-in-out infinite}
.dj-now-eq-b:nth-child(7){width:3.5px;--h:36px;background:var(--pink);  animation:eq-a .5s .1s ease-in-out infinite}
.dj-now-eq-b:nth-child(8){width:3.5px;--h:16px;background:var(--lime);  animation:eq-a .75s .3s ease-in-out infinite}

/* ── STAT CARDS ── */
.dj-stats {
  display:grid; grid-template-columns:repeat(3,1fr); gap:16px; margin-bottom:28px;
  animation:fadeUp .5s .08s var(--ease) both;
}
.dj-stat {
  background:var(--bg1); border:1px solid rgba(255,255,255,.06); border-radius:20px;
  padding:22px 24px; display:flex; align-items:center; gap:16px;
  position:relative; overflow:hidden;
  transition:transform .2s, border-color .2s, box-shadow .2s;
  animation:stat-pop .5s var(--ease) both;
}
.dj-stat:hover { transform:translateY(-3px); box-shadow:0 10px 32px rgba(0,0,0,.6); }
.dj-stat::before {
  content:''; position:absolute; top:0; left:0; right:0; height:2px;
  background:linear-gradient(90deg,var(--purple),var(--cyan),var(--pink),var(--lime),var(--purple));
  background-size:300%; animation:border-flow 5s linear infinite;
}
/* shimmer sweep on stat */
.dj-stat-shimmer {
  position:absolute; inset:0; pointer-events:none; overflow:hidden; border-radius:20px;
}
.dj-stat-shimmer::after {
  content:''; position:absolute; top:0; bottom:0; width:40%;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.03),transparent);
  animation:card-shimmer 6s ease-in-out infinite;
}
/* stat icons — spinning rings */
.dj-stat-ring-wrap { position:relative; width:52px; height:52px; flex-shrink:0; }
.dj-stat-ring-1 { position:absolute; inset:0;    border-radius:50%; border:1.5px solid rgba(0,245,255,.2);  animation:spin-cw  12s linear infinite; }
.dj-stat-ring-2 { position:absolute; inset:-4px; border-radius:50%; border:1px dashed rgba(182,36,255,.12); animation:spin-ccw 8s  linear infinite; }
.dj-stat-icon-core {
  position:absolute; inset:10px; border-radius:50%;
  display:grid; place-items:center; font-size:18px;
}
.dj-stat-icon-core.c { background:rgba(0,245,255,.1);    border:1px solid rgba(0,245,255,.18); }
.dj-stat-icon-core.p { background:rgba(182,36,255,.1);   border:1px solid rgba(182,36,255,.18); }
.dj-stat-icon-core.k { background:rgba(255,45,120,.1);   border:1px solid rgba(255,45,120,.18); }
.dj-stat-val {
  font-family:var(--ff-display); font-size:38px; font-weight:900;
  line-height:1; letter-spacing:-.02em;
}
.dj-stat-val.c { color:var(--cyan); }
.dj-stat-val.p { color:var(--purple); }
.dj-stat-val.k { color:var(--pink); text-shadow:0 0 14px rgba(255,45,120,.4); }
.dj-stat-lbl { font-family:var(--ff-display); font-size:9px; color:var(--dim2); text-transform:uppercase; letter-spacing:.18em; margin-top:5px; }

/* ── COLUMNS ── */
.dj-cols {
  display:grid; grid-template-columns:1fr 1fr; gap:22px;
  animation:fadeUp .5s .16s var(--ease) both;
}

/* ── PANEL ── */
.dj-panel {
  background:var(--bg1); border-radius:22px; overflow:hidden;
  border:1px solid rgba(0,245,255,.08); position:relative;
}
.dj-panel::before {
  content:''; position:absolute; top:0; left:0; right:0; height:2px;
  background:linear-gradient(90deg,transparent,rgba(0,245,255,.3),var(--purple),var(--pink),transparent);
  background-size:300%; animation:border-flow 4s linear infinite;
}

.dj-panel-head {
  padding:18px 24px; border-bottom:1px solid rgba(0,245,255,.07);
  display:flex; align-items:center; justify-content:space-between;
  background:linear-gradient(135deg,rgba(0,245,255,.04),var(--bg1));
}
.dj-panel-head-l { display:flex; align-items:center; gap:12px; }
.dj-ph-icon {
  width:38px; height:38px; border-radius:10px; display:grid; place-items:center; font-size:17px;
  transition:all .2s;
}
.dj-ph-icon.c { background:rgba(0,245,255,.08);  border:1px solid rgba(0,245,255,.15); }
.dj-ph-icon.p { background:rgba(182,36,255,.08); border:1px solid rgba(182,36,255,.15); }
.dj-ph-title {
  font-family:var(--ff-display); font-size:13px; font-weight:700;
  letter-spacing:.14em; color:var(--white);
}
.dj-ph-sub { font-size:12px; color:var(--dim2); margin-top:2px; }
.dj-ph-count {
  font-family:var(--ff-display); font-size:11px; padding:4px 14px; border-radius:99px;
  background:rgba(0,245,255,.06); border:1px solid rgba(0,245,255,.15);
  color:var(--cyan); letter-spacing:.1em;
}

.dj-panel-body {
  padding:16px; max-height:62vh; overflow-y:auto;
  display:flex; flex-direction:column; gap:10px;
}
.dj-panel-body::-webkit-scrollbar { width:3px; }
.dj-panel-body::-webkit-scrollbar-thumb { background:rgba(0,245,255,.2); border-radius:2px; }

/* ── EMPTY STATE ── */
.dj-empty {
  display:flex; flex-direction:column; align-items:center; justify-content:center;
  gap:12px; padding:52px 20px;
  color:var(--dim2); font-family:var(--ff-display); font-size:11px; letter-spacing:.12em;
  text-align:center;
}
.dj-empty-icon { font-size:40px; opacity:.2; filter:grayscale(1); }

/* ── SONG CARD ── */
.dj-sc {
  background:var(--bg2); border:1px solid rgba(255,255,255,.06); border-radius:15px;
  padding:15px 18px;
  transition:border-color .2s, transform .15s, box-shadow .2s;
  animation:card-in .35s var(--ease) both;
  position:relative; overflow:hidden;
}
.dj-sc::before {
  content:''; position:absolute; top:0; left:0; right:0; height:1px;
  background:linear-gradient(90deg,transparent,rgba(0,245,255,.1),transparent);
}
.dj-sc:hover { border-color:rgba(0,245,255,.22); transform:translateY(-2px); box-shadow:0 8px 24px rgba(0,0,0,.45); }
.dj-sc.hot {
  border-color:rgba(0,245,255,.38);
  background:linear-gradient(135deg,rgba(0,245,255,.05),var(--bg2));
  animation:glow-cyan 2.5s ease-in-out infinite, card-in .35s var(--ease) both;
}

.dj-sc-top  { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:12px; }
.dj-sc-song {
  font-family:var(--ff-display); font-size:15px; letter-spacing:.06em; margin-bottom:4px; line-height:1.2;
  background:linear-gradient(90deg,var(--white),rgba(238,238,255,.75));
  -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
}
.dj-sc-meta { font-size:13px; color:var(--dim2); font-weight:500; }

.dj-sc-badge {
  font-family:var(--ff-display); font-size:9px; letter-spacing:.12em;
  padding:4px 10px; border-radius:6px; flex-shrink:0; white-space:nowrap;
  display:flex; align-items:center; gap:5px;
}
.dj-sc-badge.live { background:rgba(0,245,255,.1); color:var(--cyan); border:1px solid rgba(0,245,255,.25); animation:blink-soft .9s ease-in-out infinite; }
.dj-sc-badge.pos  { background:rgba(182,36,255,.07); color:var(--dim2); border:1px solid rgba(182,36,255,.15); }

/* mini EQ on live badge */
.dj-sc-eq { display:inline-flex; align-items:flex-end; gap:1.5px; height:12px; }
.dj-sc-eq span { width:2.5px; border-radius:1px; background:var(--cyan); }
.dj-sc-eq span:nth-child(1){animation:eq-a .5s ease-in-out infinite;--h:5px}
.dj-sc-eq span:nth-child(2){animation:eq-a .65s .1s ease-in-out infinite;--h:10px}
.dj-sc-eq span:nth-child(3){animation:eq-a .55s .2s ease-in-out infinite;--h:7px}

.dj-sc-btns { display:flex; gap:8px; flex-wrap:wrap; }
.act {
  height:34px; padding:0 16px; border-radius:9px; border:none;
  font-family:var(--ff-display); font-size:9px; font-weight:700; letter-spacing:.12em;
  cursor:pointer; transition:all .15s var(--ease);
  display:flex; align-items:center; gap:6px;
}
.act:hover { transform:translateY(-1px); filter:brightness(1.25); }
.act.ok   { background:rgba(170,255,0,.1);  color:var(--lime);   border:1px solid rgba(170,255,0,.25); }
.act.bad  { background:rgba(255,45,120,.1); color:var(--pink);   border:1px solid rgba(255,45,120,.25); }
.act.play { background:rgba(0,245,255,.1);  color:var(--cyan);   border:1px solid rgba(0,245,255,.25); }
.act.done { background:rgba(182,36,255,.08);color:var(--purple); border:1px solid rgba(182,36,255,.2); }

/* ── RESPONSIVE ── */
@media(max-width:1100px) { .dj-cols { grid-template-columns:1fr; } }
@media(max-width:860px)  { .dj-stats { grid-template-columns:1fr 1fr; } .dj-body,.dj-top { padding-left:22px; padding-right:22px; } }
@media(max-width:520px)  { .dj-stats { grid-template-columns:1fr; } }
`;

// ── Canvas EQ ─────────────────────────────────────────────────
function EQCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d');
    const BAR_COUNT = 60;
    let heights = Array.from({length:BAR_COUNT}, () => Math.random()*30+6);
    let targets = Array.from({length:BAR_COUNT}, () => Math.random()*50+6);
    let raf;
    const COLORS = ['rgba(0,245,255,.9)','rgba(182,36,255,.8)','rgba(255,45,120,.75)','rgba(170,255,0,.7)'];
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize(); window.addEventListener('resize', resize);
    const draw = () => {
      const {width:W, height:H} = c;
      ctx.clearRect(0,0,W,H);
      const bw = W / BAR_COUNT;
      heights = heights.map((h,i) => {
        if (Math.abs(h - targets[i]) < 1) targets[i] = Math.random()*H*.92+4;
        return h + (targets[i]-h)*0.1;
      });
      heights.forEach((h,i) => {
        const x = i*bw;
        const grad = ctx.createLinearGradient(0,H,0,H-h);
        const col = COLORS[i%4];
        grad.addColorStop(0, col);
        grad.addColorStop(1, 'rgba(255,255,255,.35)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x+1, H-h, bw-2, h, [2,2,0,0]);
        ctx.fill();
        // peak
        ctx.fillStyle = 'rgba(255,255,255,.7)';
        ctx.fillRect(x+1, H-h-2, bw-2, 2);
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="dj-eq-canvas" />;
}

// ── Particle config ───────────────────────────────────────────
const PARTICLES = [
  {l:5,  s:3, dur:9,  delay:0,  color:'rgba(0,245,255,.6)',   sway:'18px'},
  {l:12, s:2, dur:12, delay:2,  color:'rgba(182,36,255,.55)', sway:'-15px'},
  {l:20, s:4, dur:8,  delay:5,  color:'rgba(255,45,120,.5)',  sway:'22px'},
  {l:28, s:2, dur:14, delay:1,  color:'rgba(170,255,0,.5)',   sway:'-20px'},
  {l:35, s:3, dur:10, delay:7,  color:'rgba(0,245,255,.45)',  sway:'16px'},
  {l:45, s:2, dur:11, delay:3,  color:'rgba(182,36,255,.5)',  sway:'-18px'},
  {l:55, s:4, dur:9,  delay:6,  color:'rgba(255,45,120,.45)', sway:'20px'},
  {l:63, s:2, dur:13, delay:0,  color:'rgba(0,245,255,.5)',   sway:'-14px'},
  {l:72, s:3, dur:8,  delay:4,  color:'rgba(170,255,0,.45)',  sway:'18px'},
  {l:80, s:2, dur:15, delay:2,  color:'rgba(182,36,255,.4)',  sway:'-22px'},
  {l:88, s:3, dur:10, delay:8,  color:'rgba(255,45,120,.5)',  sway:'16px'},
  {l:95, s:2, dur:12, delay:1,  color:'rgba(0,245,255,.45)',  sway:'-18px'},
];

// ── Music notes config ────────────────────────────────────────
const NOTES = [
  {l:7,  note:'♪', color:'rgba(0,245,255,.7)',   dur:10, delay:0,  size:18, sw:3.5},
  {l:18, note:'♫', color:'rgba(182,36,255,.65)', dur:14, delay:3,  size:22, sw:4},
  {l:30, note:'♩', color:'rgba(255,45,120,.6)',  dur:11, delay:6,  size:16, sw:3},
  {l:42, note:'♬', color:'rgba(170,255,0,.6)',   dur:13, delay:1,  size:20, sw:4.5},
  {l:55, note:'🎵', color:'rgba(0,245,255,.55)',  dur:9,  delay:8,  size:17, sw:3.5},
  {l:67, note:'♪', color:'rgba(182,36,255,.6)',  dur:15, delay:4,  size:19, sw:4},
  {l:78, note:'♫', color:'rgba(255,45,120,.55)', dur:10, delay:2,  size:21, sw:3},
  {l:88, note:'🎶', color:'rgba(170,255,0,.55)',  dur:12, delay:7,  size:18, sw:4.5},
];

// ── Warp stars ────────────────────────────────────────────────
const STARS = Array.from({length:36}, (_,i) => ({
  angle: (i/36)*360,
  size:  1.5 + Math.random()*2.5,
  dur:   2 + Math.random()*4,
  delay: Math.random()*6,
  dist:  100 + Math.random()*45,
}));

// ── Ticker items ──────────────────────────────────────────────
const TICKER = [
  '⚡ DJ LIVE','🎧 QUEUE ACTIVE','🎤 REQUESTS OPEN','🌐 SYSTEM ONLINE',
  '🔊 DROPPING SETS','💠 CONTROL ROOM','🎛️ ON THE DECKS','⚡ FLOOR LIT',
  '⚡ DJ LIVE','🎧 QUEUE ACTIVE','🎤 REQUESTS OPEN','🌐 SYSTEM ONLINE',
  '🔊 DROPPING SETS','💠 CONTROL ROOM','🎛️ ON THE DECKS','⚡ FLOOR LIT',
];

export default function DJDashboard() {
  const {user, logout}                  = useAuth();
  const navigate                        = useNavigate();
  const [events, setEvents]             = useState([]);
  const [selectedToken, setSelected]    = useState('');
  const [pending, setPending]           = useState([]);
  const [queue,   setQueue]             = useState([]);
  const [eventName, setEventName]       = useState('');
  const nowPlaying = useMemo(() => queue.find(s => s.status === 'NOW_PLAYING'), [queue]);

  const loadEvents = async () => {
    const res  = await api.get('/my-events/');
    const list = res.data || [];
    setEvents(list);
    if (list.length && !selectedToken) setSelected(list[0].event_token);
  };
  const loadData = async (token) => {
    if (!token) { setPending([]); setQueue([]); setEventName(''); return; }
    const res = await api.get(`/events/${token}/dj/`);
    setPending(res.data.pending_requests || []);
    setQueue(res.data.queue || []);
    setEventName(res.data.name || '');
  };
  useEffect(() => { loadEvents().catch(() => {}); }, []);
  useEffect(() => { loadData(selectedToken).catch(() => {}); }, [selectedToken]);
  useEffect(() => {
    const t = setInterval(() => {
      loadEvents().catch(() => {});
      loadData(selectedToken).catch(() => {});
    }, 2500);
    return () => clearInterval(t);
  }, [selectedToken]);

  const action = async (id, ep) => {
    await api.post(`/song/${id}/${ep}/`);
    await loadData(selectedToken);
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="dj">

        {/* ── SCANLINE ── */}
        <div className="dj-scanline" aria-hidden="true" />

        {/* ── AMBIENT ORBS ── */}
        <div className="dj-orbs" aria-hidden="true">
          <div className="dj-orb dj-orb-1" />
          <div className="dj-orb dj-orb-2" />
          <div className="dj-orb dj-orb-3" />
          <div className="dj-orb dj-orb-4" />
        </div>

        {/* ── LASER BEAMS ── */}
        <div className="dj-lasers" aria-hidden="true">
          <div className="dj-laser dj-laser-h1" />
          <div className="dj-laser dj-laser-h2" />
          <div className="dj-laser dj-laser-h3" />
          <div className="dj-laser dj-laser-v1" />
        </div>

        {/* ── PARTICLES ── */}
        <div className="dj-particles" aria-hidden="true">
          {PARTICLES.map((p,i) => (
            <div key={i} className="dj-particle" style={{
              left:`${p.l}%`, bottom:0, width:p.s, height:p.s,
              background:p.color, boxShadow:`0 0 ${p.s*3}px ${p.color}`,
              '--sway':p.sway,
              animationDuration:`${p.dur}s`, animationDelay:`${p.delay}s`,
            }}/>
          ))}
        </div>

        {/* ── MUSIC NOTES ── */}
        <div className="dj-notes" aria-hidden="true">
          {NOTES.map((n,i) => (
            <span key={i} className="dj-note" style={{
              left:`${n.l}%`, fontSize:n.size, color:n.color,
              animationDuration:`${n.dur}s, ${n.sw}s`,
              animationDelay:`${n.delay}s, ${n.delay*.5}s`,
            }}>{n.note}</span>
          ))}
        </div>

        {/* ── WARP STARS ── */}
        <div className="dj-stars" aria-hidden="true">
          {STARS.map((s,i) => {
            const rad = (s.angle*Math.PI)/180;
            return (
              <div key={i} className="dj-star" style={{
                width:s.size, height:s.size,
                background: i%3===0 ? 'var(--cyan)' : i%3===1 ? 'var(--purple)' : 'var(--pink)',
                boxShadow:`0 0 ${s.size*2}px currentColor`,
                transform:`translate(calc(-50% + ${Math.cos(rad)*s.dist}px), calc(-50% + ${Math.sin(rad)*s.dist}px))`,
                animationDuration:`${s.dur}s`, animationDelay:`${s.delay}s`,
              }}/>
            );
          })}
        </div>

        <div className="dj-inner">

          {/* ── TICKER ── */}
          <div className="dj-ticker">
            <div className="dj-ticker-track">
              {TICKER.map((item,i) => (
                <span key={i} className="dj-ticker-item">
                  <span className="dj-ticker-dot"/>{item}
                </span>
              ))}
            </div>
          </div>

          {/* ── TOP BAR ── */}
          <header className="dj-top">
            <div className="dj-top-l">
              <div className="dj-logo-wrap">
                <div className="dj-logo-ring-1"><div className="dj-logo-ring-1-dot"/></div>
                <div className="dj-logo-ring-2"/>
                <div className="dj-logo-core">DJ</div>
              </div>
              <div>
                <div className="dj-brand-name">NIGHTQUEUE</div>
                <div className="dj-brand-sub">Live Control Room · {user?.username}</div>
              </div>
              {eventName && (
                <div className="dj-live">
                  <div className="dj-live-dot"/>
                  {eventName}
                </div>
              )}
            </div>
            <div className="dj-top-r">
              <div className="dj-top-eq">
                {[1,2,3,4,5,6].map(i => <div key={i} className="dj-top-eq-b"/>)}
              </div>
              {events.length > 1 && (
                <select className="dj-select" value={selectedToken} onChange={e => setSelected(e.target.value)}>
                  {events.map(ev => <option key={ev.event_token} value={ev.event_token}>{ev.name}</option>)}
                </select>
              )}
              <button className="btn" onClick={() => loadData(selectedToken)}>↺ SYNC</button>
              <div className="btn-glow">
                <button className="btn-glow-inner btn-danger" onClick={() => { logout(); navigate('/dj/login'); }}>
                  EXIT →
                </button>
              </div>
            </div>
          </header>

          {/* ── EQ CANVAS STRIP ── */}
          <div className="dj-eq-strip"><EQCanvas /></div>

          <div className="dj-body">

            {/* ── NOW PLAYING ── */}
            {nowPlaying && (
              <div className="dj-now">
                <div className="dj-now-disk-wrap">
                  <div className="dj-now-ring-1"/>
                  <div className="dj-now-ring-2"/>
                  <div className="dj-now-disk"/>
                </div>
                <div className="dj-now-info">
                  <div className="dj-now-label">♪ Now Playing</div>
                  <div className="dj-now-title">{nowPlaying.song_title}</div>
                  <div className="dj-now-meta">{nowPlaying.artist} · {nowPlaying.guest_name || 'Anonymous'}</div>
                </div>
                <div className="dj-now-eq">
                  {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="dj-now-eq-b"/>)}
                </div>
              </div>
            )}

            {/* ── STATS ── */}
            <div className="dj-stats">
              {[
                {icon:'🎤', val:pending.length, lbl:'Pending',     icls:'c', vcls:'c'},
                {icon:'📋', val:queue.length,   lbl:'In Queue',    icls:'p', vcls:'p'},
                {icon:'▶',  val:nowPlaying?1:0, lbl:'Now Playing', icls:'k', vcls:'k'},
              ].map(({icon,val,lbl,icls,vcls}) => (
                <div className="dj-stat" key={lbl}>
                  <div className="dj-stat-shimmer"/>
                  <div className="dj-stat-ring-wrap">
                    <div className="dj-stat-ring-1"/>
                    <div className="dj-stat-ring-2"/>
                    <div className={`dj-stat-icon-core ${icls}`}>{icon}</div>
                  </div>
                  <div>
                    <div className={`dj-stat-val ${vcls}`}>{val}</div>
                    <div className="dj-stat-lbl">{lbl}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* ── COLUMNS ── */}
            <div className="dj-cols">

              {/* PENDING */}
              <div className="dj-panel">
                <div className="dj-panel-head">
                  <div className="dj-panel-head-l">
                    <div className="dj-ph-icon c">🎤</div>
                    <div>
                      <div className="dj-ph-title">PENDING REQUESTS</div>
                      <div className="dj-ph-sub">Awaiting your approval</div>
                    </div>
                  </div>
                  <span className="dj-ph-count">{pending.length}</span>
                </div>
                <div className="dj-panel-body">
                  {pending.length === 0
                    ? <div className="dj-empty"><div className="dj-empty-icon">🎶</div>Queue is clear</div>
                    : pending.map(s => (
                      <div className="dj-sc" key={s.id}>
                        <div className="dj-sc-top">
                          <div>
                            <div className="dj-sc-song">{s.song_title}</div>
                            <div className="dj-sc-meta">{s.artist} · {s.guest_name || 'Anonymous'}</div>
                          </div>
                        </div>
                        <div className="dj-sc-btns">
                          <button className="act ok"  onClick={() => action(s.id,'approve')}>✓ APPROVE</button>
                          <button className="act bad" onClick={() => action(s.id,'reject')}>✕ REJECT</button>
                        </div>
                      </div>
                    ))
                  }
                </div>
              </div>

              {/* QUEUE */}
              <div className="dj-panel">
                <div className="dj-panel-head">
                  <div className="dj-panel-head-l">
                    <div className="dj-ph-icon p">🎧</div>
                    <div>
                      <div className="dj-ph-title">LIVE QUEUE</div>
                      <div className="dj-ph-sub">Approved & ready to drop</div>
                    </div>
                  </div>
                  <span className="dj-ph-count">{queue.length}</span>
                </div>
                <div className="dj-panel-body">
                  {queue.length === 0
                    ? <div className="dj-empty"><div className="dj-empty-icon">📭</div>Nothing queued yet</div>
                    : queue.map((s,i) => (
                      <div className={`dj-sc${s.status==='NOW_PLAYING'?' hot':''}`} key={s.id}>
                        <div className="dj-sc-top">
                          <div>
                            <div className="dj-sc-song">{s.song_title}</div>
                            <div className="dj-sc-meta">{s.artist} · {s.guest_name || 'Anonymous'}</div>
                          </div>
                          <span className={`dj-sc-badge ${s.status==='NOW_PLAYING'?'live':'pos'}`}>
                            {s.status==='NOW_PLAYING'
                              ? <><div className="dj-sc-eq"><span/><span/><span/></div>LIVE</>
                              : `#${i+1}`
                            }
                          </span>
                        </div>
                        <div className="dj-sc-btns">
                          {s.status !== 'NOW_PLAYING' && (
                            <button className="act play" onClick={() => action(s.id,'now-playing')}>▶ PLAY NOW</button>
                          )}
                          <button className="act done" onClick={() => action(s.id,'played')}>✓ PLAYED</button>
                        </div>
                      </div>
                    ))
                  }
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </>
  );
}





// import { useEffect, useMemo, useState, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import api from '../services/api';
// import { useAuth } from '../context/AuthContext';

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:wght@400;500&family=Barlow:wght@400;500;600;700;800&display=swap');

// *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

// :root {
//   --bg:    #040202;
//   --bg1:   #0a0504;
//   --bg2:   #110806;
//   --bg3:   #180d0a;
//   --fire:  #ff4400;
//   --amber: #ffaa00;
//   --heat:  #ff7722;
//   --ember: #ff2200;
//   --lava:  #ff6600;
//   --white: #fff4ee;
//   --dim:   #4a2818;
//   --dim2:  #9a6850;
//   --green: #44ff88;
//   --blue:  #44aaff;
//   --glass: rgba(255,255,255,.03);
//   --gb:    rgba(255,255,255,.06);
//   --ease:  cubic-bezier(.16,1,.3,1);
//   --ff-display: 'Bebas Neue', sans-serif;
//   --ff-mono:    'DM Mono', monospace;
//   --ff-body:    'Barlow', sans-serif;
// }

// /* ═══════════════════════════
//    KEYFRAMES
// ═══════════════════════════ */
// @keyframes fadeUp   { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
// @keyframes slideL   { from{opacity:0;transform:translateX(-14px)} to{opacity:1;transform:translateX(0)} }
// @keyframes slideR   { from{opacity:0;transform:translateX(14px)} to{opacity:1;transform:translateX(0)} }
// @keyframes fadeIn   { from{opacity:0} to{opacity:1} }

// @keyframes fire-glow {
//   0%,100% { box-shadow:0 0 12px rgba(255,68,0,.45),0 0 28px rgba(255,68,0,.2); border-color:rgba(255,68,0,.5); }
//   50%     { box-shadow:0 0 28px rgba(255,170,0,.7),0 0 56px rgba(255,68,0,.35); border-color:rgba(255,170,0,.8); }
// }
// @keyframes heat-sweep {
//   0%   { background-position:-200% 50%; }
//   100% { background-position:200% 50%; }
// }
// @keyframes ember-rise {
//   0%   { transform:translateY(0) translateX(0) scale(1); opacity:.85; }
//   40%  { opacity:.6; }
//   100% { transform:translateY(-95vh) translateX(var(--sway,15px)) scale(.2); opacity:0; }
// }
// @keyframes ember-sway {
//   0%,100% { margin-left:0; }
//   30%     { margin-left:var(--sway,12px); }
//   70%     { margin-left:calc(var(--sway,12px) * -1); }
// }
// @keyframes spin-disk { to{ transform:rotate(360deg); } }
// @keyframes pulse-ring {
//   0%   { transform:scale(1); opacity:.7; }
//   100% { transform:scale(1.9); opacity:0; }
// }
// @keyframes blink     { 0%,100%{opacity:1} 50%{opacity:.2} }
// @keyframes blink-soft{ 0%,100%{opacity:.8} 50%{opacity:.3} }
// @keyframes border-run{
//   0%   { background-position:0% 50%; }
//   100% { background-position:400% 50%; }
// }
// @keyframes scan-down {
//   0%   { top:-6%; opacity:0; }
//   5%   { opacity:1; }
//   95%  { opacity:1; }
//   100% { top:106%; opacity:0; }
// }
// @keyframes note-float {
//   0%   { transform:translateY(0) rotate(0deg) scale(1); opacity:0; }
//   8%   { opacity:.9; }
//   85%  { opacity:.7; }
//   100% { transform:translateY(-90vh) rotate(350deg) scale(.3); opacity:0; }
// }
// @keyframes note-sway { 0%,100%{margin-left:0} 30%{margin-left:20px} 70%{margin-left:-16px} }
// @keyframes ticker { from{transform:translateX(0)} to{transform:translateX(-50%)} }

// /* EQ bar animations */
// @keyframes eq-a { 0%,100%{height:4px}  50%{height:var(--h,32px)} }

// /* stat counter pop */
// @keyframes stat-pop {
//   0%  { transform:scale(.7); opacity:0; }
//   70% { transform:scale(1.08); }
//   100%{ transform:scale(1);  opacity:1; }
// }

// /* card entry */
// @keyframes card-in {
//   from{ opacity:0; transform:translateY(10px) scale(.97); }
//   to  { opacity:1; transform:translateY(0)    scale(1); }
// }

// /* hot wire top border */
// @keyframes hot-wire {
//   0%   { background-position:-200% 0; }
//   100% { background-position:200%  0; }
// }

// /* ═══════════════════════════
//    ROOT
// ═══════════════════════════ */
// .dj {
//   min-height:100vh; background:var(--bg);
//   font-family:var(--ff-body); color:var(--white);
//   position:relative; overflow-x:hidden;
// }

// /* hex dot grid */
// .dj::before {
//   content:'';
//   position:fixed; inset:0;
//   background-image:
//     radial-gradient(rgba(255,68,0,.07) 1px, transparent 1px);
//   background-size:28px 28px;
//   pointer-events:none; z-index:0;
// }

// /* bottom heat glow */
// .dj::after {
//   content:'';
//   position:fixed; bottom:-15%; left:50%; transform:translateX(-50%);
//   width:130%; height:360px; border-radius:50%;
//   background:radial-gradient(ellipse,rgba(255,68,0,.14) 0%,transparent 65%);
//   pointer-events:none; z-index:0;
// }

// /* scanline */
// .dj-scan {
//   position:fixed; inset:0; pointer-events:none; z-index:200; overflow:hidden;
// }
// .dj-scan::before {
//   content:'';
//   position:absolute; left:0; right:0; height:6%;
//   background:linear-gradient(180deg,transparent,rgba(255,68,0,.04),transparent);
//   animation:scan-down 8s linear infinite;
// }
// .dj-scan::after {
//   content:'';
//   position:fixed; inset:0;
//   background:repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(255,68,0,.012) 3px,rgba(255,68,0,.012) 4px);
// }

// /* ── EMBERS ── */
// .dj-embers { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
// .dj-ember  {
//   position:absolute; border-radius:50%;
//   animation:ember-rise linear infinite, ember-sway ease-in-out infinite;
// }

// /* ── MUSIC NOTES ── */
// .dj-notes { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
// .dj-note  { position:absolute; bottom:-40px; filter:drop-shadow(0 0 5px currentColor); animation:note-float linear infinite, note-sway ease-in-out infinite; }

// /* ═══════════════════════════
//    INNER
// ═══════════════════════════ */
// .dj-inner { position:relative; z-index:1; max-width:1440px; margin:0 auto; }

// /* ── TICKER ── */
// .dj-ticker {
//   overflow:hidden; border-bottom:1px solid rgba(255,68,0,.15);
//   background:rgba(255,68,0,.04); padding:9px 0;
//   white-space:nowrap; position:sticky; top:0; z-index:100;
//   backdrop-filter:blur(12px);
// }
// .dj-ticker-track { display:inline-flex; gap:52px; animation:ticker 18s linear infinite; }
// .dj-ticker-item  { display:inline-flex; align-items:center; gap:10px; font-family:var(--ff-mono); font-size:11px; letter-spacing:.14em; text-transform:uppercase; color:rgba(255,100,0,.6); }
// .dj-ticker-dot   { width:4px; height:4px; border-radius:50%; background:var(--fire); box-shadow:0 0 6px var(--fire); }

// /* ── TOP BAR ── */
// .dj-top {
//   display:flex; align-items:center; justify-content:space-between;
//   padding:22px 44px; gap:20px;
//   border-bottom:1px solid rgba(255,68,0,.12);
//   background:linear-gradient(180deg,rgba(255,68,0,.07) 0%,transparent 100%);
//   animation:fadeIn .7s var(--ease) both;
// }
// .dj-top-l { display:flex; align-items:center; gap:18px; }
// .dj-top-r { display:flex; align-items:center; gap:12px; }

// /* logo */
// .dj-logo-wrap { position:relative; width:52px; height:52px; }
// .dj-logo-ring {
//   position:absolute; inset:0; border-radius:50%;
//   border:1.5px solid rgba(255,68,0,.4);
//   animation:spin-disk 8s linear infinite;
// }
// .dj-logo-ring-2 {
//   position:absolute; inset:5px; border-radius:50%;
//   border:1px dashed rgba(255,170,0,.25);
//   animation:spin-disk 12s linear infinite reverse;
// }
// .dj-logo-core {
//   position:absolute; inset:10px; border-radius:50%;
//   background:linear-gradient(135deg,var(--ember),var(--amber));
//   display:grid; place-items:center;
//   font-family:var(--ff-display); font-size:16px; letter-spacing:.06em; color:#000;
//   box-shadow:0 0 20px rgba(255,68,0,.55);
// }

// .dj-brand-name { font-family:var(--ff-display); font-size:28px; letter-spacing:.1em; line-height:1; }
// .dj-brand-sub  { font-family:var(--ff-mono); font-size:10px; color:var(--heat); letter-spacing:.18em; margin-top:3px; }

// .dj-live {
//   display:flex; align-items:center; gap:8px; padding:7px 16px; border-radius:8px;
//   background:rgba(255,68,0,.1); border:1px solid rgba(255,68,0,.3);
//   font-family:var(--ff-mono); font-size:11px; color:var(--fire); letter-spacing:.12em;
// }
// .dj-live-dot { width:8px; height:8px; border-radius:50%; background:var(--fire); box-shadow:0 0 12px var(--fire),0 0 24px rgba(255,68,0,.4); animation:blink 1s ease-in-out infinite; }

// /* EQ mini in topbar */
// .dj-top-eq { display:flex; align-items:flex-end; gap:2.5px; height:22px; }
// .dj-top-eq-b { width:3.5px; border-radius:2px 2px 0 0; background:linear-gradient(to top,var(--ember),var(--amber)); box-shadow:0 0 5px rgba(255,68,0,.5); }
// .dj-top-eq-b:nth-child(1){--h:10px;animation:eq-a .55s ease-in-out infinite}
// .dj-top-eq-b:nth-child(2){--h:20px;animation:eq-a .7s .1s ease-in-out infinite}
// .dj-top-eq-b:nth-child(3){--h:16px;animation:eq-a .5s .2s ease-in-out infinite}
// .dj-top-eq-b:nth-child(4){--h:22px;animation:eq-a .8s .05s ease-in-out infinite}
// .dj-top-eq-b:nth-child(5){--h:12px;animation:eq-a .6s .15s ease-in-out infinite}
// .dj-top-eq-b:nth-child(6){--h:18px;animation:eq-a .65s .25s ease-in-out infinite}

// /* event select */
// .dj-select {
//   height:40px; padding:0 14px; background:var(--bg2);
//   border:1px solid rgba(255,68,0,.22); border-radius:10px;
//   color:var(--white); font-family:var(--ff-body); font-size:14px; min-width:180px; cursor:pointer;
//   transition:border-color .2s;
// }
// .dj-select:focus { outline:none; border-color:var(--fire); box-shadow:0 0 0 3px rgba(255,68,0,.1); }
// .dj-select option { background:var(--bg2); }

// /* buttons */
// .btn {
//   height:40px; padding:0 18px; border-radius:10px;
//   border:1px solid var(--gb); background:var(--glass);
//   color:var(--dim2); font-family:var(--ff-body); font-size:14px; font-weight:600;
//   cursor:pointer; display:inline-flex; align-items:center; gap:8px;
//   transition:all .2s var(--ease);
// }
// .btn:hover { border-color:rgba(255,68,0,.4); color:var(--white); background:rgba(255,68,0,.08); }
// .btn-fire {
//   background:linear-gradient(135deg,var(--ember),var(--fire));
//   border:none; color:#fff;
//   box-shadow:0 0 18px rgba(255,68,0,.35);
// }
// .btn-fire:hover { box-shadow:0 0 30px rgba(255,68,0,.6); transform:translateY(-1px); color:#fff; background:linear-gradient(135deg,var(--fire),var(--amber)); }

// /* ── EQ CANVAS STRIP ── */
// .dj-eq-strip { background:var(--bg1); border-bottom:1px solid rgba(255,68,0,.1); height:64px; overflow:hidden; }
// .dj-eq-canvas { display:block; width:100%; height:100%; }

// /* ── BODY ── */
// .dj-body { padding:28px 44px; }

// /* ── NOW PLAYING BANNER ── */
// .dj-now {
//   display:flex; align-items:center; gap:24px;
//   padding:22px 30px; margin-bottom:28px; border-radius:20px;
//   background:linear-gradient(135deg,rgba(255,68,0,.12),rgba(255,170,0,.06));
//   border:1px solid rgba(255,68,0,.4);
//   animation:fire-glow 2.5s ease-in-out infinite, fadeUp .5s var(--ease) both;
//   position:relative; overflow:hidden;
// }
// .dj-now::before {
//   content:'NOW PLAYING';
//   position:absolute; top:12px; right:18px;
//   font-family:var(--ff-display); font-size:10px; letter-spacing:.22em; color:rgba(255,170,0,.35);
// }
// .dj-now::after {
//   content:''; position:absolute; bottom:0; left:0; right:0; height:2px;
//   background:linear-gradient(90deg,var(--ember),var(--amber),var(--fire),var(--amber),var(--ember));
//   background-size:300%; animation:hot-wire 3s linear infinite;
// }

// /* spinning disk */
// .dj-now-disk-wrap { position:relative; flex-shrink:0; }
// .dj-now-disk {
//   width:62px; height:62px; border-radius:50%;
//   background:repeating-conic-gradient(#100500 0deg,#200a00 6deg,#100500 12deg);
//   border:2.5px solid rgba(255,170,0,.45);
//   box-shadow:0 0 24px rgba(255,68,0,.5),0 0 48px rgba(255,68,0,.2);
//   animation:spin-disk 3s linear infinite;
//   position:relative; display:grid; place-items:center; z-index:1;
// }
// .dj-now-disk::after { content:''; width:18px; height:18px; border-radius:50%; background:radial-gradient(circle,var(--amber),var(--fire)); box-shadow:0 0 10px var(--amber); }
// .dj-now-ring-1 { position:absolute; inset:-6px; border-radius:50%; border:1.5px solid rgba(255,68,0,.4); animation:pulse-ring 2s ease-out infinite; }
// .dj-now-ring-2 { position:absolute; inset:-6px; border-radius:50%; border:1.5px solid rgba(255,170,0,.25); animation:pulse-ring 2s .7s ease-out infinite; }

// .dj-now-info { flex:1; min-width:0; }
// .dj-now-label { font-family:var(--ff-mono); font-size:9px; letter-spacing:.22em; text-transform:uppercase; color:var(--heat); margin-bottom:4px; }
// .dj-now-title { font-family:var(--ff-display); font-size:28px; letter-spacing:.06em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; line-height:1; margin-bottom:6px; }
// .dj-now-meta  { font-size:14px; color:var(--dim2); }

// /* now playing EQ bars */
// .dj-now-eq { display:flex; align-items:flex-end; gap:3px; height:44px; flex-shrink:0; }
// .dj-now-eq-b { width:5px; border-radius:3px 3px 0 0; background:linear-gradient(to top,var(--ember),var(--amber)); box-shadow:0 0 7px rgba(255,68,0,.6); }
// .dj-now-eq-b:nth-child(1){--h:10px;animation:eq-a .55s ease-in-out infinite}
// .dj-now-eq-b:nth-child(2){--h:38px;animation:eq-a .7s .08s ease-in-out infinite}
// .dj-now-eq-b:nth-child(3){--h:24px;animation:eq-a .5s .18s ease-in-out infinite}
// .dj-now-eq-b:nth-child(4){--h:42px;animation:eq-a .8s .04s ease-in-out infinite}
// .dj-now-eq-b:nth-child(5){--h:18px;animation:eq-a .6s .14s ease-in-out infinite}
// .dj-now-eq-b:nth-child(6){--h:36px;animation:eq-a .65s .22s ease-in-out infinite}
// .dj-now-eq-b:nth-child(7){--h:28px;animation:eq-a .75s .1s ease-in-out infinite}
// .dj-now-eq-b:nth-child(8){--h:44px;animation:eq-a .58s .28s ease-in-out infinite}

// /* ── STATS ── */
// .dj-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; margin-bottom:28px; animation:fadeUp .5s .1s var(--ease) both; }
// .dj-stat {
//   background:var(--bg1); border:1px solid var(--gb);
//   border-radius:18px; padding:22px 26px;
//   display:flex; gap:16px; align-items:center;
//   position:relative; overflow:hidden;
//   transition:transform .2s, border-color .2s;
//   animation:card-in .5s var(--ease) both;
// }
// .dj-stat:nth-child(1){ animation-delay:.1s; }
// .dj-stat:nth-child(2){ animation-delay:.18s; }
// .dj-stat:nth-child(3){ animation-delay:.26s; }
// .dj-stat:hover { transform:translateY(-3px); border-color:rgba(255,68,0,.28); box-shadow:0 8px 24px rgba(0,0,0,.4); }
// .dj-stat::before {
//   content:''; position:absolute; top:0; left:0; right:0; height:2px;
//   background:linear-gradient(90deg,var(--ember),var(--amber),var(--lava),var(--amber),var(--ember));
//   background-size:300%; animation:hot-wire 3s linear infinite;
// }
// .dj-stat::after {
//   content:''; position:absolute; top:-20%; right:-10%; width:80px; height:80px; border-radius:50%;
//   background:radial-gradient(circle,rgba(255,68,0,.08) 0%,transparent 65%); pointer-events:none;
// }
// .dj-stat-icon { width:50px; height:50px; border-radius:14px; display:grid; place-items:center; font-size:22px; flex-shrink:0; }
// .dj-stat-icon.r { background:rgba(255,68,0,.14); border:1px solid rgba(255,68,0,.2); }
// .dj-stat-icon.a { background:rgba(255,170,0,.1);  border:1px solid rgba(255,170,0,.18); }
// .dj-stat-icon.g { background:rgba(68,255,136,.08);border:1px solid rgba(68,255,136,.15); }
// .dj-stat-val { font-family:var(--ff-display); font-size:44px; letter-spacing:.04em; line-height:1; animation:stat-pop .6s var(--ease) both; }
// .dj-stat-val.r { color:var(--fire); } .dj-stat-val.a { color:var(--amber); } .dj-stat-val.g { color:var(--green); }
// .dj-stat-lbl { font-family:var(--ff-mono); font-size:10px; color:var(--dim2); text-transform:uppercase; letter-spacing:.14em; margin-top:4px; }

// /* ── COLUMNS ── */
// .dj-cols { display:grid; grid-template-columns:1fr 1fr; gap:20px; animation:fadeUp .5s .2s var(--ease) both; }
// .dj-col  {
//   background:var(--bg1); border:1px solid var(--gb);
//   border-radius:20px; overflow:hidden; display:flex; flex-direction:column;
//   transition:border-color .2s;
// }
// .dj-col:hover { border-color:rgba(255,68,0,.15); }

// .dj-col-hd {
//   padding:18px 24px; border-bottom:1px solid var(--gb);
//   display:flex; align-items:center; justify-content:space-between;
//   background:linear-gradient(135deg,var(--bg2),var(--bg1));
//   position:relative;
// }
// .dj-col-hd::after {
//   content:''; position:absolute; bottom:0; left:0; right:0; height:1px;
//   background:linear-gradient(90deg,transparent,rgba(255,68,0,.35),transparent);
// }
// .dj-col-hd-l { display:flex; align-items:center; gap:10px; }
// .dj-col-icon { width:34px; height:34px; border-radius:9px; display:grid; place-items:center; font-size:15px; }
// .dj-col-icon.r { background:rgba(255,68,0,.14); border:1px solid rgba(255,68,0,.2); }
// .dj-col-icon.a { background:rgba(255,170,0,.1);  border:1px solid rgba(255,170,0,.18); }
// .dj-col-title { font-family:var(--ff-display); font-size:22px; letter-spacing:.1em; }
// .dj-col-count {
//   font-family:var(--ff-mono); font-size:11px; color:var(--heat);
//   background:rgba(255,68,0,.08); border:1px solid rgba(255,68,0,.2);
//   padding:3px 12px; border-radius:6px; letter-spacing:.08em;
// }

// .dj-col-body { flex:1; overflow-y:auto; padding:14px; display:grid; gap:10px; max-height:62vh; }
// .dj-col-body::-webkit-scrollbar { width:3px; }
// .dj-col-body::-webkit-scrollbar-thumb { background:rgba(255,68,0,.25); border-radius:2px; }

// .dj-empty { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:48px 20px; gap:12px; color:var(--dim); font-size:14px; text-align:center; }
// .dj-empty-icon { font-size:38px; filter:grayscale(1); opacity:.3; }

// /* ── SONG CARD ── */
// .dj-sc {
//   background:var(--bg2); border:1px solid var(--gb);
//   border-radius:14px; padding:16px 18px;
//   transition:border-color .2s, transform .2s, box-shadow .2s;
//   animation:card-in .35s var(--ease) both;
//   position:relative; overflow:hidden;
// }
// .dj-sc::before {
//   content:''; position:absolute; top:0; left:0; right:0; height:1px;
//   background:linear-gradient(90deg,transparent,rgba(255,68,0,.2),transparent);
// }
// .dj-sc:hover { border-color:rgba(255,68,0,.3); transform:translateY(-2px); box-shadow:0 8px 24px rgba(0,0,0,.4); }
// .dj-sc.hot { animation:fire-glow 2.5s ease-in-out infinite, card-in .35s var(--ease) both; }
// .dj-sc.hot::after {
//   content:''; position:absolute; bottom:0; left:0; right:0; height:2px;
//   background:linear-gradient(90deg,var(--ember),var(--amber),var(--fire));
//   background-size:200%; animation:hot-wire 2s linear infinite;
// }

// .dj-sc-top  { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:12px; }
// .dj-sc-song { font-family:var(--ff-display); font-size:19px; letter-spacing:.05em; margin-bottom:3px; line-height:1.1; }
// .dj-sc-meta { font-size:13px; color:var(--dim2); }
// .dj-sc-badge {
//   font-family:var(--ff-mono); font-size:10px; letter-spacing:.1em;
//   padding:3px 10px; border-radius:6px; flex-shrink:0; white-space:nowrap;
//   display:flex; align-items:center; gap:5px;
// }
// .dj-sc-badge.live { background:rgba(255,170,0,.12); color:var(--amber); border:1px solid rgba(255,170,0,.3); animation:blink-soft .9s ease-in-out infinite; }
// .dj-sc-badge.pos  { background:rgba(255,68,0,.07);  color:var(--dim2);  border:1px solid rgba(255,68,0,.15); }

// /* mini EQ on live badge */
// .dj-sc-eq { display:inline-flex; align-items:flex-end; gap:1.5px; height:12px; margin-right:2px; }
// .dj-sc-eq span { width:2.5px; border-radius:1px; background:var(--amber); }
// .dj-sc-eq span:nth-child(1){animation:eq-a .5s ease-in-out infinite;--h:5px}
// .dj-sc-eq span:nth-child(2){animation:eq-a .65s .1s ease-in-out infinite;--h:10px}
// .dj-sc-eq span:nth-child(3){animation:eq-a .55s .2s ease-in-out infinite;--h:7px}

// .dj-sc-btns { display:flex; gap:8px; flex-wrap:wrap; }
// .act {
//   height:34px; padding:0 16px; border-radius:9px; border:none;
//   font-family:var(--ff-body); font-size:13px; font-weight:700;
//   cursor:pointer; transition:all .15s var(--ease);
//   display:flex; align-items:center; gap:6px;
// }
// .act:hover { transform:translateY(-1px); filter:brightness(1.2); }
// .act.ok   { background:rgba(68,255,136,.12); color:var(--green); border:1px solid rgba(68,255,136,.25); }
// .act.bad  { background:rgba(255,34,0,.12);   color:var(--ember); border:1px solid rgba(255,34,0,.25); }
// .act.play { background:rgba(255,170,0,.12);  color:var(--amber); border:1px solid rgba(255,170,0,.25); }
// .act.done { background:var(--bg3);           color:var(--dim2);  border:1px solid var(--gb); }

// @media(max-width:1100px){ .dj-cols{grid-template-columns:1fr;} }
// @media(max-width:768px) { .dj-top,.dj-body{padding-left:22px;padding-right:22px;} .dj-stats{grid-template-columns:1fr 1fr;} }
// @media(max-width:520px) { .dj-stats{grid-template-columns:1fr;} }
// `;

// // ── Canvas EQ ─────────────────────────────────────────────────
// function EQCanvas() {
//   const ref = useRef(null);
//   useEffect(() => {
//     const c = ref.current; if (!c) return;
//     const ctx = c.getContext('2d');
//     const BAR_COUNT = 56;
//     let heights  = Array.from({length:BAR_COUNT}, () => Math.random()*36+6);
//     let targets  = Array.from({length:BAR_COUNT}, () => Math.random()*52+6);
//     let raf;
//     const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
//     resize(); window.addEventListener('resize', resize);
//     const draw = () => {
//       const {width:W, height:H} = c;
//       ctx.clearRect(0,0,W,H);
//       const bw = W / BAR_COUNT;
//       heights = heights.map((h,i) => {
//         if (Math.abs(h - targets[i]) < 1) targets[i] = Math.random()*H*.9+4;
//         return h + (targets[i]-h) * 0.09;
//       });
//       heights.forEach((h,i) => {
//         const x = i * bw;
//         const grad = ctx.createLinearGradient(0,H,0,H-h);
//         grad.addColorStop(0, 'rgba(255,34,0,.95)');
//         grad.addColorStop(.5,'rgba(255,100,0,.75)');
//         grad.addColorStop(1, 'rgba(255,200,0,.55)');
//         ctx.fillStyle = grad;
//         ctx.beginPath();
//         ctx.roundRect(x+1, H-h, bw-2, h, [2,2,0,0]);
//         ctx.fill();
//         // peak dot
//         ctx.fillStyle = 'rgba(255,220,0,.8)';
//         ctx.fillRect(x+1, H-h-2, bw-2, 2);
//       });
//       raf = requestAnimationFrame(draw);
//     };
//     draw();
//     return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
//   }, []);
//   return <canvas ref={ref} className="dj-eq-canvas" />;
// }

// // ── Embers ────────────────────────────────────────────────────
// const EMBERS = Array.from({length:22}, (_,i) => ({
//   l:    Math.round(2 + i*4.4),
//   size: Math.round(2 + (i%4)),
//   dur:  Math.round(5 + i*.7),
//   delay:Math.round(i*.55),
//   color: i%3===0 ? 'rgba(255,170,0,.8)' : i%3===1 ? 'rgba(255,68,0,.85)' : 'rgba(255,34,0,.75)',
//   sway: (i%2===0?1:-1) * (8+i%10) + 'px',
// }));

// // ── Music notes ───────────────────────────────────────────────
// const DJ_NOTES = [
//   {l:6,  n:'♪',  color:'rgba(255,100,0,.7)',  dur:11, delay:0,  size:18, sw:3.5},
//   {l:18, n:'♫',  color:'rgba(255,170,0,.65)', dur:14, delay:3,  size:20, sw:4},
//   {l:32, n:'🎵', color:'rgba(255,68,0,.6)',   dur:10, delay:6,  size:16, sw:3},
//   {l:47, n:'♩',  color:'rgba(255,200,0,.6)',  dur:13, delay:1,  size:22, sw:4.5},
//   {l:61, n:'♬',  color:'rgba(255,100,0,.55)', dur:9,  delay:8,  size:18, sw:3.5},
//   {l:75, n:'♫',  color:'rgba(255,170,0,.6)',  dur:15, delay:4,  size:20, sw:4},
//   {l:88, n:'🎶', color:'rgba(255,68,0,.55)',  dur:11, delay:2,  size:17, sw:3},
// ];

// // ── Ticker items ──────────────────────────────────────────────
// const TICKER = [
//   '🔥 DJ LIVE','🎧 QUEUE ACTIVE','🎤 REQUESTS OPEN','🎵 DROPPING BANGERS',
//   '🔊 TURN IT UP','🎶 FEEL THE HEAT','🎛️ ON THE DECKS','💥 DANCE FLOOR LIT',
//   '🔥 DJ LIVE','🎧 QUEUE ACTIVE','🎤 REQUESTS OPEN','🎵 DROPPING BANGERS',
//   '🔊 TURN IT UP','🎶 FEEL THE HEAT','🎛️ ON THE DECKS','💥 DANCE FLOOR LIT',
// ];

// export default function DJDashboard() {
//   const {user, logout}   = useAuth();
//   const navigate         = useNavigate();
//   const [events, setEvents]             = useState([]);
//   const [selectedToken, setSelected]    = useState('');
//   const [pending, setPending]           = useState([]);
//   const [queue,   setQueue]             = useState([]);
//   const [eventName, setEventName]       = useState('');
//   const nowPlaying = useMemo(() => queue.find(s => s.status === 'NOW_PLAYING'), [queue]);

//   const loadEvents = async () => {
//     const res  = await api.get('/my-events/');
//     const list = res.data || [];
//     setEvents(list);
//     if (list.length && !selectedToken) setSelected(list[0].event_token);
//   };
//   const loadData = async (token) => {
//     if (!token) { setPending([]); setQueue([]); setEventName(''); return; }
//     const res = await api.get(`/events/${token}/dj/`);
//     setPending(res.data.pending_requests || []);
//     setQueue(res.data.queue || []);
//     setEventName(res.data.name || '');
//   };
//   useEffect(() => { loadEvents().catch(() => {}); }, []);
//   useEffect(() => { loadData(selectedToken).catch(() => {}); }, [selectedToken]);
//   useEffect(() => {
//     const t = setInterval(() => {
//       loadEvents().catch(() => {});
//       loadData(selectedToken).catch(() => {});
//     }, 2500);
//     return () => clearInterval(t);
//   }, [selectedToken]);

//   const action = async (id, ep) => {
//     await api.post(`/song/${id}/${ep}/`);
//     await loadData(selectedToken);
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <div className="dj">
//         <div className="dj-scan" aria-hidden="true" />

//         {/* Embers */}
//         <div className="dj-embers" aria-hidden="true">
//           {EMBERS.map((e,i) => (
//             <div key={i} className="dj-ember" style={{
//               left:`${e.l}%`, bottom:0, width:e.size, height:e.size,
//               background:e.color, boxShadow:`0 0 ${e.size*3}px ${e.color}`,
//               '--sway':e.sway,
//               animationDuration:`${e.dur}s, ${e.dur*.6}s`,
//               animationDelay:`${e.delay}s, ${e.delay*.4}s`,
//             }}/>
//           ))}
//         </div>

//         {/* Notes */}
//         <div className="dj-notes" aria-hidden="true">
//           {DJ_NOTES.map((n,i) => (
//             <span key={i} className="dj-note" style={{
//               left:`${n.l}%`, fontSize:n.size, color:n.color,
//               animationDuration:`${n.dur}s, ${n.sw}s`,
//               animationDelay:`${n.delay}s, ${n.delay*.5}s`,
//             }}>{n.n}</span>
//           ))}
//         </div>

//         <div className="dj-inner">
//           {/* TICKER */}
//           <div className="dj-ticker">
//             <div className="dj-ticker-track">
//               {TICKER.map((item,i) => (
//                 <span key={i} className="dj-ticker-item">
//                   <span className="dj-ticker-dot"/>{item}
//                 </span>
//               ))}
//             </div>
//           </div>

//           {/* TOP BAR */}
//           <header className="dj-top">
//             <div className="dj-top-l">
//               <div className="dj-logo-wrap">
//                 <div className="dj-logo-ring"/>
//                 <div className="dj-logo-ring-2"/>
//                 <div className="dj-logo-core">DJ</div>
//               </div>
//               <div>
//                 <div className="dj-brand-name">NIGHTQUEUE</div>
//                 <div className="dj-brand-sub">LIVE CONTROL ROOM</div>
//               </div>
//               {eventName && (
//                 <div className="dj-live">
//                   <div className="dj-live-dot"/>
//                   {eventName}
//                 </div>
//               )}
//             </div>
//             <div className="dj-top-r">
//               <div className="dj-top-eq">
//                 {[1,2,3,4,5,6].map(i => <div key={i} className="dj-top-eq-b"/>)}
//               </div>
//               {events.length > 1 && (
//                 <select className="dj-select" value={selectedToken} onChange={e => setSelected(e.target.value)}>
//                   {events.map(ev => <option key={ev.event_token} value={ev.event_token}>{ev.name}</option>)}
//                 </select>
//               )}
//               <button className="btn" onClick={() => loadData(selectedToken)}>↺</button>
//               <button className="btn btn-fire" onClick={() => { logout(); navigate('/dj/login'); }}>Sign Out</button>
//             </div>
//           </header>

//           {/* EQ CANVAS */}
//           <div className="dj-eq-strip"><EQCanvas /></div>

//           <div className="dj-body">
//             {/* NOW PLAYING */}
//             {nowPlaying && (
//               <div className="dj-now">
//                 <div className="dj-now-disk-wrap">
//                   <div className="dj-now-ring-1"/>
//                   <div className="dj-now-ring-2"/>
//                   <div className="dj-now-disk"/>
//                 </div>
//                 <div className="dj-now-info">
//                   <div className="dj-now-label">♪ Now Playing</div>
//                   <div className="dj-now-title">{nowPlaying.song_title}</div>
//                   <div className="dj-now-meta">{nowPlaying.artist} · {nowPlaying.guest_name || 'Anonymous'}</div>
//                 </div>
//                 <div className="dj-now-eq">
//                   {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="dj-now-eq-b"/>)}
//                 </div>
//               </div>
//             )}

//             {/* STATS */}
//             <div className="dj-stats">
//               {[
//                 {icon:'🎤', val:pending.length, lbl:'Pending',     icls:'r', vcls:'r'},
//                 {icon:'📋', val:queue.length,   lbl:'In Queue',    icls:'a', vcls:'a'},
//                 {icon:'▶',  val:nowPlaying?1:0, lbl:'Now Playing', icls:'g', vcls:'g'},
//               ].map(({icon,val,lbl,icls,vcls}) => (
//                 <div className="dj-stat" key={lbl}>
//                   <div className={`dj-stat-icon ${icls}`}>{icon}</div>
//                   <div>
//                     <div className={`dj-stat-val ${vcls}`}>{val}</div>
//                     <div className="dj-stat-lbl">{lbl}</div>
//                   </div>
//                 </div>
//               ))}
//             </div>

//             {/* COLUMNS */}
//             <div className="dj-cols">
//               {/* PENDING */}
//               <div className="dj-col">
//                 <div className="dj-col-hd">
//                   <div className="dj-col-hd-l">
//                     <div className="dj-col-icon r">🎤</div>
//                     <div className="dj-col-title">PENDING</div>
//                   </div>
//                   <span className="dj-col-count">{pending.length}</span>
//                 </div>
//                 <div className="dj-col-body">
//                   {pending.length === 0
//                     ? <div className="dj-empty"><div className="dj-empty-icon">🎶</div>Queue is clear</div>
//                     : pending.map(s => (
//                       <div className="dj-sc" key={s.id}>
//                         <div className="dj-sc-top">
//                           <div>
//                             <div className="dj-sc-song">{s.song_title}</div>
//                             <div className="dj-sc-meta">{s.artist} · {s.guest_name || 'Anonymous'}</div>
//                           </div>
//                         </div>
//                         <div className="dj-sc-btns">
//                           <button className="act ok"  onClick={() => action(s.id,'approve')}>✓ Approve</button>
//                           <button className="act bad" onClick={() => action(s.id,'reject')}>✕ Reject</button>
//                         </div>
//                       </div>
//                     ))
//                   }
//                 </div>
//               </div>

//               {/* QUEUE */}
//               <div className="dj-col">
//                 <div className="dj-col-hd">
//                   <div className="dj-col-hd-l">
//                     <div className="dj-col-icon a">🎧</div>
//                     <div className="dj-col-title">QUEUE</div>
//                   </div>
//                   <span className="dj-col-count">{queue.length}</span>
//                 </div>
//                 <div className="dj-col-body">
//                   {queue.length === 0
//                     ? <div className="dj-empty"><div className="dj-empty-icon">📭</div>Nothing queued yet</div>
//                     : queue.map((s,i) => (
//                       <div className={`dj-sc${s.status==='NOW_PLAYING'?' hot':''}`} key={s.id}>
//                         <div className="dj-sc-top">
//                           <div>
//                             <div className="dj-sc-song">{s.song_title}</div>
//                             <div className="dj-sc-meta">{s.artist} · {s.guest_name || 'Anonymous'}</div>
//                           </div>
//                           <span className={`dj-sc-badge ${s.status==='NOW_PLAYING'?'live':'pos'}`}>
//                             {s.status==='NOW_PLAYING'
//                               ? <><div className="dj-sc-eq"><span/><span/><span/></div>LIVE</>
//                               : `#${i+1}`
//                             }
//                           </span>
//                         </div>
//                         <div className="dj-sc-btns">
//                           {s.status !== 'NOW_PLAYING' && (
//                             <button className="act play" onClick={() => action(s.id,'now-playing')}>▶ Play Now</button>
//                           )}
//                           <button className="act done" onClick={() => action(s.id,'played')}>✓ Played</button>
//                         </div>
//                       </div>
//                     ))
//                   }
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }




// import { useEffect, useMemo, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import api from '../services/api';
// import { useAuth } from '../context/AuthContext';
// import { MusicNotes, Lasers, Spotlights, Visualizer, VinylRecord, Ticker, EqIcon, RippleDot, PartyStyles } from './PartyAnimations';

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Cabinet+Grotesk:wght@400;500;700;800&display=swap');
// *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
// :root{
//   --bg:#080810;--bg1:#0e0e1a;--bg2:#13131f;--bg3:#191927;
//   --gold:#f0a500;--gold2:#ffcb47;--gold3:#7a5200;
//   --white:#f0eff8;--dim:#6a6880;--dim2:#9997b0;
//   --red:#ff5566;--amber:#f0a500;--blue:#4d9fff;--green:#2ecc71;
//   --glass:rgba(255,255,255,.04);--glass-b:rgba(255,255,255,.08);
//   --ff-serif:'Playfair Display',serif;--ff-sans:'Cabinet Grotesk',sans-serif;
//   --ease:cubic-bezier(.16,1,.3,1);
// }
// @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
// @keyframes slideIn{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:translateX(0)}}
// @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
// @keyframes borderFlow{0%{background-position:0% 50%}100%{background-position:200% 50%}}
// @keyframes glowFlicker{
//   0%,100%{box-shadow:0 0 12px rgba(240,165,0,.3),0 0 24px rgba(240,165,0,.15)}
//   25%{box-shadow:0 0 20px rgba(240,165,0,.5),0 0 40px rgba(240,165,0,.25)}
//   75%{box-shadow:0 0 8px rgba(240,165,0,.2),0 0 16px rgba(240,165,0,.1)}
// }

// .dj{min-height:100vh;background:var(--bg);font-family:var(--ff-sans);color:var(--white);position:relative;overflow-x:hidden;}
// .dj::before{
//   content:'';position:fixed;inset:0;
//   background-image:linear-gradient(rgba(240,165,0,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(240,165,0,.025) 1px,transparent 1px);
//   background-size:48px 48px;pointer-events:none;z-index:0;
// }
// .dj-inner{position:relative;z-index:1;max-width:1400px;margin:0 auto;padding:0;}

// /* TICKER at top */
// .dj-ticker{position:sticky;top:0;z-index:10;}

// .dj-content{padding:28px 40px;}

// .dj-nav{display:flex;justify-content:space-between;align-items:center;margin-bottom:32px;gap:16px;animation:fadeUp .6s var(--ease) both;}
// .dj-nav-left{display:flex;align-items:center;gap:16px;}
// .dj-logo{width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,var(--gold),var(--gold3));display:grid;place-items:center;font-size:20px;box-shadow:0 0 20px rgba(240,165,0,.35);}
// .dj-title h1{font-family:var(--ff-serif);font-size:22px;font-weight:700;letter-spacing:-.02em;line-height:1.1;}
// .dj-title small{font-size:12px;color:var(--dim2);}
// .dj-live{display:flex;align-items:center;gap:8px;padding:6px 14px;background:rgba(46,204,113,.08);border:1px solid rgba(46,204,113,.2);border-radius:99px;font-size:13px;color:#2ecc71;font-weight:600;}
// .dj-nav-right{display:flex;gap:10px;align-items:center;}

// /* NOW PLAYING BANNER */
// .now-playing-banner{
//   display:flex;align-items:center;gap:20px;
//   padding:18px 24px;margin-bottom:28px;
//   background:linear-gradient(135deg,rgba(240,165,0,.08),rgba(240,165,0,.03));
//   border:1px solid rgba(240,165,0,.25);border-radius:20px;
//   animation:glowFlicker 2.5s ease-in-out infinite,fadeUp .6s .05s var(--ease) both;
// }
// .now-playing-banner-left{display:flex;align-items:center;gap:14px;flex:1;min-width:0;}
// .now-playing-label{font-size:10px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:var(--gold);margin-bottom:3px;}
// .now-playing-title{font-family:var(--ff-serif);font-size:17px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
// .now-playing-artist{font-size:13px;color:var(--dim2);}
// .now-playing-banner-right{display:flex;align-items:center;gap:16px;flex-shrink:0;}

// .btn{height:42px;border-radius:12px;border:1px solid var(--glass-b);background:var(--glass);color:var(--dim2);padding:0 20px;font-family:var(--ff-sans);font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:8px;backdrop-filter:blur(8px);transition:all .2s var(--ease);}
// .btn:hover{border-color:rgba(240,165,0,.3);color:var(--white);background:rgba(240,165,0,.06);}
// .btn-danger{border-color:rgba(255,85,102,.2);color:var(--red);background:rgba(255,85,102,.06);}
// .btn-danger:hover{border-color:var(--red);background:rgba(255,85,102,.12);}

// .dj-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:32px;animation:fadeUp .6s .1s var(--ease) both;}
// .stat{background:var(--bg1);border:1px solid var(--glass-b);border-radius:20px;padding:24px 28px;display:flex;gap:18px;align-items:center;position:relative;overflow:hidden;transition:border-color .25s,transform .2s;}
// .stat:hover{border-color:rgba(240,165,0,.25);transform:translateY(-2px);}
// .stat::after{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,rgba(240,165,0,.4),transparent);}
// .stat-orb{width:52px;height:52px;border-radius:16px;display:grid;place-items:center;font-size:22px;flex-shrink:0;}
// .stat-orb.g{background:rgba(46,204,113,.1);}
// .stat-orb.a{background:rgba(240,165,0,.1);}
// .stat-orb.b{background:rgba(77,159,255,.1);}
// .stat-val{font-family:var(--ff-serif);font-size:38px;font-weight:900;letter-spacing:-.04em;line-height:1;margin-bottom:4px;}
// .stat-val.g{color:var(--green);}
// .stat-val.a{color:var(--gold2);}
// .stat-val.b{color:var(--blue);}
// .stat-lbl{font-size:12px;color:var(--dim);text-transform:uppercase;letter-spacing:.1em;font-weight:700;}

// .dj-cols{display:grid;grid-template-columns:1fr 1fr;gap:20px;animation:fadeUp .6s .2s var(--ease) both;}
// .col{background:var(--bg1);border:1px solid var(--glass-b);border-radius:24px;overflow:hidden;display:flex;flex-direction:column;}
// .col-hd{padding:22px 28px;border-bottom:1px solid var(--glass-b);display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,var(--bg2),var(--bg1));}
// .col-hd-l{display:flex;align-items:center;gap:12px;}
// .col-icon{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;font-size:16px;}
// .col-icon.r{background:rgba(255,85,102,.12);}
// .col-icon.a{background:rgba(240,165,0,.12);}
// .col-hd h2{font-family:var(--ff-serif);font-size:18px;font-weight:700;}
// .col-count{background:var(--bg2);border:1px solid var(--glass-b);color:var(--dim2);font-size:12px;font-weight:700;padding:4px 12px;border-radius:99px;}

// .col-body{flex:1;overflow-y:auto;padding:16px;display:grid;gap:10px;max-height:60vh;}
// .col-body::-webkit-scrollbar{width:3px;}
// .col-body::-webkit-scrollbar-thumb{background:rgba(240,165,0,.2);border-radius:2px;}

// .empty{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 20px;gap:12px;color:var(--dim);font-size:14px;text-align:center;}
// .empty-icon{font-size:36px;filter:grayscale(1);opacity:.4;}

// .sc{background:var(--bg2);border:1px solid var(--glass-b);border-radius:16px;padding:16px 18px;transition:border-color .2s var(--ease),transform .2s,box-shadow .2s;animation:slideIn .3s var(--ease) both;}
// .sc:hover{border-color:rgba(240,165,0,.2);transform:translateY(-1px);box-shadow:0 8px 24px rgba(0,0,0,.3);}
// .sc.now{border-color:rgba(240,165,0,.45);background:linear-gradient(135deg,rgba(240,165,0,.06),var(--bg2));animation:glowFlicker 2.5s ease-in-out infinite,slideIn .3s var(--ease) both;}

// .sc-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px;}
// .sc-song{font-family:var(--ff-serif);font-size:15px;font-weight:700;margin-bottom:3px;}
// .sc-meta{font-size:13px;color:var(--dim2);}
// .sc-badge{padding:3px 10px;border-radius:99px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;flex-shrink:0;}
// .sc-badge.now{background:rgba(240,165,0,.15);color:var(--gold2);border:1px solid rgba(240,165,0,.3);animation:pulse 2s ease-in-out infinite;}
// .sc-badge.pos{background:var(--bg3);color:var(--dim2);border:1px solid var(--glass-b);}

// .sc-btns{display:flex;gap:8px;flex-wrap:wrap;}
// .act{height:34px;padding:0 16px;border-radius:10px;border:none;font-family:var(--ff-sans);font-size:13px;font-weight:700;cursor:pointer;transition:all .15s var(--ease);}
// .act:hover{transform:translateY(-1px);filter:brightness(1.15);}
// .act.ok{background:rgba(46,204,113,.15);color:var(--green);border:1px solid rgba(46,204,113,.3);}
// .act.bad{background:rgba(255,85,102,.12);color:var(--red);border:1px solid rgba(255,85,102,.25);}
// .act.play{background:rgba(240,165,0,.12);color:var(--gold2);border:1px solid rgba(240,165,0,.25);}
// .act.done{background:var(--bg3);color:var(--dim2);border:1px solid var(--glass-b);}

// @media(max-width:1024px){.dj-cols{grid-template-columns:1fr;}}
// @media(max-width:768px){.dj-content{padding:24px 20px;}.dj-stats{grid-template-columns:1fr 1fr;}}
// @media(max-width:480px){.dj-stats{grid-template-columns:1fr;}}
// `;

// export default function DJDashboard() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const [events, setEvents] = useState([]);
//   const [selectedToken, setSelectedToken] = useState('');
//   const [pending, setPending] = useState([]);
//   const [queue, setQueue] = useState([]);
//   const [eventName, setEventName] = useState('');
//   const nowPlaying = useMemo(() => queue.find(s => s.status === 'NOW_PLAYING'), [queue]);

//   const loadMyEvents = async () => {
//     const res = await api.get('/my-events/');
//     const list = res.data || [];
//     setEvents(list);
//     if (list.length && selectedToken !== list[0].event_token) setSelectedToken(list[0].event_token);
//     else if (!list.length && selectedToken) setSelectedToken('');
//   };
//   const loadEventData = async (token) => {
//     if (!token) { setPending([]); setQueue([]); setEventName(''); return; }
//     const res = await api.get(`/events/${token}/dj/`);
//     setPending(res.data.pending_requests || []);
//     setQueue(res.data.queue || []);
//     setEventName(res.data.name || '');
//   };
//   useEffect(() => { loadMyEvents().catch(() => {}); }, []);
//   useEffect(() => { loadEventData(selectedToken).catch(() => {}); }, [selectedToken]);
//   useEffect(() => {
//     const t = setInterval(() => {
//       loadMyEvents().catch(() => {});
//       loadEventData(selectedToken).catch(() => {});
//     }, 2500);
//     return () => clearInterval(t);
//   }, [selectedToken]);
//   const action = async (id, ep) => {
//     await api.post(`/song/${id}/${ep}/`);
//     await loadEventData(selectedToken);
//   };

//   return (
//     <>
//       <PartyStyles />
//       <style>{CSS}</style>
//       <div className="dj">
//         <MusicNotes />
//         <Lasers />
//         <Spotlights />

//         <div className="dj-inner">
//           {/* TICKER */}
//           <div className="dj-ticker"><Ticker /></div>

//           <div className="dj-content">
//             {/* NAV */}
//             <nav className="dj-nav">
//               <div className="dj-nav-left">
//                 <div className="dj-logo">🎛️</div>
//                 <div className="dj-title">
//                   <h1>DJ Live Queue</h1>
//                   <small>{user?.username || 'DJ'}</small>
//                 </div>
//                 {(eventName || events[0]?.name) && (
//                   <div className="dj-live">
//                     <RippleDot />
//                     &nbsp;{eventName || events[0]?.name}
//                   </div>
//                 )}
//               </div>
//               <div className="dj-nav-right">
//                 <Visualizer bars={8} />
//                 <button className="btn" onClick={() => loadEventData(selectedToken)}>↺ Refresh</button>
//                 <button className="btn btn-danger" onClick={() => { logout(); navigate('/dj/login'); }}>Sign Out</button>
//               </div>
//             </nav>

//             {/* NOW PLAYING BANNER */}
//             {nowPlaying && (
//               <div className="now-playing-banner">
//                 <div className="now-playing-banner-left">
//                   <VinylRecord />
//                   <div>
//                     <div className="now-playing-label">♪ Now Playing</div>
//                     <div className="now-playing-title">{nowPlaying.song_title}</div>
//                     <div className="now-playing-artist">{nowPlaying.artist} · {nowPlaying.guest_name || 'Anonymous'}</div>
//                   </div>
//                 </div>
//                 <div className="now-playing-banner-right">
//                   <Visualizer bars={10} color="gold" />
//                   <EqIcon style={{ color: 'var(--gold)' }} />
//                 </div>
//               </div>
//             )}

//             {/* STATS */}
//             <div className="dj-stats">
//               {[
//                 { icon:'🎵', val:pending.length, label:'Pending',     cls:'r', vcls:'a' },
//                 { icon:'📋', val:queue.length,   label:'In Queue',    cls:'a', vcls:'a' },
//                 { icon:'▶️', val:nowPlaying?1:0, label:'Now Playing', cls:'b', vcls:'b' },
//               ].map(({ icon, val, label, cls, vcls }) => (
//                 <div className="stat" key={label}>
//                   <div className={`stat-orb ${cls}`}>{icon}</div>
//                   <div>
//                     <div className={`stat-val ${vcls}`}>{val}</div>
//                     <div className="stat-lbl">{label}</div>
//                   </div>
//                 </div>
//               ))}
//             </div>

//             {/* COLUMNS */}
//             <div className="dj-cols">
//               <div className="col">
//                 <div className="col-hd">
//                   <div className="col-hd-l">
//                     <div className="col-icon r">🎤</div>
//                     <h2>Pending Requests</h2>
//                   </div>
//                   <span className="col-count">{pending.length}</span>
//                 </div>
//                 <div className="col-body">
//                   {pending.length === 0
//                     ? <div className="empty"><span className="empty-icon">🎶</span>No pending requests yet</div>
//                     : pending.map(s => (
//                       <div className="sc" key={s.id}>
//                         <div className="sc-top">
//                           <div>
//                             <div className="sc-song">{s.song_title}</div>
//                             <div className="sc-meta">{s.artist} · {s.guest_name || 'Anonymous'}</div>
//                           </div>
//                         </div>
//                         <div className="sc-btns">
//                           <button className="act ok"  onClick={() => action(s.id, 'approve')}>✓ Approve</button>
//                           <button className="act bad" onClick={() => action(s.id, 'reject')}>✕ Reject</button>
//                         </div>
//                       </div>
//                     ))
//                   }
//                 </div>
//               </div>

//               <div className="col">
//                 <div className="col-hd">
//                   <div className="col-hd-l">
//                     <div className="col-icon a">🎧</div>
//                     <h2>Queue</h2>
//                   </div>
//                   <span className="col-count">{queue.length}</span>
//                 </div>
//                 <div className="col-body">
//                   {queue.length === 0
//                     ? <div className="empty"><span className="empty-icon">📭</span>Queue is empty</div>
//                     : queue.map((s, i) => (
//                       <div className={`sc ${s.status === 'NOW_PLAYING' ? 'now' : ''}`} key={s.id}>
//                         <div className="sc-top">
//                           <div>
//                             <div className="sc-song">{s.song_title}</div>
//                             <div className="sc-meta">{s.artist} · {s.guest_name || 'Anonymous'}</div>
//                           </div>
//                           <span className={`sc-badge ${s.status === 'NOW_PLAYING' ? 'now' : 'pos'}`}>
//                             {s.status === 'NOW_PLAYING' ? <><EqIcon /> Playing</> : `#${i + 1}`}
//                           </span>
//                         </div>
//                         <div className="sc-btns">
//                           {s.status !== 'NOW_PLAYING' && (
//                             <button className="act play" onClick={() => action(s.id, 'now-playing')}>▶ Play Now</button>
//                           )}
//                           <button className="act done" onClick={() => action(s.id, 'played')}>Mark Played</button>
//                         </div>
//                       </div>
//                     ))
//                   }
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }




// import { useEffect, useMemo, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import api from '../services/api';
// import { useAuth } from '../context/AuthContext';

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Cabinet+Grotesk:wght@400;500;700;800&display=swap');

// *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}

// :root{
//   --bg:#080810; --bg1:#0e0e1a; --bg2:#13131f; --bg3:#191927;
//   --gold:#f0a500; --gold2:#ffcb47; --gold3:#7a5200;
//   --white:#f0eff8; --dim:#6a6880; --dim2:#9997b0;
//   --red:#ff5566; --red2:#ff334d;
//   --green:#2ecc71; --amber:#f0a500; --blue:#4d9fff;
//   --glass:rgba(255,255,255,.04); --glass-b:rgba(255,255,255,.08);
//   --ff-serif:'Playfair Display',serif;
//   --ff-sans:'Cabinet Grotesk',sans-serif;
//   --ease:cubic-bezier(.16,1,.3,1);
// }

// @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
// @keyframes blink{0%,100%{opacity:1;box-shadow:0 0 8px var(--green)}50%{opacity:.3;box-shadow:none}}
// @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
// @keyframes slideIn{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:translateX(0)}}

// /* ROOT */
// .dj{
//   min-height:100vh; background:var(--bg);
//   font-family:var(--ff-sans); color:var(--white);
//   position:relative; overflow-x:hidden;
// }

// /* subtle grid texture */
// .dj::before{
//   content:''; position:fixed; inset:0;
//   background-image:
//     linear-gradient(rgba(240,165,0,.03) 1px, transparent 1px),
//     linear-gradient(90deg, rgba(240,165,0,.03) 1px, transparent 1px);
//   background-size:48px 48px;
//   pointer-events:none; z-index:0;
// }

// .dj-inner{ position:relative; z-index:1; max-width:1400px; margin:0 auto; padding:32px 40px; }

// /* ── NAVBAR ── */
// .dj-nav{
//   display:flex; justify-content:space-between; align-items:center;
//   margin-bottom:40px; gap:16px;
//   animation:fadeUp .6s var(--ease) both;
// }

// .dj-nav-left{ display:flex; align-items:center; gap:16px; }

// .dj-logo{
//   width:44px; height:44px; border-radius:12px;
//   background:linear-gradient(135deg,var(--gold),var(--gold3));
//   display:grid; place-items:center; font-size:20px;
//   box-shadow:0 0 20px rgba(240,165,0,.35);
// }

// .dj-title h1{
//   font-family:var(--ff-serif); font-size:22px;
//   font-weight:700; letter-spacing:-.02em; line-height:1.1;
// }
// .dj-title small{ font-size:12px; color:var(--dim2); }

// .dj-live{
//   display:flex; align-items:center; gap:8px;
//   padding:6px 14px;
//   background:rgba(46,204,113,.08); border:1px solid rgba(46,204,113,.2);
//   border-radius:99px; font-size:13px; color:#2ecc71; font-weight:600;
// }
// .dj-live-dot{ width:7px; height:7px; border-radius:50%; background:#2ecc71; animation:blink 2s ease-in-out infinite; }

// .dj-nav-right{ display:flex; gap:10px; align-items:center; }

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

// .btn-danger{ border-color:rgba(255,85,102,.2); color:var(--red); background:rgba(255,85,102,.06); }
// .btn-danger:hover{ border-color:var(--red); background:rgba(255,85,102,.12); color:var(--red); }

// /* ── STAT STRIP ── */
// .dj-stats{
//   display:grid; grid-template-columns:repeat(3,1fr); gap:16px;
//   margin-bottom:36px;
//   animation:fadeUp .6s .1s var(--ease) both;
// }

// .stat{
//   background:var(--bg1); border:1px solid var(--glass-b);
//   border-radius:20px; padding:24px 28px;
//   display:flex; gap:18px; align-items:center;
//   position:relative; overflow:hidden;
//   transition:border-color .25s var(--ease), transform .2s;
// }
// .stat:hover{ border-color:rgba(240,165,0,.25); transform:translateY(-2px); }

// .stat::after{
//   content:''; position:absolute; top:0; left:0; right:0; height:1px;
//   background:linear-gradient(90deg,transparent,rgba(240,165,0,.4),transparent);
// }

// .stat-orb{
//   width:52px; height:52px; border-radius:16px;
//   display:grid; place-items:center; font-size:22px; flex-shrink:0;
// }
// .stat-orb.g{ background:rgba(46,204,113,.1); box-shadow:0 0 20px rgba(46,204,113,.1); }
// .stat-orb.a{ background:rgba(240,165,0,.1);  box-shadow:0 0 20px rgba(240,165,0,.1); }
// .stat-orb.b{ background:rgba(77,159,255,.1); box-shadow:0 0 20px rgba(77,159,255,.1); }

// .stat-val{
//   font-family:var(--ff-serif);
//   font-size:38px; font-weight:900; letter-spacing:-.04em; line-height:1;
//   margin-bottom:4px;
// }
// .stat-val.g{ color:var(--green); }
// .stat-val.a{ color:var(--gold2); }
// .stat-val.b{ color:var(--blue); }

// .stat-lbl{ font-size:12px; color:var(--dim); text-transform:uppercase; letter-spacing:.1em; font-weight:700; }

// /* ── COLUMNS ── */
// .dj-cols{
//   display:grid; grid-template-columns:1fr 1fr; gap:20px;
//   animation:fadeUp .6s .2s var(--ease) both;
// }

// .col{
//   background:var(--bg1); border:1px solid var(--glass-b);
//   border-radius:24px; overflow:hidden;
//   display:flex; flex-direction:column;
// }

// .col-hd{
//   padding:22px 28px; border-bottom:1px solid var(--glass-b);
//   display:flex; justify-content:space-between; align-items:center;
//   background:linear-gradient(135deg,var(--bg2),var(--bg1));
// }
// .col-hd-l{ display:flex; align-items:center; gap:12px; }
// .col-icon{
//   width:36px; height:36px; border-radius:10px;
//   display:grid; place-items:center; font-size:16px;
// }
// .col-icon.r{ background:rgba(255,85,102,.12); }
// .col-icon.a{ background:rgba(240,165,0,.12); }

// .col-hd h2{
//   font-family:var(--ff-serif); font-size:18px; font-weight:700;
// }

// .col-count{
//   background:var(--bg2); border:1px solid var(--glass-b);
//   color:var(--dim2); font-size:12px; font-weight:700;
//   padding:4px 12px; border-radius:99px; letter-spacing:.05em;
// }

// /* song scroll */
// .col-body{ flex:1; overflow-y:auto; padding:16px; display:grid; gap:10px; max-height:65vh; }
// .col-body::-webkit-scrollbar{ width:3px; }
// .col-body::-webkit-scrollbar-thumb{ background:rgba(240,165,0,.2); border-radius:2px; }

// .empty{
//   display:flex; flex-direction:column; align-items:center;
//   justify-content:center; padding:48px 20px; gap:12px;
//   color:var(--dim); font-size:14px; text-align:center;
// }
// .empty-icon{ font-size:36px; filter:grayscale(1); opacity:.4; }

// /* song card */
// .sc{
//   background:var(--bg2); border:1px solid var(--glass-b);
//   border-radius:16px; padding:16px 18px;
//   transition:border-color .2s var(--ease), transform .2s, box-shadow .2s;
//   animation:slideIn .3s var(--ease) both;
// }
// .sc:hover{ border-color:rgba(240,165,0,.2); transform:translateY(-1px); box-shadow:0 8px 24px rgba(0,0,0,.3); }
// .sc.now{
//   border-color:rgba(240,165,0,.45);
//   background:linear-gradient(135deg,rgba(240,165,0,.06),var(--bg2));
//   box-shadow:0 0 30px rgba(240,165,0,.1);
// }

// .sc-top{ display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:12px; }

// .sc-song{ font-family:var(--ff-serif); font-size:15px; font-weight:700; margin-bottom:3px; }
// .sc-meta{ font-size:13px; color:var(--dim2); }

// .sc-badge{
//   padding:3px 10px; border-radius:99px; font-size:11px; font-weight:700;
//   text-transform:uppercase; letter-spacing:.06em; flex-shrink:0;
// }
// .sc-badge.now{ background:rgba(240,165,0,.15); color:var(--gold2); border:1px solid rgba(240,165,0,.3); animation:pulse 2s ease-in-out infinite; }
// .sc-badge.pos{ background:var(--bg3); color:var(--dim2); border:1px solid var(--glass-b); }

// .sc-btns{ display:flex; gap:8px; flex-wrap:wrap; }
// .act{
//   height:34px; padding:0 16px; border-radius:10px; border:none;
//   font-family:var(--ff-sans); font-size:13px; font-weight:700;
//   cursor:pointer; transition:all .15s var(--ease);
// }
// .act:hover{ transform:translateY(-1px); filter:brightness(1.15); }
// .act.ok  { background:rgba(46,204,113,.15); color:var(--green); border:1px solid rgba(46,204,113,.3); }
// .act.bad { background:rgba(255,85,102,.12); color:var(--red);   border:1px solid rgba(255,85,102,.25); }
// .act.play{ background:rgba(240,165,0,.12);  color:var(--gold2); border:1px solid rgba(240,165,0,.25); }
// .act.done{ background:var(--bg3); color:var(--dim2); border:1px solid var(--glass-b); }
// .act.done:hover{ color:var(--white); border-color:rgba(255,255,255,.15); }

// @media(max-width:1024px){ .dj-cols{ grid-template-columns:1fr; } }
// @media(max-width:768px){
//   .dj-inner{ padding:24px 20px; }
//   .dj-stats{ grid-template-columns:1fr 1fr; }
// }
// @media(max-width:480px){ .dj-stats{ grid-template-columns:1fr; } }
// `;

// export default function DJDashboard() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const [events, setEvents] = useState([]);
//   const [selectedToken, setSelectedToken] = useState('');
//   const [pending, setPending] = useState([]);
//   const [queue, setQueue] = useState([]);
//   const [eventName, setEventName] = useState('');
//   const nowPlaying = useMemo(() => queue.find(s => s.status === 'NOW_PLAYING'), [queue]);

//   const loadMyEvents = async () => {
//     const res = await api.get('/my-events/');
//     const list = res.data || [];
//     setEvents(list);
//     if (list.length && selectedToken !== list[0].event_token) setSelectedToken(list[0].event_token);
//     else if (!list.length && selectedToken) setSelectedToken('');
//   };

//   const loadEventData = async (token) => {
//     if (!token) { setPending([]); setQueue([]); setEventName(''); return; }
//     const res = await api.get(`/events/${token}/dj/`);
//     setPending(res.data.pending_requests || []);
//     setQueue(res.data.queue || []);
//     setEventName(res.data.name || '');
//   };

//   useEffect(() => { loadMyEvents().catch(()=>{}); }, []);
//   useEffect(() => { loadEventData(selectedToken).catch(()=>{}); }, [selectedToken]);
//   useEffect(() => {
//     const t = setInterval(() => {
//       loadMyEvents().catch(()=>{});
//       loadEventData(selectedToken).catch(()=>{});
//     }, 2500);
//     return () => clearInterval(t);
//   }, [selectedToken]);

//   const action = async (id, ep) => {
//     await api.post(`/song/${id}/${ep}/`);
//     await loadEventData(selectedToken);
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <div className="dj">
//         <div className="dj-inner">

//           {/* NAV */}
//           <nav className="dj-nav">
//             <div className="dj-nav-left">
//               <div className="dj-logo">🎛️</div>
//               <div className="dj-title">
//                 <h1>DJ Live Queue</h1>
//                 <small>{user?.username || 'DJ'}</small>
//               </div>
//               {(eventName || events[0]?.name) && (
//                 <div className="dj-live">
//                   <span className="dj-live-dot"/>
//                   {eventName || events[0]?.name}
//                 </div>
//               )}
//             </div>
//             <div className="dj-nav-right">
//               <button className="btn" onClick={() => loadEventData(selectedToken)}>↺ Refresh</button>
//               <button className="btn btn-danger" onClick={() => { logout(); navigate('/dj/login'); }}>Sign Out</button>
//             </div>
//           </nav>

//           {/* STATS */}
//           <div className="dj-stats">
//             {[
//               { icon:'🎵', val:pending.length, label:'Pending', cls:'r', vcls:'a' },
//               { icon:'📋', val:queue.length,   label:'In Queue', cls:'a', vcls:'a' },
//               { icon:'▶️', val:nowPlaying?1:0, label:'Now Playing', cls:'b', vcls:'b' },
//             ].map(({icon,val,label,cls,vcls})=>(
//               <div className="stat" key={label}>
//                 <div className={`stat-orb ${cls}`}>{icon}</div>
//                 <div>
//                   <div className={`stat-val ${vcls}`}>{val}</div>
//                   <div className="stat-lbl">{label}</div>
//                 </div>
//               </div>
//             ))}
//           </div>

//           {/* COLUMNS */}
//           <div className="dj-cols">

//             {/* Pending */}
//             <div className="col">
//               <div className="col-hd">
//                 <div className="col-hd-l">
//                   <div className="col-icon r">🎤</div>
//                   <h2>Pending Requests</h2>
//                 </div>
//                 <span className="col-count">{pending.length}</span>
//               </div>
//               <div className="col-body">
//                 {pending.length === 0
//                   ? <div className="empty"><span className="empty-icon">🎶</span>No pending requests yet</div>
//                   : pending.map(s => (
//                     <div className="sc" key={s.id}>
//                       <div className="sc-top">
//                         <div>
//                           <div className="sc-song">{s.song_title}</div>
//                           <div className="sc-meta">{s.artist} · {s.guest_name || 'Anonymous'}</div>
//                         </div>
//                       </div>
//                       <div className="sc-btns">
//                         <button className="act ok"  onClick={()=>action(s.id,'approve')}>✓ Approve</button>
//                         <button className="act bad" onClick={()=>action(s.id,'reject')}>✕ Reject</button>
//                       </div>
//                     </div>
//                   ))
//                 }
//               </div>
//             </div>

//             {/* Queue */}
//             <div className="col">
//               <div className="col-hd">
//                 <div className="col-hd-l">
//                   <div className="col-icon a">🎧</div>
//                   <h2>Queue</h2>
//                 </div>
//                 <span className="col-count">{queue.length}</span>
//               </div>
//               <div className="col-body">
//                 {queue.length === 0
//                   ? <div className="empty"><span className="empty-icon">📭</span>Queue is empty</div>
//                   : queue.map((s,i) => (
//                     <div className={`sc ${s.status==='NOW_PLAYING'?'now':''}`} key={s.id}>
//                       <div className="sc-top">
//                         <div>
//                           <div className="sc-song">{s.song_title}</div>
//                           <div className="sc-meta">{s.artist} · {s.guest_name || 'Anonymous'}</div>
//                         </div>
//                         <span className={`sc-badge ${s.status==='NOW_PLAYING'?'now':'pos'}`}>
//                           {s.status==='NOW_PLAYING' ? '♪ Playing' : `#${i+1}`}
//                         </span>
//                       </div>
//                       <div className="sc-btns">
//                         {s.status !== 'NOW_PLAYING' && (
//                           <button className="act play" onClick={()=>action(s.id,'now-playing')}>▶ Play Now</button>
//                         )}
//                         <button className="act done" onClick={()=>action(s.id,'played')}>Mark Played</button>
//                       </div>
//                     </div>
//                   ))
//                 }
//               </div>
//             </div>

//           </div>
//         </div>
//       </div>
//     </>
//   );
// }




// import { useEffect, useMemo, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import api from '../services/api';
// import { useAuth } from '../context/AuthContext';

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
//   --blue: #4f8ef7;
//   --ff-head: 'Syne', sans-serif;
//   --ff-body: 'DM Sans', sans-serif;
//   --ease: cubic-bezier(0.4, 0, 0.2, 1);
//   --glow-lime: 0 0 20px rgba(200,241,53,0.15);
// }

// .dj-root {
//   min-height: 100vh;
//   background: var(--ink);
//   font-family: var(--ff-body);
//   color: var(--text);
//   padding: 28px 32px;
// }

// .dj-shell { max-width: 1360px; margin: 0 auto; }

// .dj-topbar {
//   display: flex;
//   justify-content: space-between;
//   align-items: center;
//   margin-bottom: 32px;
//   gap: 16px;
// }

// .dj-brand { display: flex; align-items: center; gap: 12px; }

// .dj-brand-mark {
//   width: 38px; height: 38px;
//   background: var(--lime);
//   border-radius: 10px;
//   display: grid; place-items: center;
//   color: var(--ink); flex-shrink: 0;
// }

// .dj-brand-info h1 {
//   font-family: var(--ff-head);
//   font-size: 20px; font-weight: 800;
//   letter-spacing: -0.03em; line-height: 1.1;
// }

// .dj-brand-info small { font-size: 13px; color: var(--muted); }

// .dj-topbar-right { display: flex; align-items: center; gap: 12px; }

// .dj-event-badge {
//   display: flex; align-items: center; gap: 8px;
//   padding: 8px 16px;
//   background: var(--surface);
//   border: 1px solid var(--rim);
//   border-radius: 10px;
//   font-size: 14px; color: var(--muted2);
// }

// .dj-event-badge strong { color: var(--text); font-weight: 500; }

// .dj-live-dot {
//   width: 7px; height: 7px;
//   background: var(--lime); border-radius: 50%;
//   animation: live-blink 1.5s ease-in-out infinite;
// }

// @keyframes live-blink {
//   0%, 100% { opacity: 1; box-shadow: 0 0 6px var(--lime); }
//   50% { opacity: 0.3; box-shadow: none; }
// }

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

// .btn-ghost-red {
//   border-color: rgba(255,77,106,0.25);
//   color: var(--red); background: rgba(255,77,106,0.06);
// }
// .btn-ghost-red:hover { border-color: var(--red); background: rgba(255,77,106,0.12); color: var(--red); }

// .dj-stats {
//   display: grid;
//   grid-template-columns: repeat(3, 1fr);
//   gap: 16px; margin-bottom: 28px;
// }

// .stat-card {
//   background: var(--surface); border: 1px solid var(--rim);
//   border-radius: 16px; padding: 22px 24px;
//   display: flex; align-items: center; gap: 16px;
//   transition: border-color 0.2s var(--ease);
// }
// .stat-card:hover { border-color: var(--rim2); }

// .stat-icon {
//   width: 48px; height: 48px; border-radius: 12px;
//   display: grid; place-items: center;
//   font-size: 20px; flex-shrink: 0;
// }
// .stat-icon.lime { background: rgba(200,241,53,0.1); }
// .stat-icon.red  { background: rgba(255,77,106,0.1); }
// .stat-icon.blue { background: rgba(79,142,247,0.1); }

// .stat-num {
//   font-family: var(--ff-head);
//   font-size: 32px; font-weight: 800;
//   letter-spacing: -0.04em; line-height: 1;
//   margin-bottom: 4px;
// }
// .stat-num.lime { color: var(--lime); }
// .stat-num.red  { color: var(--red); }
// .stat-num.blue { color: var(--blue); }

// .stat-label {
//   font-size: 12px; color: var(--muted);
//   text-transform: uppercase; letter-spacing: 0.08em; font-weight: 500;
// }

// .dj-cols {
//   display: grid;
//   grid-template-columns: 1fr 1fr;
//   gap: 20px;
// }

// .col-panel {
//   background: var(--surface); border: 1px solid var(--rim);
//   border-radius: 20px; overflow: hidden;
//   display: flex; flex-direction: column;
// }

// .col-head {
//   padding: 20px 24px; border-bottom: 1px solid var(--rim);
//   display: flex; justify-content: space-between; align-items: center;
//   background: var(--ink2);
// }

// .col-head-left { display: flex; align-items: center; gap: 12px; }

// .col-head-icon {
//   width: 34px; height: 34px; border-radius: 9px;
//   display: grid; place-items: center; font-size: 15px;
// }
// .col-head-icon.red   { background: rgba(255,77,106,0.12); }
// .col-head-icon.amber { background: rgba(255,179,64,0.12); }

// .col-head h2 {
//   font-family: var(--ff-head);
//   font-size: 17px; font-weight: 700; letter-spacing: -0.02em;
// }

// .col-badge {
//   padding: 3px 10px; border-radius: 99px;
//   font-size: 12px; font-weight: 600;
//   background: var(--surface2); color: var(--muted2);
//   border: 1px solid var(--rim);
// }

// .song-list {
//   flex: 1; overflow-y: auto;
//   padding: 16px; display: grid; gap: 10px;
//   max-height: 62vh;
// }
// .song-list::-webkit-scrollbar { width: 4px; }
// .song-list::-webkit-scrollbar-thumb { background: var(--rim2); border-radius: 2px; }

// .song-empty {
//   display: flex; flex-direction: column;
//   align-items: center; justify-content: center;
//   padding: 40px 20px; color: var(--muted);
//   font-size: 14px; gap: 12px; text-align: center;
// }
// .song-empty-icon { font-size: 32px; opacity: 0.4; }

// .song-card {
//   background: var(--ink2); border: 1px solid var(--rim);
//   border-radius: 14px; padding: 16px 18px;
//   transition: border-color 0.2s var(--ease), background 0.2s;
// }
// .song-card:hover { border-color: var(--rim2); background: var(--surface2); }

// .song-card.now-playing {
//   border-color: rgba(200,241,53,0.4);
//   background: rgba(200,241,53,0.04);
//   box-shadow: var(--glow-lime);
// }

// .song-card-top {
//   display: flex; justify-content: space-between;
//   align-items: flex-start; gap: 12px; margin-bottom: 12px;
// }

// .song-title {
//   font-family: var(--ff-head);
//   font-size: 15px; font-weight: 700;
//   letter-spacing: -0.02em; margin-bottom: 3px;
// }

// .song-meta { font-size: 13px; color: var(--muted); }

// .song-status-pill {
//   display: inline-flex; align-items: center; gap: 5px;
//   padding: 3px 10px; border-radius: 99px;
//   font-size: 11px; font-weight: 600;
//   text-transform: uppercase; letter-spacing: 0.06em;
//   white-space: nowrap; flex-shrink: 0;
// }
// .song-status-pill.now { background: rgba(200,241,53,0.15); color: var(--lime); border: 1px solid rgba(200,241,53,0.3); }
// .song-status-pill.pos { background: var(--surface2); color: var(--muted2); border: 1px solid var(--rim); }

// .song-actions { display: flex; gap: 8px; flex-wrap: wrap; }

// .act-btn {
//   height: 32px; padding: 0 14px; border-radius: 8px;
//   border: none; font-family: var(--ff-body);
//   font-size: 13px; font-weight: 500; cursor: pointer;
//   transition: all 0.15s var(--ease);
// }
// .act-btn:hover { filter: brightness(1.1); transform: translateY(-1px); }
// .act-btn:active { transform: translateY(0); }

// .act-approve { background: rgba(200,241,53,0.15); color: var(--lime); border: 1px solid rgba(200,241,53,0.3); }
// .act-approve:hover { background: rgba(200,241,53,0.25); }

// .act-reject { background: rgba(255,77,106,0.12); color: var(--red); border: 1px solid rgba(255,77,106,0.25); }
// .act-reject:hover { background: rgba(255,77,106,0.22); }

// .act-now { background: rgba(255,179,64,0.12); color: var(--amber); border: 1px solid rgba(255,179,64,0.25); }
// .act-now:hover { background: rgba(255,179,64,0.22); }

// .act-played { background: var(--surface2); color: var(--muted2); border: 1px solid var(--rim); }
// .act-played:hover { color: var(--text); border-color: var(--rim2); }

// @media (max-width: 1024px) { .dj-cols { grid-template-columns: 1fr; } }
// @media (max-width: 768px) {
//   .dj-root { padding: 20px 16px; }
//   .dj-stats { grid-template-columns: 1fr 1fr; }
//   .dj-topbar { flex-wrap: wrap; }
// }
// @media (max-width: 480px) {
//   .dj-stats { grid-template-columns: 1fr; }
//   .dj-topbar-right { width: 100%; }
// }
// `;

// export default function DJDashboard() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();

//   const [events, setEvents] = useState([]);
//   const [selectedToken, setSelectedToken] = useState('');
//   const [pending, setPending] = useState([]);
//   const [queue, setQueue] = useState([]);
//   const [eventName, setEventName] = useState('');

//   const nowPlaying = useMemo(() => queue.find((s) => s.status === 'NOW_PLAYING'), [queue]);

//   const loadMyEvents = async () => {
//     const res = await api.get('/my-events/');
//     const list = res.data || [];
//     setEvents(list);
//     if (list.length) {
//       const firstToken = list[0].event_token;
//       if (selectedToken !== firstToken) setSelectedToken(firstToken);
//     } else if (selectedToken) {
//       setSelectedToken('');
//     }
//   };

//   const loadEventData = async (token) => {
//     if (!token) { setPending([]); setQueue([]); setEventName(''); return; }
//     const res = await api.get(`/events/${token}/dj/`);
//     setPending(res.data.pending_requests || []);
//     setQueue(res.data.queue || []);
//     setEventName(res.data.name || '');
//   };

//   useEffect(() => { loadMyEvents().catch(() => {}); }, []);
//   useEffect(() => { loadEventData(selectedToken).catch(() => {}); }, [selectedToken]);
//   useEffect(() => {
//     const timer = setInterval(() => {
//       loadMyEvents().catch(() => {});
//       loadEventData(selectedToken).catch(() => {});
//     }, 2500);
//     return () => clearInterval(timer);
//   }, [selectedToken]);

//   const action = async (songId, endpoint) => {
//     await api.post(`/song/${songId}/${endpoint}/`);
//     await loadEventData(selectedToken);
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <div className="dj-root">
//         <div className="dj-shell">

//           <header className="dj-topbar">
//             <div className="dj-brand">
//               <div className="dj-brand-mark">
//                 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
//                   <circle cx="12" cy="12" r="3" />
//                   <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
//                 </svg>
//               </div>
//               <div className="dj-brand-info">
//                 <h1>DJ Live Queue</h1>
//                 <small>{user?.username || 'DJ'}</small>
//               </div>
//             </div>

//             <div className="dj-topbar-right">
//               {(eventName || events[0]?.name) && (
//                 <div className="dj-event-badge">
//                   <span className="dj-live-dot" />
//                   <strong>{eventName || events[0]?.name}</strong>
//                 </div>
//               )}
//               <button className="btn" onClick={() => loadEventData(selectedToken)}>↺ Refresh</button>
//               <button className="btn btn-ghost-red" onClick={() => { logout(); navigate('/dj/login'); }}>Logout</button>
//             </div>
//           </header>

//           <div className="dj-stats">
//             <div className="stat-card">
//               <div className="stat-icon red">🎵</div>
//               <div>
//                 <div className="stat-num red">{pending.length}</div>
//                 <div className="stat-label">Pending</div>
//               </div>
//             </div>
//             <div className="stat-card">
//               <div className="stat-icon lime">📋</div>
//               <div>
//                 <div className="stat-num lime">{queue.length}</div>
//                 <div className="stat-label">In Queue</div>
//               </div>
//             </div>
//             <div className="stat-card">
//               <div className="stat-icon blue">▶️</div>
//               <div>
//                 <div className="stat-num blue">{nowPlaying ? '1' : '0'}</div>
//                 <div className="stat-label">Now Playing</div>
//               </div>
//             </div>
//           </div>

//           <div className="dj-cols">
//             <div className="col-panel">
//               <div className="col-head">
//                 <div className="col-head-left">
//                   <div className="col-head-icon red">🎤</div>
//                   <h2>Pending Requests</h2>
//                 </div>
//                 <span className="col-badge">{pending.length}</span>
//               </div>
//               <div className="song-list">
//                 {pending.length === 0 ? (
//                   <div className="song-empty">
//                     <span className="song-empty-icon">🎶</span>
//                     No pending requests yet
//                   </div>
//                 ) : pending.map((s) => (
//                   <div className="song-card" key={s.id}>
//                     <div className="song-card-top">
//                       <div>
//                         <div className="song-title">{s.song_title}</div>
//                         <div className="song-meta">{s.artist} · {s.guest_name || 'Anonymous'}</div>
//                       </div>
//                     </div>
//                     <div className="song-actions">
//                       <button className="act-btn act-approve" onClick={() => action(s.id, 'approve')}>✓ Approve</button>
//                       <button className="act-btn act-reject" onClick={() => action(s.id, 'reject')}>✕ Reject</button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>

//             <div className="col-panel">
//               <div className="col-head">
//                 <div className="col-head-left">
//                   <div className="col-head-icon amber">🎧</div>
//                   <h2>Queue</h2>
//                 </div>
//                 <span className="col-badge">{queue.length}</span>
//               </div>
//               <div className="song-list">
//                 {queue.length === 0 ? (
//                   <div className="song-empty">
//                     <span className="song-empty-icon">📭</span>
//                     Queue is empty right now
//                   </div>
//                 ) : queue.map((s, idx) => (
//                   <div className={`song-card ${s.status === 'NOW_PLAYING' ? 'now-playing' : ''}`} key={s.id}>
//                     <div className="song-card-top">
//                       <div>
//                         <div className="song-title">{s.song_title}</div>
//                         <div className="song-meta">{s.artist} · {s.guest_name || 'Anonymous'}</div>
//                       </div>
//                       <span className={`song-status-pill ${s.status === 'NOW_PLAYING' ? 'now' : 'pos'}`}>
//                         {s.status === 'NOW_PLAYING' ? '▶ Now Playing' : `#${idx + 1}`}
//                       </span>
//                     </div>
//                     <div className="song-actions">
//                       {s.status !== 'NOW_PLAYING' && (
//                         <button className="act-btn act-now" onClick={() => action(s.id, 'now-playing')}>▶ Play Now</button>
//                       )}
//                       <button className="act-btn act-played" onClick={() => action(s.id, 'played')}>Mark Played</button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>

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

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

// :root {
//   --d-bg: #f8f9fc;
//   --d-bg-2: #ffffff;
//   --d-panel: #ffffff;
//   --d-border: #e0e4e8;
//   --d-text: #2a3b4c;
//   --d-muted: #6b7a8b;
//   --d-accent: #007bff;
//   --d-good: #28a745;
//   --d-bad: #dc3545;
//   --d-warn: #ffc107;
//   --d-neutral: #6c757d;
//   --d-font: 'Inter', sans-serif;
//   --d-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
//   --d-transition: all 0.2s ease;
// }

// .dj-root {
//   min-height: 100vh;
//   font-family: var(--d-font);
//   color: var(--d-text);
//   background: var(--d-bg);
//   padding: 32px;
// }

// .dj-shell { max-width: 1280px; margin: 0 auto; }

// .dj-top {
//   display: flex;
//   justify-content: space-between;
//   align-items: center;
//   gap: 16px;
//   margin-bottom: 24px;
// }

// .dj-title h1 { 
//   margin: 0; 
//   font-size: 28px; 
//   font-weight: 700;
// }

// .dj-title small { 
//   color: var(--d-muted); 
//   font-size: 14px;
//   display: block;
//   margin-top: 4px;
// }

// .dj-btn {
//   height: 40px;
//   border-radius: 8px;
//   border: 1px solid var(--d-border);
//   background: var(--d-bg-2);
//   color: var(--d-text);
//   padding: 0 16px;
//   font: inherit;
//   font-weight: 500;
//   cursor: pointer;
//   transition: var(--d-transition);
// }

// .dj-btn:hover {
//   background: #f1f3f5;
//   border-color: var(--d-accent);
// }

// .dj-control {
//   display: flex;
//   gap: 12px;
//   margin-bottom: 24px;
// }

// .dj-control select {
//   flex: 1;
//   height: 40px;
//   border-radius: 8px;
//   border: 1px solid var(--d-border);
//   background: var(--d-bg-2);
//   color: var(--d-text);
//   font: inherit;
//   padding: 0 12px;
//   transition: var(--d-transition);
// }

// .dj-control select:hover,
// .dj-control select:focus {
//   border-color: var(--d-accent);
//   outline: none;
// }

// .dj-stats {
//   display: grid;
//   grid-template-columns: repeat(3, 1fr);
//   gap: 16px;
//   margin-bottom: 24px;
// }

// .dj-stat {
//   border: 1px solid var(--d-border);
//   background: var(--d-panel);
//   border-radius: 12px;
//   padding: 16px;
//   text-align: center;
//   box-shadow: var(--d-shadow);
//   transition: var(--d-transition);
// }

// .dj-stat:hover {
//   box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
// }

// .dj-stat strong {
//   display: block;
//   font-size: 32px;
//   font-weight: 700;
//   margin-bottom: 4px;
// }

// .dj-stat span { 
//   color: var(--d-muted); 
//   font-size: 13px; 
//   text-transform: uppercase; 
//   letter-spacing: 0.05em; 
// }

// .dj-grid {
//   display: grid;
//   grid-template-columns: 1fr 1fr;
//   gap: 24px;
// }

// .dj-panel {
//   border: 1px solid var(--d-border);
//   background: var(--d-panel);
//   border-radius: 16px;
//   overflow: hidden;
//   box-shadow: var(--d-shadow);
//   transition: var(--d-transition);
// }

// .dj-panel:hover {
//   box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
// }

// .dj-head {
//   padding: 20px;
//   border-bottom: 1px solid var(--d-border);
//   display: flex;
//   justify-content: space-between;
//   align-items: center;
//   background: #f8f9fc;
// }

// .dj-head h2 { 
//   margin: 0; 
//   font-size: 20px; 
//   font-weight: 600;
// }

// .dj-head small { 
//   color: var(--d-muted); 
//   font-size: 14px;
// }

// .dj-list {
//   max-height: 65vh;
//   overflow-y: auto;
//   padding: 16px;
//   display: grid;
//   gap: 12px;
// }

// .dj-list::-webkit-scrollbar {
//   width: 6px;
// }

// .dj-list::-webkit-scrollbar-thumb {
//   background: var(--d-border);
//   border-radius: 3px;
// }

// .dj-item {
//   border: 1px solid var(--d-border);
//   border-radius: 12px;
//   padding: 16px;
//   background: var(--d-bg-2);
//   transition: var(--d-transition);
// }

// .dj-item:hover {
//   background: #f8f9fc;
//   border-color: var(--d-accent);
// }

// .dj-item h3 { 
//   margin: 0 0 6px; 
//   font-size: 16px; 
//   font-weight: 600;
// }

// .dj-item p { 
//   margin: 0; 
//   color: var(--d-muted); 
//   font-size: 14px;
// }

// .dj-actions {
//   display: flex;
//   flex-wrap: wrap;
//   gap: 10px;
//   margin-top: 12px;
// }

// .dj-action {
//   height: 36px;
//   border-radius: 8px;
//   border: none;
//   padding: 0 16px;
//   font: inherit;
//   font-size: 14px;
//   font-weight: 500;
//   cursor: pointer;
//   transition: var(--d-transition);
// }

// .dj-action:hover {
//   filter: brightness(0.95);
// }

// .dj-action.ok { 
//   background: var(--d-good); 
//   color: #ffffff; 
// }

// .dj-action.bad { 
//   background: var(--d-bad); 
//   color: #ffffff; 
// }

// .dj-action.warn { 
//   background: var(--d-warn); 
//   color: #212529; 
// }

// .dj-action.neutral { 
//   background: var(--d-neutral); 
//   color: #ffffff; 
// }

// .dj-now {
//   border: 1px solid var(--d-warn);
//   background: #fff3cd;
// }

// .dj-empty { 
//   color: var(--d-muted); 
//   padding: 16px; 
//   text-align: center;
//   font-style: italic;
// }

// @media (max-width: 1024px) {
//   .dj-grid { grid-template-columns: 1fr; }
// }

// @media (max-width: 768px) {
//   .dj-root { padding: 20px; }
//   .dj-stats { grid-template-columns: 1fr 1fr; }
//   .dj-control { flex-direction: column; }
//   .dj-control select, .dj-btn { width: 100%; }
// }

// @media (max-width: 480px) {
//   .dj-stats { grid-template-columns: 1fr; }
//   .dj-actions { flex-direction: column; gap: 8px; }
//   .dj-actions button { width: 100%; }
// }
// `;

// export default function DJDashboard() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();

//   const [events, setEvents] = useState([]);
//   const [selectedToken, setSelectedToken] = useState('');
//   const [pending, setPending] = useState([]);
//   const [queue, setQueue] = useState([]);
//   const [eventName, setEventName] = useState('');

//   const nowPlaying = useMemo(() => queue.find((s) => s.status === 'NOW_PLAYING'), [queue]);

//   const loadMyEvents = async () => {
//     const res = await api.get('/my-events/');
//     const list = res.data || [];
//     setEvents(list);

//     if (list.length) {
//       const firstToken = list[0].event_token;
//       if (selectedToken !== firstToken) {
//         setSelectedToken(firstToken);
//       }
//     } else if (selectedToken) {
//       setSelectedToken('');
//     }
//   };

//   const loadEventData = async (token) => {
//     if (!token) {
//       setPending([]);
//       setQueue([]);
//       setEventName('');
//       return;
//     }

//     const res = await api.get(`/events/${token}/dj/`);
//     setPending(res.data.pending_requests || []);
//     setQueue(res.data.queue || []);
//     setEventName(res.data.name || '');
//   };

//   useEffect(() => {
//     loadMyEvents().catch(() => {});
//   }, []);

//   useEffect(() => {
//     loadEventData(selectedToken).catch(() => {});
//   }, [selectedToken]);

//   useEffect(() => {
//     const timer = setInterval(() => {
//       loadMyEvents().catch(() => {});
//       loadEventData(selectedToken).catch(() => {});
//     }, 2500);
//     return () => clearInterval(timer);
//   }, [selectedToken]);

//   const action = async (songId, endpoint) => {
//     await api.post(`/song/${songId}/${endpoint}/`);
//     await loadEventData(selectedToken);
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <main className="dj-root">
//         <section className="dj-shell">
//           <header className="dj-top">
//             <div className="dj-title">
//               <h1>DJ Live Queue</h1>
//               <small>{user?.username || ''} · {eventName || 'No event selected'}</small>
//             </div>
//             <button className="dj-btn" onClick={() => { logout(); navigate('/dj/login'); }}>Logout</button>
//           </header>

//           <div className="dj-control">
//             <div className="dj-btn" style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
//               {eventName || events[0]?.name || 'No assigned event'}
//             </div>
//             <button className="dj-btn" onClick={() => loadEventData(selectedToken)}>Refresh</button>
//           </div>

//           <section className="dj-stats">
//             <div className="dj-stat"><strong>{pending.length}</strong><span>Pending</span></div>
//             <div className="dj-stat"><strong>{queue.length}</strong><span>Queue</span></div>
//             <div className="dj-stat"><strong>{nowPlaying ? '1' : '0'}</strong><span>Now Playing</span></div>
//           </section>

//           <section className="dj-grid">
//             <article className="dj-panel">
//               <div className="dj-head">
//                 <h2>Pending Requests</h2>
//                 <small>{pending.length} songs</small>
//               </div>
//               <div className="dj-list">
//                 {pending.length === 0 && <div className="dj-empty">No pending requests yet.</div>}
//                 {pending.map((s) => (
//                   <div className="dj-item" key={s.id}>
//                     <h3>{s.song_title} · {s.artist}</h3>
//                     <p>Requested by: {s.guest_name || 'Anonymous'}</p>
//                     <div className="dj-actions">
//                       <button className="dj-action ok" onClick={() => action(s.id, 'approve')}>Approve</button>
//                       <button className="dj-action bad" onClick={() => action(s.id, 'reject')}>Reject</button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </article>

//             <article className="dj-panel">
//               <div className="dj-head">
//                 <h2>Queue</h2>
//                 <small>{queue.length} songs</small>
//               </div>
//               <div className="dj-list">
//                 {queue.length === 0 && <div className="dj-empty">Queue is empty right now.</div>}
//                 {queue.map((s) => (
//                   <div className={`dj-item ${s.status === 'NOW_PLAYING' ? 'dj-now' : ''}`} key={s.id}>
//                     <h3>{s.song_title} · {s.artist}</h3>
//                     <p>{s.status === 'NOW_PLAYING' ? 'Now playing' : `Position ${s.position || '-'}`} · {s.guest_name || 'Anonymous'}</p>
//                     <div className="dj-actions">
//                       {s.status !== 'NOW_PLAYING' && (
//                         <button className="dj-action warn" onClick={() => action(s.id, 'now-playing')}>Set Now Playing</button>
//                       )}
//                       <button className="dj-action neutral" onClick={() => action(s.id, 'played')}>Mark Played</button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </article>
//           </section>
//         </section>
//       </main>
//     </>
//   );
// }
