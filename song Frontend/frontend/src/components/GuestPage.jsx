import { useEffect, useMemo, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';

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
@keyframes fadeUp   { from{opacity:0;transform:translateY(26px)} to{opacity:1;transform:translateY(0)} }
@keyframes fadeIn   { from{opacity:0} to{opacity:1} }
@keyframes fadeLeft { from{opacity:0;transform:translateX(-16px)} to{opacity:1;transform:translateX(0)} }
@keyframes slideUp  { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }

@keyframes border-flow {
  0%   { background-position:0% 50%; }
  100% { background-position:400% 50%; }
}
@keyframes border-flow-rev {
  0%   { background-position:400% 50%; }
  100% { background-position:0% 50%; }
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

@keyframes beat { 0%,100%{transform:scale(1)} 50%{transform:scale(1.07)} }

/* Vinyl spin + bounce */
@keyframes spin-vinyl  { to{transform:rotate(360deg)} }
@keyframes bounce-vinyl {
  0%,100% { transform:translateY(0); }
  45%     { transform:translateY(-18px); }
  65%     { transform:translateY(-7px); }
}
@keyframes vinyl-ring-out { 0%{transform:scale(1);opacity:.55} 100%{transform:scale(2.5);opacity:0} }

/* Glitch for headline */
@keyframes glitch-main {
  0%,90%,100% { transform:translate(0); text-shadow:none; }
  91% { transform:translate(-4px,2px); text-shadow:3px 0 var(--cyan); }
  92% { transform:translate(4px,-2px); text-shadow:-3px 0 var(--pink); }
  93% { transform:translate(-2px,1px); text-shadow:2px 0 var(--purple); }
  94% { transform:translate(0); text-shadow:none; }
}

/* Button pulse */
@keyframes btn-pulse {
  0%,100% { box-shadow:0 0 10px var(--cyan),0 0 24px rgba(0,245,255,.35),0 0 48px rgba(0,245,255,.15); }
  50%     { box-shadow:0 0 20px var(--cyan),0 0 48px rgba(0,245,255,.6), 0 0 80px rgba(0,245,255,.25); }
}

/* Ripple */
@keyframes ripple-expand { 0%{transform:scale(0);opacity:.4} 100%{transform:scale(4.5);opacity:0} }

/* Glow teal (now playing) */
@keyframes glow-cyan {
  0%,100% { box-shadow:0 0 12px rgba(0,245,255,.3),0 0 28px rgba(0,245,255,.12); border-color:rgba(0,245,255,.4); }
  50%     { box-shadow:0 0 28px rgba(0,245,255,.65),0 0 56px rgba(0,245,255,.28); border-color:rgba(0,245,255,.75); }
}

/* EQ bars */
@keyframes eq-a { 0%,100%{height:4px} 50%{height:var(--h,18px)} }
@keyframes sb1 { 0%,100%{height:4px}  50%{height:16px} }
@keyframes sb2 { 0%,100%{height:16px} 50%{height:5px}  }
@keyframes sb3 { 0%,100%{height:10px} 50%{height:18px} }
@keyframes sb4 { 0%,100%{height:7px}  50%{height:20px} }
@keyframes sb5 { 0%,100%{height:18px} 50%{height:4px}  }

/* card shimmer sweep */
@keyframes card-shimmer { 0%{transform:translateX(-100%) skewX(-15deg)} 100%{transform:translateX(300%) skewX(-15deg)} }

/* song card in */
@keyframes song-in { from{opacity:0;transform:translateX(10px)} to{opacity:1;transform:translateX(0)} }

/* wave bars */
@keyframes wave-dance { 0%,100%{transform:scaleY(1)} 50%{transform:scaleY(var(--s,1.8))} }

/* success pop */
@keyframes success-pop { 0%{transform:scale(.8);opacity:0} 70%{transform:scale(1.05)} 100%{transform:scale(1);opacity:1} }

/* ════════════════════════════════════
   ROOT
════════════════════════════════════ */
.gp {
  min-height:100vh; background:var(--bg);
  font-family:var(--ff-body); color:var(--white);
  position:relative; overflow-x:hidden;
}

/* ── SCANLINE OVERLAY ── */
.gp-scanline {
  position:fixed; inset:0; pointer-events:none; z-index:200; overflow:hidden;
}
.gp-scanline::before {
  content:'';
  position:absolute; left:0; right:0; height:8%;
  background:linear-gradient(180deg,transparent,rgba(0,245,255,.025),transparent);
  animation:scanline 7s linear infinite;
}
.gp-scanline::after {
  content:'';
  position:fixed; inset:0;
  background:repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,245,255,.008) 3px,rgba(0,245,255,.008) 4px);
  pointer-events:none;
}

/* ── AMBIENT ORBS ── */
.gp-orbs { position:fixed; inset:0; pointer-events:none; z-index:0; }
.gp-orb  { position:absolute; border-radius:50%; mix-blend-mode:screen; }
.gp-orb-1 { width:600px;height:600px;top:-20%;left:-15%;background:radial-gradient(circle,rgba(182,36,255,.2) 0%,transparent 62%);animation:orb-1 20s ease-in-out infinite; }
.gp-orb-2 { width:500px;height:500px;bottom:-15%;right:-10%;background:radial-gradient(circle,rgba(0,245,255,.16) 0%,transparent 62%);animation:orb-2 24s ease-in-out infinite; }
.gp-orb-3 { width:300px;height:300px;top:40%;left:40%; background:radial-gradient(circle,rgba(255,45,120,.12) 0%,transparent 62%);animation:orb-3 16s ease-in-out infinite; }
.gp-orb-4 { width:200px;height:200px;top:65%;left:5%; background:radial-gradient(circle,rgba(170,255,0,.08) 0%,transparent 62%);animation:orb-1 18s 5s ease-in-out infinite; }

/* ── LASER BEAMS ── */
.gp-lasers { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
.gp-laser  { position:absolute; }
.gp-laser-h1 { top:25%; left:0; width:100%; height:1.5px; background:linear-gradient(90deg,transparent,rgba(0,245,255,.45),transparent); filter:blur(.5px); animation:laser-h1 11s 1s ease-in-out infinite; }
.gp-laser-h2 { top:60%; left:0; width:100%; height:1px;   background:linear-gradient(90deg,transparent,rgba(182,36,255,.4),transparent); filter:blur(.5px); animation:laser-h2 15s 4s ease-in-out infinite; }
.gp-laser-h3 { top:80%; left:0; width:100%; height:1px;   background:linear-gradient(90deg,transparent,rgba(255,45,120,.3),transparent); filter:blur(.5px); animation:laser-h1 19s 8s ease-in-out infinite; }
.gp-laser-v1 { top:0; left:32%; width:1px; height:100%; background:linear-gradient(180deg,transparent,rgba(0,245,255,.25),transparent); filter:blur(.5px); animation:laser-v1 13s 3s ease-in-out infinite; }

/* ── PARTICLES ── */
.gp-particles { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
.gp-particle  { position:absolute; border-radius:50%; animation:particle-rise linear infinite; }

/* ── MUSIC NOTES ── */
.gp-notes { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
.gp-note  { position:absolute; bottom:-40px; font-size:20px; filter:drop-shadow(0 0 6px currentColor); animation:note-float linear infinite, note-sway ease-in-out infinite; }

/* ── WARP STARS ── */
.gp-stars { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
.gp-star  { position:absolute; top:50%; left:50%; border-radius:50%; animation:star-warp linear infinite; }

/* ════════════════════════════════════
   INNER WRAP
════════════════════════════════════ */
.gp-inner { position:relative; z-index:1; max-width:1140px; margin:0 auto; }

/* ── TICKER ── */
.gp-ticker {
  overflow:hidden; border-bottom:1px solid rgba(0,245,255,.1);
  background:rgba(0,245,255,.025); padding:9px 0;
  white-space:nowrap; position:sticky; top:0; z-index:100;
  backdrop-filter:blur(14px);
}
.gp-ticker-track { display:inline-flex; gap:52px; animation:ticker 22s linear infinite; }
.gp-ticker-item  { display:inline-flex; align-items:center; gap:10px; font-family:var(--ff-display); font-size:9px; letter-spacing:.22em; text-transform:uppercase; color:rgba(0,245,255,.45); }
.gp-ticker-dot   { width:4px; height:4px; border-radius:50%; background:var(--cyan); box-shadow:0 0 6px var(--cyan); }

/* ── HERO ── */
.gp-hero {
  text-align:center; padding:64px 24px 0;
  animation:fadeIn .9s var(--ease) both;
  position:relative;
}

/* Vinyl record */
.gp-vinyl-outer {
  display:inline-flex; align-items:center; justify-content:center;
  margin-bottom:36px; position:relative;
  animation:bounce-vinyl 3.6s ease-in-out infinite;
}
.gp-vinyl-ring { position:absolute; inset:-8px; border-radius:50%; border:2px solid rgba(0,245,255,.35); animation:vinyl-ring-out 2.2s ease-out infinite; }
.gp-vinyl-ring-2 { position:absolute; inset:-8px; border-radius:50%; border:2px solid rgba(182,36,255,.28); animation:vinyl-ring-out 2.2s .75s ease-out infinite; }
.gp-vinyl-ring-3 { position:absolute; inset:-8px; border-radius:50%; border:2px solid rgba(255,45,120,.22); animation:vinyl-ring-out 2.2s 1.5s ease-out infinite; }
.gp-vinyl-ring-4 { position:absolute; inset:-8px; border-radius:50%; border:1px solid rgba(170,255,0,.18); animation:vinyl-ring-out 2.2s 2.2s ease-out infinite; }

/* spinning rings on vinyl */
.gp-vinyl-spin-1 { position:absolute; inset:-16px; border-radius:50%; border:1.5px solid rgba(0,245,255,.2); animation:spin-cw 14s linear infinite; }
.gp-vinyl-spin-dot {
  position:absolute; width:6px; height:6px; border-radius:50%;
  top:50%; left:-1px; transform:translateY(-50%);
  background:var(--cyan); box-shadow:0 0 8px var(--cyan),0 0 16px rgba(0,245,255,.4);
}
.gp-vinyl-spin-2 { position:absolute; inset:-24px; border-radius:50%; border:1px dashed rgba(182,36,255,.15); animation:spin-ccw 20s linear infinite; }

.gp-vinyl {
  width:110px; height:110px; border-radius:50%; position:relative;
  background:repeating-conic-gradient(#04040f 0deg,#0a0a1e 7deg,#04040f 14deg);
  border:3px solid rgba(0,245,255,.4);
  box-shadow:0 0 40px rgba(0,245,255,.3),0 0 80px rgba(0,245,255,.1);
  animation:spin-vinyl 3.5s linear infinite;
  display:grid; place-items:center;
}
.gp-vinyl::after {
  content:''; width:28px; height:28px; border-radius:50%;
  background:radial-gradient(circle,var(--cyan),var(--purple));
  box-shadow:0 0 18px var(--cyan),0 0 36px rgba(182,36,255,.4);
}

/* eyebrow badge */
.gp-eyebrow {
  display:inline-flex; align-items:center; gap:10px; margin-bottom:22px;
  font-family:var(--ff-display); font-size:10px; letter-spacing:.24em; color:var(--cyan); text-transform:uppercase;
  padding:7px 18px; border-radius:99px;
  background:rgba(0,245,255,.04); border:1px solid rgba(0,245,255,.15);
}
.gp-eyebrow-dot {
  width:7px; height:7px; border-radius:50%; flex-shrink:0;
  background:var(--cyan); box-shadow:0 0 10px var(--cyan),0 0 20px rgba(0,245,255,.4);
  animation:blink 1.2s ease-in-out infinite;
}

/* headline — glitch */
.gp-h1 {
  font-family:var(--ff-display); font-size:clamp(2.2rem,5.5vw,4.2rem);
  font-weight:900; line-height:.92; letter-spacing:.04em; margin-bottom:20px;
  position:relative; width:fit-content; margin-left:auto; margin-right:auto;
  animation:glitch-main 9s ease-in-out infinite;
}
.gp-h1-word {
  display:block;
  background:linear-gradient(90deg,var(--cyan),var(--purple),var(--pink),var(--lime),var(--cyan));
  background-size:400%;
  -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
  animation:border-flow 5s linear infinite;
}
.gp-h1-word:nth-child(2){ animation-delay:.5s; }
.gp-h1-word:nth-child(3){ animation-delay:1s; }

.gp-sub {
  font-size:15px; color:var(--dim2); line-height:1.75;
  max-width:48ch; margin:0 auto 40px; font-weight:500; letter-spacing:.02em;
}

/* ── WAVE BARS ── */
.gp-wave { display:flex; align-items:flex-end; justify-content:center; gap:3px; height:56px; padding:0 24px; margin-bottom:4px; }
.gp-wave-b { border-radius:3px 3px 0 0; flex-shrink:0; transform-origin:bottom; }
.gp-wave-b:nth-child(4n+1){ background:var(--cyan);   box-shadow:0 0 6px rgba(0,245,255,.5); }
.gp-wave-b:nth-child(4n+2){ background:var(--purple); box-shadow:0 0 6px rgba(182,36,255,.5); }
.gp-wave-b:nth-child(4n+3){ background:var(--pink);   box-shadow:0 0 6px rgba(255,45,120,.5); }
.gp-wave-b:nth-child(4n+4){ background:var(--lime);   box-shadow:0 0 6px rgba(170,255,0,.5); }

/* live status in hero */
.gp-hero-status {
  display:inline-flex; align-items:center; gap:10px; padding:10px 20px; border-radius:12px;
  margin-top:32px; margin-bottom:0;
  background:rgba(0,245,255,.04); border:1px solid rgba(0,245,255,.14);
  font-family:var(--ff-display); font-size:9px; color:var(--cyan); font-weight:700; letter-spacing:.18em;
  position:relative; overflow:hidden;
}
.gp-hero-status::after {
  content:''; position:absolute; inset:0;
  background:linear-gradient(90deg,transparent,rgba(0,245,255,.04),transparent);
  background-size:200%; animation:border-flow 4s linear infinite;
}
.gp-hero-status-dot {
  width:8px; height:8px; border-radius:50%; flex-shrink:0;
  background:var(--cyan); box-shadow:0 0 12px var(--cyan),0 0 24px rgba(0,245,255,.4);
  animation:blink 1s ease-in-out infinite;
}
.gp-hero-status-bars { margin-left:8px; display:flex; align-items:flex-end; gap:2.5px; height:18px; }
.gp-hero-status-bar  { width:3px; border-radius:1.5px; }
.gp-hero-status-bar:nth-child(1){background:var(--cyan);   height:4px; animation:sb1 .55s ease-in-out infinite}
.gp-hero-status-bar:nth-child(2){background:var(--purple); height:16px;animation:sb2 .7s .1s ease-in-out infinite}
.gp-hero-status-bar:nth-child(3){background:var(--pink);   height:10px;animation:sb3 .5s .2s ease-in-out infinite}
.gp-hero-status-bar:nth-child(4){background:var(--lime);   height:7px; animation:sb4 .8s .05s ease-in-out infinite}
.gp-hero-status-bar:nth-child(5){background:var(--cyan);   height:18px;animation:sb5 .6s .15s ease-in-out infinite}

/* ── MAIN GRID ── */
.gp-main {
  padding:44px 24px 88px;
  display:grid; grid-template-columns:1fr 1fr; gap:26px; align-items:start;
}

/* ── PANEL ── */
.gp-panel {
  background:var(--bg1); border-radius:24px; overflow:hidden;
  border:1px solid rgba(0,245,255,.08); position:relative;
  animation:fadeUp .8s .1s var(--ease) both;
}
.gp-panel::before {
  content:''; position:absolute; top:0; left:0; right:0; height:2px;
  background:linear-gradient(90deg,var(--purple),var(--cyan),var(--pink),var(--lime),var(--purple));
  background-size:400%; animation:border-flow 3s linear infinite;
}
/* shimmer sweep on panel */
.gp-panel-shimmer {
  position:absolute; inset:0; pointer-events:none; overflow:hidden; border-radius:24px; z-index:0;
}
.gp-panel-shimmer::after {
  content:''; position:absolute; top:0; bottom:0; width:40%;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.025),transparent);
  animation:card-shimmer 7s ease-in-out infinite;
}

/* panel head */
.gp-ph {
  padding:20px 26px; border-bottom:1px solid rgba(0,245,255,.07);
  display:flex; align-items:center; justify-content:space-between;
  background:linear-gradient(135deg,rgba(0,245,255,.04),var(--bg1));
  position:relative; z-index:1;
}
.gp-ph-l { display:flex; align-items:center; gap:12px; }

/* spinning ring icon */
.gp-ph-icon-wrap { position:relative; width:42px; height:42px; flex-shrink:0; }
.gp-ph-ring-1 { position:absolute; inset:0;    border-radius:50%; border:1.5px solid rgba(0,245,255,.22); animation:spin-cw  12s linear infinite; }
.gp-ph-ring-1-dot {
  position:absolute; width:5px; height:5px; border-radius:50%;
  top:50%; left:-1px; transform:translateY(-50%);
  background:var(--cyan); box-shadow:0 0 8px var(--cyan);
}
.gp-ph-ring-2 { position:absolute; inset:5px;  border-radius:50%; border:1px dashed rgba(182,36,255,.14); animation:spin-ccw 18s linear infinite; }
.gp-ph-icon-core {
  position:absolute; inset:10px; border-radius:50%;
  display:grid; place-items:center; font-size:15px;
}
.gp-ph-icon-core.c { background:rgba(0,245,255,.1);  border:1px solid rgba(0,245,255,.18); }
.gp-ph-icon-core.p { background:rgba(182,36,255,.1); border:1px solid rgba(182,36,255,.18); }

.gp-ph-title {
  font-family:var(--ff-display); font-size:13px; font-weight:700;
  letter-spacing:.14em; color:var(--white);
}
.gp-ph-sub { font-size:12px; color:var(--dim2); margin-top:2px; }
.gp-ph-badge {
  font-family:var(--ff-display); font-size:10px; padding:5px 14px; border-radius:99px;
  background:rgba(0,245,255,.06); border:1px solid rgba(0,245,255,.15);
  color:var(--cyan); letter-spacing:.1em;
}

.gp-panel-body { padding:26px; position:relative; z-index:1; }

/* ── FORM ── */
.gp-form { display:grid; gap:20px; }
.gp-field { display:grid; gap:8px; }
.gp-label {
  font-family:var(--ff-display); font-size:9px; letter-spacing:.26em;
  text-transform:uppercase; color:var(--dim2);
  display:flex; align-items:center; gap:8px;
}
.gp-label::after { content:''; flex:1; height:1px; background:linear-gradient(90deg,rgba(0,245,255,.15),transparent); }

.gp-iw { position:relative; }
.gp-iw-icon {
  position:absolute; left:16px; top:50%; transform:translateY(-50%);
  color:var(--dim2); font-size:15px; transition:color .2s, filter .2s;
  pointer-events:none;
}
.gp-iw:focus-within .gp-iw-icon {
  color:var(--cyan); filter:drop-shadow(0 0 6px var(--cyan));
}
.gp-input {
  width:100%; height:54px; border-radius:14px;
  background:var(--bg2); border:1px solid rgba(255,255,255,.07);
  padding:0 16px 0 46px;
  font-family:var(--ff-body); font-size:15px; font-weight:600; color:var(--white);
  transition:border-color .25s, box-shadow .25s, background .2s;
  letter-spacing:.03em;
}
.gp-input::placeholder { color:var(--dim); }
.gp-input:focus {
  outline:none; background:rgba(0,245,255,.025);
  border-color:var(--cyan);
  box-shadow:0 0 0 3px rgba(0,245,255,.1), 0 0 24px rgba(0,245,255,.1);
}
.gp-input.err { border-color:var(--pink); box-shadow:0 0 0 3px rgba(255,45,120,.1); }
.gp-hint { font-family:var(--ff-display); font-size:9px; color:var(--pink); letter-spacing:.12em; font-weight:700; margin-top:2px; }

/* ── SUBMIT BUTTON ── */
.gp-btn-wrap {
  position:relative; border-radius:15px; padding:1.5px;
  background:linear-gradient(90deg,var(--purple),var(--cyan),var(--pink),var(--lime),var(--purple));
  background-size:400%; animation:border-flow 3s linear infinite;
  margin-top:4px;
}
.gp-btn-wrap.sent { animation:border-flow-rev 3s linear infinite; }
.gp-btn {
  display:flex; align-items:center; justify-content:center; gap:10px;
  width:100%; height:54px; border:none; border-radius:14px;
  background:linear-gradient(135deg,#100820,var(--bg2));
  color:var(--cyan); font-family:var(--ff-display); font-size:11px;
  font-weight:700; letter-spacing:.18em; text-transform:uppercase;
  cursor:pointer; position:relative; overflow:hidden;
  transition:background .2s var(--ease), transform .15s, color .2s;
  animation:btn-pulse 2.5s ease-in-out infinite;
}
.gp-btn:hover  { background:linear-gradient(135deg,#1a0a2e,#0a1020); transform:translateY(-2px); color:var(--white); }
.gp-btn:active { transform:translateY(0); }
.gp-btn:disabled { opacity:.45; cursor:not-allowed; transform:none; animation:none; }
.gp-btn.sent   { color:var(--lime); animation:none; }
.gp-btn-arrow  { font-size:18px; transition:transform .2s; }
.gp-btn:hover .gp-btn-arrow { transform:translateX(5px); }

/* ripple */
.gp-btn-ripple {
  position:absolute; border-radius:50%;
  background:rgba(0,245,255,.28); pointer-events:none;
  width:80px; height:80px; margin:-40px;
  animation:ripple-expand .65s ease-out forwards;
}

/* success popup */
.gp-popup-backdrop {
  position:fixed; inset:0; z-index:300;
  display:flex; align-items:center; justify-content:center;
  padding:24px;
  background:rgba(2,2,5,.7);
  backdrop-filter:blur(10px);
  animation:fadeIn .25s var(--ease);
}
.gp-popup {
  width:min(100%, 420px);
  background:linear-gradient(145deg, rgba(7,7,15,.98), rgba(12,12,26,.98));
  border:1px solid rgba(0,245,255,.2);
  border-radius:24px;
  padding:28px 24px 22px;
  position:relative;
  box-shadow:0 24px 80px rgba(0,0,0,.55), 0 0 40px rgba(0,245,255,.12);
  animation:success-pop .35s var(--ease);
  text-align:center;
}
.gp-popup::before {
  content:'';
  position:absolute; top:0; left:0; right:0; height:2px;
  background:linear-gradient(90deg,var(--purple),var(--cyan),var(--pink),var(--lime),var(--purple));
  background-size:400%;
  animation:border-flow 3s linear infinite;
}
.gp-popup-close {
  position:absolute; top:14px; right:14px;
  width:34px; height:34px;
  border:none; border-radius:50%;
  background:rgba(255,255,255,.06);
  color:var(--white);
  font-size:18px; cursor:pointer;
}
.gp-popup-icon {
  width:72px; height:72px; margin:0 auto 18px;
  border-radius:50%;
  display:grid; place-items:center;
  font-size:32px;
  color:var(--cyan);
  background:rgba(0,245,255,.08);
  border:1px solid rgba(0,245,255,.18);
  box-shadow:0 0 28px rgba(0,245,255,.16);
}
.gp-popup-title {
  font-family:var(--ff-display);
  font-size:16px;
  letter-spacing:.12em;
  color:var(--white);
  margin-bottom:10px;
}
.gp-popup-text {
  color:var(--dim2);
  font-size:15px;
  line-height:1.6;
  margin-bottom:18px;
}
.gp-popup-action {
  display:inline-flex; align-items:center; justify-content:center;
  min-width:140px; height:44px;
  border:none; border-radius:12px;
  background:linear-gradient(135deg,var(--cyan),#80fbff);
  color:#031017;
  font-family:var(--ff-display);
  font-size:11px; font-weight:700; letter-spacing:.14em;
  cursor:pointer;
}
.gp-toast { display:none; }

/* ── QUEUE LIST ── */
.gp-queue { display:flex; flex-direction:column; gap:10px; max-height:65vh; overflow-y:auto; padding-right:4px; }
.gp-queue::-webkit-scrollbar { width:3px; }
.gp-queue::-webkit-scrollbar-thumb { background:rgba(0,245,255,.2); border-radius:2px; }

.gp-empty {
  display:flex; flex-direction:column; align-items:center; justify-content:center;
  gap:14px; padding:56px 20px;
  color:var(--dim2); font-family:var(--ff-display); font-size:10px; letter-spacing:.14em;
  text-align:center;
}
.gp-empty-icon { font-size:42px; opacity:.18; filter:grayscale(1); }

/* ── SONG CARD ── */
.gp-song {
  background:var(--bg2); border:1px solid rgba(255,255,255,.06);
  border-radius:16px; padding:14px 18px;
  display:flex; align-items:center; gap:14px;
  transition:border-color .2s, transform .2s, box-shadow .2s;
  animation:song-in .35s var(--ease) both;
  position:relative; overflow:hidden;
}
.gp-song::before {
  content:''; position:absolute; top:0; left:0; right:0; height:1px;
  background:linear-gradient(90deg,transparent,rgba(0,245,255,.1),transparent);
}
.gp-song:hover { border-color:rgba(0,245,255,.22); transform:translateY(-2px); box-shadow:0 8px 24px rgba(0,0,0,.45); }
.gp-song.np {
  border-color:rgba(0,245,255,.38);
  background:linear-gradient(135deg,rgba(0,245,255,.05),var(--bg2));
  animation:glow-cyan 2.5s ease-in-out infinite, song-in .35s var(--ease) both;
}

/* track number — spinning ring wrapper */
.gp-snum-wrap { position:relative; width:40px; height:40px; flex-shrink:0; }
.gp-snum-ring { position:absolute; inset:0; border-radius:50%; border:1px solid rgba(0,245,255,.12); animation:spin-cw 10s linear infinite; }
.gp-snum-ring.np { border-color:rgba(0,245,255,.3); }
.gp-snum {
  position:absolute; inset:5px; border-radius:50%;
  background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.06);
  display:grid; place-items:center;
  font-family:var(--ff-display); font-size:12px; color:var(--dim2);
  transition:all .2s;
}
.gp-snum.np { background:rgba(0,245,255,.1); border-color:rgba(0,245,255,.25); color:var(--cyan); }

/* mini EQ inside number */
.gp-snum-eq { display:flex; align-items:flex-end; gap:2px; height:14px; }
.gp-snum-eq span { width:2.5px; border-radius:1.5px; }
.gp-snum-eq span:nth-child(1){ background:var(--cyan);   animation:eq-a .5s ease-in-out infinite;   --h:6px}
.gp-snum-eq span:nth-child(2){ background:var(--purple); animation:eq-a .7s .1s ease-in-out infinite;--h:12px}
.gp-snum-eq span:nth-child(3){ background:var(--pink);   animation:eq-a .55s .2s ease-in-out infinite;--h:8px}

.gp-sinfo { flex:1; min-width:0; }
.gp-stitle {
  font-family:var(--ff-display); font-size:14px; letter-spacing:.04em;
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-bottom:4px;
  background:linear-gradient(90deg,var(--white),rgba(238,238,255,.7));
  -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
}
.gp-smeta { font-size:13px; color:var(--dim2); font-weight:500; }

.gp-spill {
  padding:4px 12px; border-radius:99px;
  font-family:var(--ff-display); font-size:9px; font-weight:700;
  text-transform:uppercase; letter-spacing:.12em; flex-shrink:0;
}
.gp-spill.np { background:rgba(0,245,255,.1);  color:var(--cyan);  border:1px solid rgba(0,245,255,.25); animation:blink-soft .9s ease-in-out infinite; }
.gp-spill.q  { background:rgba(182,36,255,.07); color:var(--dim2); border:1px solid rgba(182,36,255,.15); }

/* ── RESPONSIVE ── */
@media(max-width:880px){ .gp-main { grid-template-columns:1fr; } }
@media(max-width:480px){
  .gp-hero { padding:48px 20px 0; }
  .gp-h1   { font-size:2rem; }
  .gp-main { padding:28px 16px 60px; }
}
`;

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
  '🎪 LIVE EVENT','💠 REQUEST YOUR SONG','🎧 DJ IS LIVE','⚡ DANCE FLOOR OPEN',
  '🎶 DROP A TRACK','🌐 PARTY MODE ON','🎤 YOUR VOICE MATTERS','💃 KEEP IT GOING',
  '🎪 LIVE EVENT','💠 REQUEST YOUR SONG','🎧 DJ IS LIVE','⚡ DANCE FLOOR OPEN',
  '🎶 DROP A TRACK','🌐 PARTY MODE ON','🎤 YOUR VOICE MATTERS','💃 KEEP IT GOING',
];

// ── Wave bar heights ──────────────────────────────────────────
const WAVE_H = [12,24,36,18,32,10,40,26,16,34,20,12,38,24,32,14,28,22,36,18,12,30,24,38,16,34,12,26,20,40,14,32,24,16,36,22,10,34,18,28,12,40,24,32];

export default function GuestPage() {
  const {token} = useParams();
  const [event,      setEvent]      = useState(null);
  const [queue,      setQueue]      = useState([]);
  const [form,       setForm]       = useState({guest_name:'',song_title:'',artist:''});
  const [submitting, setSubmitting] = useState(false);
  const [sent,       setSent]       = useState(false);
  const [ripple,     setRipple]     = useState(null);
  const [errors,     setErrors]     = useState({});
  const btnRef   = useRef(null);
  const nowPlaying = useMemo(() => queue.find(s => s.status === 'NOW_PLAYING'), [queue]);

  const load = async () => {
    if (!token) return;
    try {
      const res = await api.get(`/events/${token}/`);
      setEvent(res.data); setQueue(res.data.queue || []);
    } catch { setEvent(null); setQueue([]); }
  };
  useEffect(() => { load(); const t = setInterval(load, 2500); return () => clearInterval(t); }, [token]);
  useEffect(() => {
    if (!sent) return undefined;
    const timeoutId = setTimeout(() => setSent(false), 3500);
    return () => clearTimeout(timeoutId);
  }, [sent]);

  const validate = () => {
    const e = {};
    if (!form.song_title.trim()) e.song_title = true;
    if (!form.artist.trim())     e.artist     = true;
    setErrors(e); return !Object.keys(e).length;
  };

  const handleClick = (e) => {
    if (!btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    setRipple({x: e.clientX-r.left, y: e.clientY-r.top});
    setTimeout(() => setRipple(null), 700);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      await api.post('/song-request/', {
        event_token: token,
        guest_name:  form.guest_name.trim() || null,
        song_title:  form.song_title.trim(),
        artist:      form.artist.trim(),
      });
      setForm({guest_name:'',song_title:'',artist:''});
      setSent(true);
      await load();
    } catch { console.error('Failed'); }
    setSubmitting(false);
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="gp">
        {sent && (
          <div className="gp-popup-backdrop" onClick={() => setSent(false)}>
            <div className="gp-popup" role="dialog" aria-modal="true" aria-label="Song request sent" onClick={(e) => e.stopPropagation()}>
              <button className="gp-popup-close" type="button" onClick={() => setSent(false)} aria-label="Close popup">x</button>
              <div className="gp-popup-icon">♪</div>
              <div className="gp-popup-title">REQUEST SENT</div>
              <div className="gp-popup-text">
                Your song request is with the DJ now. Watch the live queue to see it appear.
              </div>
              <button className="gp-popup-action" type="button" onClick={() => setSent(false)}>
                CLOSE
              </button>
            </div>
          </div>
        )}

        {/* ── SCANLINE ── */}
        <div className="gp-scanline" aria-hidden="true" />

        {/* ── AMBIENT ORBS ── */}
        <div className="gp-orbs" aria-hidden="true">
          <div className="gp-orb gp-orb-1" />
          <div className="gp-orb gp-orb-2" />
          <div className="gp-orb gp-orb-3" />
          <div className="gp-orb gp-orb-4" />
        </div>

        {/* ── LASER BEAMS ── */}
        <div className="gp-lasers" aria-hidden="true">
          <div className="gp-laser gp-laser-h1" />
          <div className="gp-laser gp-laser-h2" />
          <div className="gp-laser gp-laser-h3" />
          <div className="gp-laser gp-laser-v1" />
        </div>

        {/* ── PARTICLES ── */}
        <div className="gp-particles" aria-hidden="true">
          {PARTICLES.map((p,i) => (
            <div key={i} className="gp-particle" style={{
              left:`${p.l}%`, bottom:0, width:p.s, height:p.s,
              background:p.color, boxShadow:`0 0 ${p.s*3}px ${p.color}`,
              '--sway':p.sway,
              animationDuration:`${p.dur}s`, animationDelay:`${p.delay}s`,
            }}/>
          ))}
        </div>

        {/* ── MUSIC NOTES ── */}
        <div className="gp-notes" aria-hidden="true">
          {NOTES.map((n,i) => (
            <span key={i} className="gp-note" style={{
              left:`${n.l}%`, fontSize:n.size, color:n.color,
              animationDuration:`${n.dur}s, ${n.sw}s`,
              animationDelay:`${n.delay}s, ${n.delay*.5}s`,
            }}>{n.note}</span>
          ))}
        </div>

        {/* ── WARP STARS ── */}
        <div className="gp-stars" aria-hidden="true">
          {STARS.map((s,i) => {
            const rad = (s.angle*Math.PI)/180;
            return (
              <div key={i} className="gp-star" style={{
                width:s.size, height:s.size,
                background: i%3===0 ? 'var(--cyan)' : i%3===1 ? 'var(--purple)' : 'var(--pink)',
                boxShadow:`0 0 ${s.size*2}px currentColor`,
                transform:`translate(calc(-50% + ${Math.cos(rad)*s.dist}px), calc(-50% + ${Math.sin(rad)*s.dist}px))`,
                animationDuration:`${s.dur}s`, animationDelay:`${s.delay}s`,
              }}/>
            );
          })}
        </div>

        <div className="gp-inner">

          {/* ── TICKER ── */}
          <div className="gp-ticker">
            <div className="gp-ticker-track">
              {TICKER.map((item,i) => (
                <span key={i} className="gp-ticker-item">
                  <span className="gp-ticker-dot"/>{item}
                </span>
              ))}
            </div>
          </div>

          {/* ── HERO ── */}
          <header className="gp-hero">
            {/* Vinyl with spinning rings */}
            <div className="gp-vinyl-outer">
              <div className="gp-vinyl-ring"/>
              <div className="gp-vinyl-ring-2"/>
              <div className="gp-vinyl-ring-3"/>
              <div className="gp-vinyl-ring-4"/>
              <div className="gp-vinyl-spin-1"><div className="gp-vinyl-spin-dot"/></div>
              <div className="gp-vinyl-spin-2"/>
              <div className="gp-vinyl"/>
            </div>

            <div className="gp-eyebrow">
              <span className="gp-eyebrow-dot"/>
              {event?.event_type || 'Live Event'} — System Online
            </div>

            <h1 className="gp-h1">
              <span className="gp-h1-word">{event?.name ? event.name.toUpperCase() : 'REQUEST'}</span>
              <span className="gp-h1-word">A SONG.</span>
              <span className="gp-h1-word">OWN THE NIGHT.</span>
            </h1>

            <p className="gp-sub">
              Drop your track and watch it appear live in the queue.
              The DJ sees everything in real time — keep the dance floor going all night.
            </p>

            <div className="gp-wave">
              {WAVE_H.map((h,i) => (
                <div key={i} className="gp-wave-b" style={{
                  height:`${h}px`, width:'5px',
                  '--s': (1 + Math.random()).toFixed(1),
                  animationDelay:`${(i * 0.045).toFixed(2)}s`,
                  animation:`wave-dance ${0.5 + (i%5)*0.12}s ${(i*0.045).toFixed(2)}s ease-in-out infinite`,
                }}/>
              ))}
            </div>

            {/* Live status */}
            <div className="gp-hero-status">
              <div className="gp-hero-status-dot"/>
              System Live — Requests Open
              <div className="gp-hero-status-bars">
                {[1,2,3,4,5].map(i => <div key={i} className="gp-hero-status-bar"/>)}
              </div>
            </div>
          </header>

          {/* ── MAIN ── */}
          <main className="gp-main">

            {/* FORM PANEL */}
            <div className="gp-panel">
              <div className="gp-panel-shimmer"/>
              <div className="gp-ph">
                <div className="gp-ph-l">
                  <div className="gp-ph-icon-wrap">
                    <div className="gp-ph-ring-1"><div className="gp-ph-ring-1-dot"/></div>
                    <div className="gp-ph-ring-2"/>
                    <div className="gp-ph-icon-core c">🎵</div>
                  </div>
                  <div>
                    <div className="gp-ph-title">REQUEST A SONG</div>
                    <div className="gp-ph-sub">Send it straight to the DJ</div>
                  </div>
                </div>
                <span className="gp-ph-badge">Step 1</span>
              </div>
              <div className="gp-panel-body">
                <form className="gp-form" onSubmit={submit} noValidate>
                  <div className="gp-field">
                    <label className="gp-label">Your Name <span style={{color:'var(--dim)',fontSize:'10px',textTransform:'none',letterSpacing:0,fontWeight:400}}>(optional)</span></label>
                    <div className="gp-iw">
                      <span className="gp-iw-icon">👤</span>
                      <input className="gp-input" placeholder="e.g. Alex"
                        value={form.guest_name} onChange={e => setForm({...form, guest_name:e.target.value})}/>
                    </div>
                  </div>
                  <div className="gp-field">
                    <label className="gp-label">Song Title *</label>
                    <div className="gp-iw">
                      <span className="gp-iw-icon">🎵</span>
                      <input className={`gp-input${errors.song_title?' err':''}`} placeholder="e.g. Blinding Lights"
                        value={form.song_title}
                        onChange={e => { setForm({...form,song_title:e.target.value}); setErrors({...errors,song_title:false}); }}
                        required/>
                    </div>
                    {errors.song_title && <span className="gp-hint">↑ Song title is required</span>}
                  </div>
                  <div className="gp-field">
                    <label className="gp-label">Artist *</label>
                    <div className="gp-iw">
                      <span className="gp-iw-icon">🎤</span>
                      <input className={`gp-input${errors.artist?' err':''}`} placeholder="e.g. The Weeknd"
                        value={form.artist}
                        onChange={e => { setForm({...form,artist:e.target.value}); setErrors({...errors,artist:false}); }}
                        required/>
                    </div>
                    {errors.artist && <span className="gp-hint">↑ Artist is required</span>}
                  </div>

                  <div className={`gp-btn-wrap${sent?' sent':''}`} ref={btnRef} onClick={handleClick}>
                    <button className={`gp-btn${sent?' sent':''}`} type="submit" disabled={submitting||sent}>
                      {submitting
                        ? <span>SENDING<span style={{animation:'blink-soft .6s infinite',marginLeft:4}}>...</span></span>
                        : sent
                          ? <>🎉 SENT TO DJ! ✓</>
                          : <>DROP IT <span className="gp-btn-arrow">→</span></>
                      }
                    </button>
                    {ripple && (
                      <span className="gp-btn-ripple" style={{left:ripple.x, top:ripple.y}}/>
                    )}
                  </div>
                </form>

                {sent && (
                  <div className="gp-toast">
                    ⚡ Your song is in the queue! Watch it appear on the right →
                  </div>
                )}
              </div>
            </div>

            {/* QUEUE PANEL */}
            <div className="gp-panel">
              <div className="gp-panel-shimmer"/>
              <div className="gp-ph">
                <div className="gp-ph-l">
                  <div className="gp-ph-icon-wrap">
                    <div className="gp-ph-ring-1"><div className="gp-ph-ring-1-dot"/></div>
                    <div className="gp-ph-ring-2"/>
                    <div className="gp-ph-icon-core p">🎧</div>
                  </div>
                  <div>
                    <div className="gp-ph-title">LIVE QUEUE</div>
                    <div className="gp-ph-sub">Real-time · updates every 2.5s</div>
                  </div>
                </div>
                <div style={{display:'flex',alignItems:'center',gap:10}}>
                  {nowPlaying && (
                    <span style={{fontFamily:'var(--ff-display)',fontSize:'9px',color:'var(--cyan)',letterSpacing:'.14em',animation:'blink-soft .9s ease-in-out infinite'}}>▶ LIVE</span>
                  )}
                  <span className="gp-ph-badge">{queue.length} songs</span>
                </div>
              </div>
              <div className="gp-panel-body">
                <div className="gp-queue">
                  {queue.length === 0
                    ? <div className="gp-empty">
                        <div className="gp-empty-icon">🎶</div>
                        Be the first to drop a track!
                      </div>
                    : queue.map((s,i) => (
                      <div className={`gp-song${s.status==='NOW_PLAYING'?' np':''}`} key={s.id}>
                        <div className="gp-snum-wrap">
                          <div className={`gp-snum-ring${s.status==='NOW_PLAYING'?' np':''}`}/>
                          <div className={`gp-snum${s.status==='NOW_PLAYING'?' np':''}`}>
                            {s.status==='NOW_PLAYING'
                              ? <div className="gp-snum-eq"><span/><span/><span/></div>
                              : i+1
                            }
                          </div>
                        </div>
                        <div className="gp-sinfo">
                          <div className="gp-stitle">{s.song_title}</div>
                          <div className="gp-smeta">{s.artist} · {s.guest_name || 'Anonymous'}</div>
                        </div>
                        <span className={`gp-spill${s.status==='NOW_PLAYING'?' np':' q'}`}>
                          {s.status==='NOW_PLAYING' ? 'PLAYING' : 'QUEUED'}
                        </span>
                      </div>
                    ))
                  }
                </div>
              </div>
            </div>

          </main>
        </div>
      </div>
    </>
  );
}





// import { useEffect, useMemo, useState, useRef } from 'react';
// import { useParams } from 'react-router-dom';
// import api from '../services/api';

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Righteous&family=Nunito:wght@400;600;700;800;900&display=swap');

// *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

// :root {
//   --bg:    #030d0e;
//   --bg1:   #071516;
//   --bg2:   #0b1e20;
//   --teal:  #00f0d4;
//   --lime:  #aaff00;
//   --coral: #ff4d7a;
//   --sun:   #ffdd00;
//   --cyan:  #00d4ff;
//   --white: #effffd;
//   --dim:   #1e4a4e;
//   --dim2:  #5a9a9e;
//   --glass: rgba(0,240,212,.03);
//   --gb:    rgba(0,240,212,.09);
//   --ease:  cubic-bezier(.16,1,.3,1);
//   --ff-display: 'Righteous', cursive;
//   --ff-body:    'Nunito', sans-serif;
// }

// /* ═══════════════════════
//    KEYFRAMES
// ═══════════════════════ */
// @keyframes fadeUp  { from{opacity:0;transform:translateY(26px)} to{opacity:1;transform:translateY(0)} }
// @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
// @keyframes slideUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }

// /* vinyl */
// @keyframes spin-vinyl { to{transform:rotate(360deg)} }
// @keyframes bounce-vinyl {
//   0%,100% { transform:translateY(0) rotate(0deg); }
//   25%     { transform:translateY(-20px) rotate(10deg); }
//   60%     { transform:translateY(-8px)  rotate(-6deg); }
// }
// @keyframes vinyl-ring-out { 0%{transform:scale(1);opacity:.6} 100%{transform:scale(2.4);opacity:0} }

// /* starburst */
// @keyframes ray-pulse {
//   0%,100% { opacity:.04; transform:scaleY(1); }
//   50%     { opacity:.09; transform:scaleY(1.08); }
// }

// /* confetti */
// @keyframes confetti-fall {
//   0%   { transform:translateY(-20px) rotate(0deg) scaleX(1); opacity:1; }
//   80%  { opacity:.8; }
//   100% { transform:translateY(105vh) rotate(780deg) scaleX(.4); opacity:0; }
// }

// /* border dance */
// @keyframes border-dance {
//   0%   { background-position:0% 50%; }
//   100% { background-position:400% 50%; }
// }

// /* ripple */
// @keyframes ripple-expand { 0%{transform:scale(0);opacity:.45} 100%{transform:scale(4.5);opacity:0} }

// /* glow */
// @keyframes glow-teal {
//   0%,100% { box-shadow:0 0 14px rgba(0,240,212,.3),0 0 28px rgba(0,240,212,.12); }
//   50%     { box-shadow:0 0 28px rgba(0,240,212,.55),0 0 56px rgba(0,240,212,.25); }
// }

// /* float */
// @keyframes float-up {
//   0%   { transform:translateY(0) rotate(0deg); opacity:0; }
//   8%   { opacity:1; }
//   85%  { opacity:.7; }
//   100% { transform:translateY(-90vh) rotate(400deg); opacity:0; }
// }
// @keyframes sway { 0%,100%{margin-left:0} 30%{margin-left:22px} 70%{margin-left:-18px} }

// /* ticker */
// @keyframes ticker { from{transform:translateX(0)} to{transform:translateX(-50%)} }

// /* eq */
// @keyframes eq-g { 0%,100%{height:4px} 50%{height:var(--h,16px)} }

// /* card shimmer */
// @keyframes shimmer-in { from{opacity:0;transform:translateX(10px)} to{opacity:1;transform:translateX(0)} }

// /* blink */
// @keyframes blink { 0%,100%{opacity:1} 50%{opacity:.2} }

// /* ═══════════════════════
//    ROOT
// ═══════════════════════ */
// .gp {
//   min-height:100vh; background:var(--bg);
//   font-family:var(--ff-body); color:var(--white);
//   position:relative; overflow-x:hidden;
// }

// /* teal top glow */
// .gp::before {
//   content:'';
//   position:fixed; top:-25%; left:50%; transform:translateX(-50%);
//   width:900px; height:500px; border-radius:50%;
//   background:radial-gradient(ellipse,rgba(0,240,212,.1) 0%,transparent 65%);
//   pointer-events:none; z-index:0;
// }

// /* ── STARBURST ── */
// .gp-rays {
//   position:fixed; top:38%; left:50%; transform:translate(-50%,-50%);
//   width:100vw; height:100vh; pointer-events:none; z-index:0;
// }
// .gp-ray {
//   position:absolute; top:50%; left:50%;
//   width:50vw; height:2px;
//   transform-origin:left center;
//   background:linear-gradient(90deg,transparent,rgba(0,240,212,.06),transparent);
//   animation:ray-pulse ease-in-out infinite;
// }

// /* ── CONFETTI ── */
// .gp-confetti { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
// .gp-cf-piece { position:absolute; animation:confetti-fall linear infinite; }

// /* ── FLOAT NOTES ── */
// .gp-notes { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
// .gp-note  { position:absolute; bottom:-40px; filter:drop-shadow(0 0 6px currentColor); animation:float-up linear infinite, sway ease-in-out infinite; }

// /* ── TICKER ── */
// .gp-ticker {
//   overflow:hidden; border-bottom:1px solid rgba(0,240,212,.12);
//   background:rgba(0,240,212,.03); padding:8px 0; white-space:nowrap;
//   position:sticky; top:0; z-index:100; backdrop-filter:blur(12px);
// }
// .gp-ticker-track { display:inline-flex; gap:52px; animation:ticker 20s linear infinite; }
// .gp-ticker-item  { display:inline-flex; align-items:center; gap:10px; font-size:11px; font-weight:800; letter-spacing:.16em; text-transform:uppercase; color:rgba(0,240,212,.5); }
// .gp-ticker-dot   { width:4px; height:4px; border-radius:50%; background:var(--teal); box-shadow:0 0 6px var(--teal); }

// /* ── HERO ── */
// .gp-hero {
//   position:relative; z-index:1; text-align:center;
//   padding:60px 24px 0;
//   animation:fadeIn .9s var(--ease) both;
// }

// /* vinyl */
// .gp-vinyl-outer {
//   display:inline-flex; align-items:center; justify-content:center;
//   margin-bottom:32px; position:relative;
//   animation:bounce-vinyl 3.5s ease-in-out infinite;
// }
// .gp-vinyl-ring { position:absolute; inset:-8px; border-radius:50%; border:2px solid rgba(0,240,212,.35); animation:vinyl-ring-out 2.2s ease-out infinite; }
// .gp-vinyl-ring-2 { position:absolute; inset:-8px; border-radius:50%; border:2px solid rgba(170,255,0,.25); animation:vinyl-ring-out 2.2s .75s ease-out infinite; }
// .gp-vinyl-ring-3 { position:absolute; inset:-8px; border-radius:50%; border:2px solid rgba(255,77,122,.2); animation:vinyl-ring-out 2.2s 1.5s ease-out infinite; }
// .gp-vinyl {
//   width:106px; height:106px; border-radius:50%; position:relative;
//   background:repeating-conic-gradient(#03100e 0deg,#061e1a 7deg,#03100e 14deg);
//   border:3px solid rgba(0,240,212,.45);
//   box-shadow:0 0 40px rgba(0,240,212,.35),0 0 80px rgba(0,240,212,.12);
//   animation:spin-vinyl 3.5s linear infinite;
//   display:grid; place-items:center;
// }
// .gp-vinyl::after {
//   content:''; width:28px; height:28px; border-radius:50%;
//   background:radial-gradient(circle,var(--teal),var(--lime));
//   box-shadow:0 0 18px var(--teal);
// }

// .gp-event-type {
//   display:inline-flex; align-items:center; gap:8px; padding:6px 20px;
//   border-radius:99px; margin-bottom:20px;
//   background:rgba(0,240,212,.07); border:1px solid rgba(0,240,212,.2);
//   font-size:11px; font-weight:900; letter-spacing:.18em; text-transform:uppercase; color:var(--teal);
// }
// .gp-event-dot { width:6px; height:6px; border-radius:50%; background:var(--teal); box-shadow:0 0 8px var(--teal); animation:blink 1.2s ease-in-out infinite; }

// .gp-h1 {
//   font-family:var(--ff-display); font-size:clamp(3rem,7.5vw,6rem);
//   letter-spacing:.04em; line-height:.9; margin-bottom:18px;
//   background:linear-gradient(135deg,var(--teal) 0%,var(--lime) 35%,var(--coral) 65%,var(--teal) 100%);
//   background-size:300%;
//   -webkit-background-clip:text; -webkit-text-fill-color:transparent;
//   background-clip:text; animation:border-dance 6s linear infinite;
// }
// .gp-sub { font-size:16px; color:var(--dim2); line-height:1.7; max-width:52ch; margin:0 auto 36px; font-weight:600; }

// /* wave bars */
// .gp-wave { display:flex; align-items:flex-end; justify-content:center; gap:3px; height:52px; padding:0 24px; }
// .gp-wave-b { border-radius:3px 3px 0 0; flex-shrink:0; }
// .gp-wave-b:nth-child(odd)  { background:var(--teal); box-shadow:0 0 6px rgba(0,240,212,.5); }
// .gp-wave-b:nth-child(even) { background:var(--lime);  box-shadow:0 0 6px rgba(170,255,0,.4); }
// .gp-wave-b:nth-child(3n)   { background:var(--coral); box-shadow:0 0 6px rgba(255,77,122,.4); }
// .gp-wave-b:nth-child(4n)   { background:var(--cyan);  box-shadow:0 0 6px rgba(0,212,255,.4); }

// /* ── MAIN ── */
// .gp-main {
//   position:relative; z-index:1;
//   max-width:1100px; margin:0 auto;
//   padding:40px 24px 88px;
//   display:grid; grid-template-columns:1fr 1fr; gap:28px; align-items:start;
// }

// /* ── PANEL ── */
// .gp-panel {
//   border-radius:26px; overflow:hidden;
//   background:var(--bg1); border:1px solid var(--gb);
//   position:relative;
//   animation:fadeUp .8s .1s var(--ease) both;
// }
// .gp-panel::before {
//   content:''; position:absolute; top:0; left:0; right:0; height:2px;
//   background:linear-gradient(90deg,var(--teal),var(--lime),var(--coral),var(--cyan),var(--teal));
//   background-size:400%; animation:border-dance 4s linear infinite;
// }

// .gp-ph {
//   padding:20px 28px; border-bottom:1px solid var(--gb);
//   display:flex; align-items:center; justify-content:space-between;
//   background:linear-gradient(135deg,var(--bg2),var(--bg1));
// }
// .gp-ph-l { display:flex; align-items:center; gap:12px; }
// .gp-ph-icon { width:38px; height:38px; border-radius:11px; display:grid; place-items:center; font-size:18px; }
// .gp-ph-icon.t { background:rgba(0,240,212,.1); border:1px solid rgba(0,240,212,.18); }
// .gp-ph-icon.l { background:rgba(170,255,0,.07); border:1px solid rgba(170,255,0,.15); }
// .gp-ph h2    { font-family:var(--ff-display); font-size:22px; letter-spacing:.04em; }
// .gp-ph-badge { font-size:12px; font-weight:900; color:var(--teal); background:rgba(0,240,212,.08); border:1px solid rgba(0,240,212,.2); padding:4px 14px; border-radius:99px; }
// .gp-pb { padding:28px; }

// /* form */
// .gp-form  { display:grid; gap:20px; }
// .gp-field { display:grid; gap:8px; }
// .gp-lbl {
//   font-size:10px; font-weight:900; letter-spacing:.2em; text-transform:uppercase; color:var(--dim2);
//   display:flex; align-items:center; gap:8px;
// }
// .gp-lbl::after { content:''; flex:1; height:1px; background:linear-gradient(90deg,rgba(0,240,212,.15),transparent); }

// .gp-input {
//   width:100%; height:54px; border-radius:15px;
//   background:var(--bg2); border:1px solid rgba(255,255,255,.07);
//   padding:0 18px; font-family:var(--ff-body); font-size:15px; font-weight:700; color:var(--white);
//   transition:border-color .2s, box-shadow .2s, background .2s;
// }
// .gp-input::placeholder { color:var(--dim2); font-weight:400; }
// .gp-input:focus {
//   outline:none; background:rgba(0,240,212,.025);
//   border-color:var(--teal);
//   box-shadow:0 0 0 3px rgba(0,240,212,.12),0 0 22px rgba(0,240,212,.08);
// }
// .gp-input.err { border-color:var(--coral); box-shadow:0 0 0 3px rgba(255,77,122,.1); }
// .gp-hint { font-size:12px; color:var(--coral); font-weight:800; }

// /* submit */
// .gp-btn-outer {
//   position:relative; border-radius:17px; overflow:hidden; cursor:pointer;
//   background:linear-gradient(90deg,var(--teal),var(--lime),var(--coral),var(--cyan),var(--teal));
//   background-size:400%; animation:border-dance 3s linear infinite; padding:2px; margin-top:4px;
// }
// .gp-btn-outer.sent { background:linear-gradient(135deg,var(--teal),var(--lime)); animation:none; }
// .gp-btn {
//   position:relative; width:100%; height:54px; border:none; border-radius:15px;
//   background:linear-gradient(135deg,#030e0d,var(--bg2));
//   color:var(--teal); font-family:var(--ff-display); font-size:20px; letter-spacing:.06em;
//   cursor:pointer; display:flex; align-items:center; justify-content:center; gap:12px;
//   transition:all .2s var(--ease);
//   overflow:hidden;
// }
// .gp-btn:hover  { background:linear-gradient(135deg,#061816,var(--bg2)); transform:scale(1.01); }
// .gp-btn:disabled { opacity:.55; cursor:not-allowed; transform:none; }
// .gp-btn.sent   { color:var(--lime); }

// /* ripple */
// .gp-btn-ripple {
//   position:absolute; border-radius:50%;
//   background:rgba(0,240,212,.28); pointer-events:none;
//   width:80px; height:80px; margin:-40px;
//   animation:ripple-expand .65s ease-out forwards;
// }

// .gp-toast {
//   margin-top:16px; padding:14px 18px; border-radius:14px;
//   background:rgba(0,240,212,.06); border:1px solid rgba(0,240,212,.22);
//   color:var(--teal); font-size:14px; font-weight:800;
//   display:flex; align-items:center; gap:10px;
//   animation:fadeUp .4s var(--ease);
// }

// /* queue */
// .gp-queue { display:grid; gap:10px; max-height:64vh; overflow-y:auto; padding-right:4px; }
// .gp-queue::-webkit-scrollbar { width:3px; }
// .gp-queue::-webkit-scrollbar-thumb { background:rgba(0,240,212,.22); border-radius:2px; }
// .gp-empty { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:52px 20px; gap:14px; color:var(--dim2); font-size:14px; text-align:center; }

// .gp-song {
//   background:var(--bg2); border:1px solid var(--gb);
//   border-radius:16px; padding:14px 18px;
//   display:flex; align-items:center; gap:14px;
//   transition:border-color .2s, transform .2s, box-shadow .2s;
//   animation:shimmer-in .35s var(--ease) both;
//   position:relative; overflow:hidden;
// }
// .gp-song::before { content:''; position:absolute; top:0; left:0; right:0; height:1px; background:linear-gradient(90deg,transparent,rgba(0,240,212,.15),transparent); }
// .gp-song:hover { border-color:rgba(0,240,212,.22); transform:translateY(-2px); box-shadow:0 8px 24px rgba(0,0,0,.4); }
// .gp-song.np {
//   border-color:rgba(0,240,212,.45);
//   background:rgba(0,240,212,.04);
//   animation:glow-teal 2.5s ease-in-out infinite, shimmer-in .35s var(--ease) both;
// }

// .gp-snum {
//   width:36px; height:36px; border-radius:10px; flex-shrink:0;
//   display:grid; place-items:center;
//   background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.08);
//   font-family:var(--ff-display); font-size:15px; color:var(--dim2);
//   transition:all .2s;
// }
// .gp-snum.np { background:rgba(0,240,212,.12); border-color:rgba(0,240,212,.3); color:var(--teal); }

// /* mini EQ inside num */
// .gp-snum-eq { display:flex; align-items:flex-end; gap:2px; height:16px; }
// .gp-snum-eq span { width:3px; border-radius:1.5px; background:var(--teal); }
// .gp-snum-eq span:nth-child(1){--h:6px; animation:eq-g .5s ease-in-out infinite}
// .gp-snum-eq span:nth-child(2){--h:14px;animation:eq-g .7s .1s ease-in-out infinite}
// .gp-snum-eq span:nth-child(3){--h:10px;animation:eq-g .55s .2s ease-in-out infinite}

// .gp-sinfo { flex:1; min-width:0; }
// .gp-stitle { font-family:var(--ff-display); font-size:16px; letter-spacing:.02em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-bottom:3px; }
// .gp-smeta  { font-size:13px; color:var(--dim2); font-weight:600; }

// .gp-spill { padding:4px 12px; border-radius:99px; font-size:10px; font-weight:900; text-transform:uppercase; letter-spacing:.1em; flex-shrink:0; }
// .gp-spill.np { background:rgba(0,240,212,.1); color:var(--teal); border:1px solid rgba(0,240,212,.25); }
// .gp-spill.q  { background:rgba(255,255,255,.05); color:var(--dim2); border:1px solid rgba(255,255,255,.08); }

// @media(max-width:880px){ .gp-main{grid-template-columns:1fr;} }
// @media(max-width:480px){ .gp-hero{padding:48px 20px 0;} .gp-h1{font-size:2.8rem;} .gp-main{padding:28px 16px 64px;} }
// `;

// // ── Starburst rays ────────────────────────────────────────────
// const RAYS = Array.from({length:24}, (_,i) => ({
//   angle: (i/24)*360,
//   dur:   3+Math.random()*4,
//   delay: Math.random()*4,
// }));

// // ── Confetti ──────────────────────────────────────────────────
// const CONFETTI = Array.from({length:34}, (_,i) => ({
//   left:  Math.round(1+i*2.8),
//   color: ['#00f0d4','#aaff00','#ff4d7a','#ffdd00','#00d4ff','#ffffff'][i%6],
//   size:  Math.round(5+Math.random()*7),
//   dur:   Math.round(7+i*.4),
//   delay: Math.round(i*.35),
//   rotate:Math.round(Math.random()*360),
//   round: i%4===0,
// }));

// // ── Notes ─────────────────────────────────────────────────────
// const GP_NOTES = [
//   {l:5,  n:'♪',  color:'rgba(0,240,212,.75)',  dur:11,delay:0, size:18,sw:3.5},
//   {l:16, n:'♫',  color:'rgba(170,255,0,.65)',  dur:14,delay:3, size:21,sw:4},
//   {l:27, n:'🎵', color:'rgba(255,77,122,.65)', dur:10,delay:6, size:17,sw:3},
//   {l:40, n:'♩',  color:'rgba(255,221,0,.6)',   dur:13,delay:1, size:22,sw:4.5},
//   {l:53, n:'♬',  color:'rgba(0,212,255,.65)',  dur:9, delay:8, size:19,sw:3.5},
//   {l:65, n:'♪',  color:'rgba(0,240,212,.6)',   dur:15,delay:4, size:20,sw:4},
//   {l:76, n:'🎶', color:'rgba(170,255,0,.6)',   dur:11,delay:2, size:17,sw:3},
//   {l:88, n:'♫',  color:'rgba(255,77,122,.55)', dur:12,delay:7, size:18,sw:4.5},
// ];

// // ── Ticker ────────────────────────────────────────────────────
// const GP_TICKER = [
//   '🎪 LIVE EVENT','🎵 REQUEST YOUR SONG','🎧 DJ IS LIVE','🌟 DANCE FLOOR OPEN',
//   '🎶 DROP A TRACK','🎉 PARTY MODE ON','🎤 YOUR VOICE MATTERS','💃 KEEP IT GOING',
//   '🎪 LIVE EVENT','🎵 REQUEST YOUR SONG','🎧 DJ IS LIVE','🌟 DANCE FLOOR OPEN',
//   '🎶 DROP A TRACK','🎉 PARTY MODE ON','🎤 YOUR VOICE MATTERS','💃 KEEP IT GOING',
// ];

// // ── Wave heights ──────────────────────────────────────────────
// const WAVE_H = [14,26,38,20,34,12,42,28,18,36,22,14,40,26,34,16,30,24,38,20,14,32,26,40,18,36,14,28,22,42,16,34,26,18,38,24,12,36,20,30,14,42,26,34];

// export default function GuestPage() {
//   const {token} = useParams();
//   const [event,   setEvent]   = useState(null);
//   const [queue,   setQueue]   = useState([]);
//   const [form,    setForm]    = useState({guest_name:'',song_title:'',artist:''});
//   const [submitting, setSubmitting] = useState(false);
//   const [sent,    setSent]    = useState(false);
//   const [ripple,  setRipple]  = useState(null);
//   const [errors,  setErrors]  = useState({});
//   const btnRef = useRef(null);
//   const nowPlaying = useMemo(() => queue.find(s => s.status === 'NOW_PLAYING'), [queue]);

//   const load = async () => {
//     if (!token) return;
//     try {
//       const res = await api.get(`/events/${token}/`);
//       setEvent(res.data); setQueue(res.data.queue || []);
//     } catch { setEvent(null); setQueue([]); }
//   };
//   useEffect(() => { load(); const t = setInterval(load, 2500); return () => clearInterval(t); }, [token]);

//   const validate = () => {
//     const e = {};
//     if (!form.song_title.trim()) e.song_title = true;
//     if (!form.artist.trim())     e.artist     = true;
//     setErrors(e); return !Object.keys(e).length;
//   };

//   const handleClick = (e) => {
//     if (!btnRef.current) return;
//     const r = btnRef.current.getBoundingClientRect();
//     setRipple({x: e.clientX-r.left, y: e.clientY-r.top});
//     setTimeout(() => setRipple(null), 700);
//   };

//   const submit = async (e) => {
//     e.preventDefault();
//     if (submitting || !validate()) return;
//     setSubmitting(true);
//     try {
//       await api.post('/song-request/', {
//         event_token: token,
//         guest_name:  form.guest_name.trim() || null,
//         song_title:  form.song_title.trim(),
//         artist:      form.artist.trim(),
//       });
//       setForm({guest_name:'',song_title:'',artist:''});
//       setSent(true); setTimeout(() => setSent(false), 3500);
//       await load();
//     } catch { console.error('Failed'); }
//     setSubmitting(false);
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <div className="gp">
//         {/* Rays */}
//         <div className="gp-rays" aria-hidden="true">
//           {RAYS.map((r,i) => (
//             <div key={i} className="gp-ray" style={{
//               transform:`rotate(${r.angle}deg)`,
//               animationDuration:`${r.dur}s`, animationDelay:`${r.delay}s`,
//             }}/>
//           ))}
//         </div>

//         {/* Confetti */}
//         <div className="gp-confetti" aria-hidden="true">
//           {CONFETTI.map((p,i) => (
//             <div key={i} className="gp-cf-piece" style={{
//               left:`${p.left}%`, top:-20,
//               width:p.size, height:p.size,
//               background:p.color,
//               borderRadius:p.round?'50%':'2px',
//               transform:`rotate(${p.rotate}deg)`,
//               animationDuration:`${p.dur}s`,
//               animationDelay:`${p.delay}s`,
//             }}/>
//           ))}
//         </div>

//         {/* Notes */}
//         <div className="gp-notes" aria-hidden="true">
//           {GP_NOTES.map((n,i) => (
//             <span key={i} className="gp-note" style={{
//               left:`${n.l}%`, fontSize:n.size, color:n.color,
//               animationDuration:`${n.dur}s, ${n.sw}s`,
//               animationDelay:`${n.delay}s, ${n.delay*.5}s`,
//             }}>{n.n}</span>
//           ))}
//         </div>

//         {/* TICKER */}
//         <div className="gp-ticker">
//           <div className="gp-ticker-track">
//             {GP_TICKER.map((item,i) => (
//               <span key={i} className="gp-ticker-item">
//                 <span className="gp-ticker-dot"/>{item}
//               </span>
//             ))}
//           </div>
//         </div>

//         {/* HERO */}
//         <header className="gp-hero">
//           <div className="gp-vinyl-outer">
//             <div className="gp-vinyl-ring"/>
//             <div className="gp-vinyl-ring-2"/>
//             <div className="gp-vinyl-ring-3"/>
//             <div className="gp-vinyl"/>
//           </div>
//           <div className="gp-event-type">
//             <span className="gp-event-dot"/>
//             {event?.event_type || 'Live Event'}
//           </div>
//           <h1 className="gp-h1">{event?.name || 'REQUEST A SONG'}</h1>
//           <p className="gp-sub">
//             Drop your track and watch it appear live in the queue.
//             The DJ sees everything in real time — keep the dance floor going!
//           </p>
//           <div className="gp-wave">
//             {WAVE_H.map((h,i) => (
//               <div key={i} className="gp-wave-b" style={{height:`${h}px`, width:'5px'}}/>
//             ))}
//           </div>
//         </header>

//         {/* MAIN */}
//         <main className="gp-main">
//           {/* FORM PANEL */}
//           <div className="gp-panel">
//             <div className="gp-ph">
//               <div className="gp-ph-l">
//                 <div className="gp-ph-icon t">🎵</div>
//                 <h2>REQUEST A SONG</h2>
//               </div>
//               <span className="gp-ph-badge">Step 1</span>
//             </div>
//             <div className="gp-pb">
//               <form className="gp-form" onSubmit={submit} noValidate>
//                 <div className="gp-field">
//                   <label className="gp-lbl">Your Name <span style={{color:'var(--dim2)',fontSize:'11px',textTransform:'none',letterSpacing:0,fontWeight:400}}>(optional)</span></label>
//                   <input className="gp-input" placeholder="e.g. Alex 🙌"
//                     value={form.guest_name} onChange={e => setForm({...form, guest_name:e.target.value})}/>
//                 </div>
//                 <div className="gp-field">
//                   <label className="gp-lbl">Song Title *</label>
//                   <input className={`gp-input${errors.song_title?' err':''}`} placeholder="e.g. Blinding Lights"
//                     value={form.song_title}
//                     onChange={e => { setForm({...form,song_title:e.target.value}); setErrors({...errors,song_title:false}); }}
//                     required/>
//                   {errors.song_title && <span className="gp-hint">↑ Song title is required</span>}
//                 </div>
//                 <div className="gp-field">
//                   <label className="gp-lbl">Artist *</label>
//                   <input className={`gp-input${errors.artist?' err':''}`} placeholder="e.g. The Weeknd"
//                     value={form.artist}
//                     onChange={e => { setForm({...form,artist:e.target.value}); setErrors({...errors,artist:false}); }}
//                     required/>
//                   {errors.artist && <span className="gp-hint">↑ Artist is required</span>}
//                 </div>
//                 <div className={`gp-btn-outer${sent?' sent':''}`} ref={btnRef} onClick={handleClick}>
//                   <button className={`gp-btn${sent?' sent':''}`} type="submit" disabled={submitting||sent}>
//                     {submitting ? 'SENDING…' : sent ? '🎉 SENT TO DJ!' : 'DROP IT →'}
//                   </button>
//                   {ripple && (
//                     <span className="gp-btn-ripple" style={{left:ripple.x, top:ripple.y}}/>
//                   )}
//                 </div>
//               </form>
//               {sent && (
//                 <div className="gp-toast">
//                   🎉 Your song is in the queue! Watch it appear on the right →
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* QUEUE PANEL */}
//           <div className="gp-panel">
//             <div className="gp-ph">
//               <div className="gp-ph-l">
//                 <div className="gp-ph-icon l">🎧</div>
//                 <h2>LIVE QUEUE</h2>
//               </div>
//               <div style={{display:'flex',alignItems:'center',gap:10}}>
//                 {nowPlaying && (
//                   <span style={{fontSize:11,color:'var(--teal)',fontWeight:900,letterSpacing:'.08em'}}>▶ LIVE</span>
//                 )}
//                 <span className="gp-ph-badge">{queue.length} songs</span>
//               </div>
//             </div>
//             <div className="gp-pb">
//               <div className="gp-queue">
//                 {queue.length === 0
//                   ? <div className="gp-empty">
//                       <span style={{fontSize:44,opacity:.25}}>🎶</span>
//                       Be the first to request a song!
//                     </div>
//                   : queue.map((s,i) => (
//                     <div className={`gp-song${s.status==='NOW_PLAYING'?' np':''}`} key={s.id}>
//                       <div className={`gp-snum${s.status==='NOW_PLAYING'?' np':''}`}>
//                         {s.status==='NOW_PLAYING'
//                           ? <div className="gp-snum-eq"><span/><span/><span/></div>
//                           : i+1
//                         }
//                       </div>
//                       <div className="gp-sinfo">
//                         <div className="gp-stitle">{s.song_title}</div>
//                         <div className="gp-smeta">{s.artist} · {s.guest_name || 'Anonymous'}</div>
//                       </div>
//                       <span className={`gp-spill${s.status==='NOW_PLAYING'?' np':' q'}`}>
//                         {s.status==='NOW_PLAYING' ? 'Playing' : 'Queued'}
//                       </span>
//                     </div>
//                   ))
//                 }
//               </div>
//             </div>
//           </div>
//         </main>
//       </div>
//     </>
//   );
// }




// import { useEffect, useMemo, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import api from '../services/api';
// import { MusicNotes, Lasers, Spotlights, Visualizer, VinylRecord, Ticker, EqIcon, RippleDot, ConfettiBurst, PartyStyles } from './PartyAnimations';

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Cabinet+Grotesk:wght@400;500;700;800&display=swap');
// *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
// :root{
//   --bg:#080810;--bg1:#0e0e1a;--bg2:#13131f;
//   --gold:#f0a500;--gold2:#ffcb47;
//   --white:#f0eff8;--dim:#6a6880;--dim2:#9997b0;
//   --red:#ff5566;--green:#2ecc71;
//   --glass:rgba(255,255,255,.04);--glass-b:rgba(255,255,255,.08);
//   --ff-serif:'Playfair Display',serif;--ff-sans:'Cabinet Grotesk',sans-serif;
//   --ease:cubic-bezier(.16,1,.3,1);
// }
// @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
// @keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
// @keyframes slideIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
// @keyframes glowFlicker{0%,100%{box-shadow:0 0 12px rgba(240,165,0,.3),0 0 24px rgba(240,165,0,.15)}25%{box-shadow:0 0 20px rgba(240,165,0,.5),0 0 40px rgba(240,165,0,.25)}75%{box-shadow:0 0 8px rgba(240,165,0,.2),0 0 16px rgba(240,165,0,.1)}}
// @keyframes borderFlow{0%{background-position:0% 50%}100%{background-position:200% 50%}}

// .gp{min-height:100vh;background:var(--bg);font-family:var(--ff-sans);color:var(--white);position:relative;overflow-x:hidden;}
// .gp::before{content:'';position:fixed;top:-15%;left:50%;transform:translateX(-50%);width:800px;height:600px;border-radius:50%;background:radial-gradient(ellipse,rgba(240,165,0,.08) 0%,transparent 65%);pointer-events:none;z-index:0;}

// .gp-hero{
//   position:relative;z-index:1;text-align:center;
//   padding:0;border-bottom:1px solid var(--glass-b);
//   background:linear-gradient(180deg,rgba(240,165,0,.05) 0%,transparent 100%);
//   animation:fadeUp .7s var(--ease) both;
// }
// .gp-hero::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--gold),transparent);}

// .gp-hero-top{padding:64px 24px 32px;}

// .gp-tag{display:inline-flex;align-items:center;gap:8px;background:rgba(240,165,0,.08);border:1px solid rgba(240,165,0,.2);color:var(--gold);font-size:11px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;padding:6px 16px;border-radius:99px;margin-bottom:24px;}
// .gp-hero h1{font-family:var(--ff-serif);font-size:clamp(2.6rem,6vw,4.2rem);font-weight:900;letter-spacing:-.04em;line-height:.95;margin-bottom:16px;background:linear-gradient(135deg,var(--white) 40%,var(--gold2));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
// .gp-hero p{color:var(--dim2);font-size:16px;line-height:1.65;max-width:48ch;margin:0 auto 32px;}

// /* viz row under hero */
// .gp-viz-row{
//   display:flex;align-items:center;justify-content:center;gap:20px;
//   padding:16px 24px;border-top:1px solid var(--glass-b);
//   background:rgba(0,0,0,.2);
// }
// .gp-viz-label{font-size:10px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:var(--gold);opacity:.7;}

// .gp-main{position:relative;z-index:1;max-width:1080px;margin:0 auto;padding:36px 24px 72px;display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:start;}

// .gp-panel{background:var(--bg1);border:1px solid var(--glass-b);border-radius:24px;overflow:hidden;animation:fadeUp .7s .15s var(--ease) both;}
// .gp-ph{padding:22px 28px;border-bottom:1px solid var(--glass-b);display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,var(--bg2),var(--bg1));position:relative;}
// .gp-ph::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,rgba(240,165,0,.3),transparent);}
// .gp-ph-l{display:flex;align-items:center;gap:12px;}
// .gp-ph-icon{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;font-size:16px;}
// .gp-ph-icon.g{background:rgba(240,165,0,.12);}
// .gp-ph-icon.b{background:rgba(77,159,255,.12);}
// .gp-ph h2{font-family:var(--ff-serif);font-size:18px;font-weight:700;}
// .gp-badge{padding:3px 12px;border-radius:99px;font-size:12px;font-weight:700;background:var(--bg2);color:var(--dim2);border:1px solid var(--glass-b);}
// .gp-pb{padding:28px;}

// .gp-form{display:grid;gap:18px;}
// .gp-field{display:grid;gap:8px;}
// .gp-lbl{font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--dim);}
// .gp-input{width:100%;height:52px;background:var(--bg2);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:0 18px;font-family:var(--ff-sans);font-size:15px;color:var(--white);transition:border-color .2s var(--ease),box-shadow .2s;}
// .gp-input::placeholder{color:var(--dim);}
// .gp-input:focus{outline:none;border-color:var(--gold);box-shadow:0 0 0 3px rgba(240,165,0,.12),inset 0 1px 0 rgba(240,165,0,.08);}
// .gp-input.err{border-color:var(--red);box-shadow:0 0 0 3px rgba(255,85,102,.1);}
// .gp-hint{font-size:12px;color:var(--red);}

// .gp-btn-wrap{position:relative;border-radius:16px;padding:1.5px;margin-top:4px;background:linear-gradient(90deg,var(--gold),var(--gold2),#fff8e1,var(--gold));background-size:300%;animation:borderFlow 3s linear infinite;}
// .gp-btn{width:100%;height:52px;border:none;border-radius:15px;background:linear-gradient(135deg,#1a1508,var(--bg2));color:var(--gold2);font-family:var(--ff-sans);font-size:16px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;transition:all .2s var(--ease);}
// .gp-btn:hover{background:linear-gradient(135deg,var(--gold3),#2a1f00);transform:translateY(-1px);}
// .gp-btn:disabled{opacity:.5;cursor:not-allowed;transform:none;}
// .gp-btn.sent{color:var(--green);}

// .gp-toast{margin-top:16px;padding:14px 18px;background:rgba(46,204,113,.07);border:1px solid rgba(46,204,113,.22);border-radius:14px;color:var(--green);font-size:14px;font-weight:600;display:flex;align-items:center;gap:12px;animation:fadeUp .4s var(--ease);position:relative;}

// .gp-q{display:grid;gap:10px;max-height:64vh;overflow-y:auto;padding-right:4px;}
// .gp-q::-webkit-scrollbar{width:3px;}
// .gp-q::-webkit-scrollbar-thumb{background:rgba(240,165,0,.2);border-radius:2px;}
// .gp-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 20px;gap:12px;color:var(--dim);font-size:14px;text-align:center;}
// .gp-empty-i{font-size:40px;filter:grayscale(1);opacity:.3;}

// .gp-song{background:var(--bg2);border:1px solid var(--glass-b);border-radius:16px;padding:14px 16px;display:flex;align-items:center;gap:14px;transition:border-color .2s var(--ease),transform .2s;animation:slideIn .3s var(--ease) both;}
// .gp-song:hover{border-color:rgba(240,165,0,.2);transform:translateY(-1px);}
// .gp-song.np{border-color:rgba(240,165,0,.4);background:rgba(240,165,0,.04);animation:glowFlicker 2.5s ease-in-out infinite,slideIn .3s var(--ease) both;}

// .gp-num{width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid var(--glass-b);display:grid;place-items:center;font-size:13px;font-weight:800;color:var(--dim2);flex-shrink:0;}
// .gp-num.np{background:rgba(240,165,0,.12);border-color:rgba(240,165,0,.3);color:var(--gold2);}
// .gp-si{flex:1;min-width:0;}
// .gp-st{font-family:var(--ff-serif);font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:2px;}
// .gp-sm{font-size:13px;color:var(--dim2);}
// .gp-spill{padding:3px 10px;border-radius:99px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;flex-shrink:0;display:flex;align-items:center;gap:5px;}
// .gp-spill.np{background:rgba(240,165,0,.12);color:var(--gold2);border:1px solid rgba(240,165,0,.25);}
// .gp-spill.q{background:rgba(255,255,255,.05);color:var(--dim2);border:1px solid var(--glass-b);}

// @media(max-width:860px){.gp-main{grid-template-columns:1fr;}}
// @media(max-width:480px){.gp-hero-top{padding:48px 20px 24px;}.gp-main{padding:24px 16px 56px;}}
// `;

// export default function GuestPage() {
//   const { token } = useParams();
//   const [event, setEvent] = useState(null);
//   const [queue, setQueue] = useState([]);
//   const [form, setForm] = useState({ guest_name:'', song_title:'', artist:'' });
//   const [submitting, setSubmitting] = useState(false);
//   const [sent, setSent] = useState(false);
//   const [showConfetti, setShowConfetti] = useState(false);
//   const [errors, setErrors] = useState({});
//   const queueLabel = useMemo(() => `${queue.length} song${queue.length===1?'':'s'}`, [queue]);
//   const nowPlaying = useMemo(() => queue.find(s => s.status === 'NOW_PLAYING'), [queue]);

//   const load = async () => {
//     if (!token) return;
//     try { const res = await api.get(`/events/${token}/`); setEvent(res.data); setQueue(res.data.queue||[]); }
//     catch { setEvent(null); setQueue([]); }
//   };

//   useEffect(() => { load(); const t=setInterval(load,2500); return()=>clearInterval(t); }, [token]);

//   const validate = () => {
//     const e={};
//     if (!form.song_title.trim()) e.song_title=true;
//     if (!form.artist.trim()) e.artist=true;
//     setErrors(e); return !Object.keys(e).length;
//   };

//   const submit = async (e) => {
//     e.preventDefault(); if (submitting||!validate()) return; setSubmitting(true);
//     try {
//       await api.post('/song-request/',{ event_token:token, guest_name:form.guest_name.trim()||null, song_title:form.song_title.trim(), artist:form.artist.trim() });
//       setForm({guest_name:'',song_title:'',artist:''});
//       setSent(true); setShowConfetti(true);
//       setTimeout(()=>setSent(false),3500);
//       setTimeout(()=>setShowConfetti(false),1200);
//       await load();
//     } catch { console.error('Request failed'); }
//     setSubmitting(false);
//   };

//   return (
//     <>
//       <PartyStyles />
//       <style>{CSS}</style>
//       <div className="gp">
//         <MusicNotes />
//         <Lasers />
//         <Spotlights />

//         {/* HERO */}
//         <header className="gp-hero">
//           <div className="gp-hero-top">
//             <div className="gp-tag"><RippleDot />&nbsp;{event?.event_type||'Live Event'}</div>
//             <h1>{event?.name||'Live Song Requests'}</h1>
//             <p>Submit your track and watch it appear in the live queue — the DJ reviews everything in real time.</p>
//           </div>
//           {/* VISUALIZER STRIP */}
//           <div className="gp-viz-row">
//             <span className="gp-viz-label">Dance Floor</span>
//             <Visualizer bars={16} color="gold" />
//             <VinylRecord />
//             <Visualizer bars={16} color="gold" />
//             <span className="gp-viz-label">Live</span>
//           </div>
//           <Ticker />
//         </header>

//         {/* MAIN */}
//         <main className="gp-main">
//           {/* REQUEST FORM */}
//           <div className="gp-panel">
//             <div className="gp-ph">
//               <div className="gp-ph-l">
//                 <div className="gp-ph-icon g">🎵</div>
//                 <h2>Request a Song</h2>
//               </div>
//               <span className="gp-badge">Step 1</span>
//             </div>
//             <div className="gp-pb">
//               <form className="gp-form" onSubmit={submit} noValidate>
//                 <div className="gp-field">
//                   <label className="gp-lbl">Your Name <span style={{color:'var(--dim)',fontSize:'11px',textTransform:'none',letterSpacing:0}}>(optional)</span></label>
//                   <input className="gp-input" placeholder="e.g. Alex" value={form.guest_name} onChange={e=>setForm({...form,guest_name:e.target.value})}/>
//                 </div>
//                 <div className="gp-field">
//                   <label className="gp-lbl">Song Title *</label>
//                   <input className={`gp-input${errors.song_title?' err':''}`} placeholder="e.g. Blinding Lights" value={form.song_title} onChange={e=>{setForm({...form,song_title:e.target.value});setErrors({...errors,song_title:false});}} required/>
//                   {errors.song_title && <span className="gp-hint">Song title is required</span>}
//                 </div>
//                 <div className="gp-field">
//                   <label className="gp-lbl">Artist *</label>
//                   <input className={`gp-input${errors.artist?' err':''}`} placeholder="e.g. The Weeknd" value={form.artist} onChange={e=>{setForm({...form,artist:e.target.value});setErrors({...errors,artist:false});}} required/>
//                   {errors.artist && <span className="gp-hint">Artist is required</span>}
//                 </div>
//                 <div className="gp-btn-wrap">
//                   <button className={`gp-btn${sent?' sent':''}`} type="submit" disabled={submitting||sent}>
//                     {submitting?'Sending…':sent?'✓ Request Sent!':'Send Request →'}
//                   </button>
//                 </div>
//               </form>
//               {sent && (
//                 <div className="gp-toast" style={{position:'relative'}}>
//                   <ConfettiBurst show={showConfetti} />
//                   🎉 Your request is in! The DJ will review it shortly.
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* QUEUE */}
//           <div className="gp-panel">
//             <div className="gp-ph">
//               <div className="gp-ph-l">
//                 <div className="gp-ph-icon b">🎧</div>
//                 <h2>Live Queue</h2>
//               </div>
//               <div style={{display:'flex',alignItems:'center',gap:12}}>
//                 {nowPlaying && <EqIcon style={{color:'var(--gold)'}}/>}
//                 <span className="gp-badge">{queueLabel}</span>
//               </div>
//             </div>
//             <div className="gp-pb">
//               <div className="gp-q">
//                 {queue.length===0
//                   ? <div className="gp-empty"><span className="gp-empty-i">🎶</span>Be the first to request a song!</div>
//                   : queue.map((s,i)=>(
//                     <div className={`gp-song${s.status==='NOW_PLAYING'?' np':''}`} key={s.id}>
//                       <div className={`gp-num${s.status==='NOW_PLAYING'?' np':''}`}>
//                         {s.status==='NOW_PLAYING' ? <EqIcon /> : i+1}
//                       </div>
//                       <div className="gp-si">
//                         <div className="gp-st">{s.song_title}</div>
//                         <div className="gp-sm">{s.artist} · {s.guest_name||'Anonymous'}</div>
//                       </div>
//                       <span className={`gp-spill${s.status==='NOW_PLAYING'?' np':' q'}`}>
//                         {s.status==='NOW_PLAYING' ? 'Playing' : 'Queued'}
//                       </span>
//                     </div>
//                   ))
//                 }
//               </div>
//             </div>
//           </div>
//         </main>
//       </div>
//     </>
//   );
// }




// import { useEffect, useMemo, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import api from '../services/api';

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Cabinet+Grotesk:wght@400;500;700;800&display=swap');

// *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}

// :root{
//   --bg:#080810; --bg1:#0e0e1a; --bg2:#13131f;
//   --gold:#f0a500; --gold2:#ffcb47;
//   --white:#f0eff8; --dim:#6a6880; --dim2:#9997b0;
//   --red:#ff5566; --green:#2ecc71;
//   --glass:rgba(255,255,255,.04); --glass-b:rgba(255,255,255,.08);
//   --ff-serif:'Playfair Display',serif;
//   --ff-sans:'Cabinet Grotesk',sans-serif;
//   --ease:cubic-bezier(.16,1,.3,1);
// }

// @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
// @keyframes blink{0%,100%{opacity:1;box-shadow:0 0 8px var(--gold)}50%{opacity:.3;box-shadow:none}}
// @keyframes orb{0%,100%{transform:translate(0,0)}50%{transform:translate(30px,-20px)}}
// @keyframes slideIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
// @keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}

// /* ROOT */
// .gp{
//   min-height:100vh; background:var(--bg);
//   font-family:var(--ff-sans); color:var(--white);
//   position:relative; overflow-x:hidden;
// }

// /* ambient blobs */
// .gp::before{
//   content:''; position:fixed; top:-15%; left:50%; transform:translateX(-50%);
//   width:800px; height:600px; border-radius:50%;
//   background:radial-gradient(ellipse,rgba(240,165,0,.08) 0%,transparent 65%);
//   pointer-events:none; z-index:0;
//   animation:orb 16s ease-in-out infinite;
// }

// /* ── HERO ── */
// .gp-hero{
//   position:relative; z-index:1;
//   text-align:center; padding:72px 24px 56px;
//   border-bottom:1px solid var(--glass-b);
//   background:linear-gradient(180deg,rgba(240,165,0,.05) 0%,transparent 100%);
//   animation:fadeUp .7s var(--ease) both;
// }

// .gp-hero::after{
//   content:''; position:absolute; bottom:0; left:0; right:0; height:1px;
//   background:linear-gradient(90deg,transparent,var(--gold),transparent);
// }

// .gp-tag{
//   display:inline-flex; align-items:center; gap:8px;
//   background:rgba(240,165,0,.08); border:1px solid rgba(240,165,0,.2);
//   color:var(--gold); font-size:11px; font-weight:700;
//   letter-spacing:.15em; text-transform:uppercase;
//   padding:6px 16px; border-radius:99px; margin-bottom:24px;
// }
// .gp-dot{ width:7px; height:7px; border-radius:50%; background:var(--gold); animation:blink 2s ease-in-out infinite; }

// .gp-hero h1{
//   font-family:var(--ff-serif);
//   font-size:clamp(2.6rem,6vw,4.2rem);
//   font-weight:900; letter-spacing:-.04em; line-height:.95;
//   margin-bottom:16px;
//   background:linear-gradient(135deg,var(--white) 40%,var(--gold2));
//   -webkit-background-clip:text; -webkit-text-fill-color:transparent;
//   background-clip:text;
// }

// .gp-hero p{
//   color:var(--dim2); font-size:16px; line-height:1.65;
//   max-width:48ch; margin:0 auto;
// }

// /* ── MAIN GRID ── */
// .gp-main{
//   position:relative; z-index:1;
//   max-width:1080px; margin:0 auto;
//   padding:44px 24px 72px;
//   display:grid; grid-template-columns:1fr 1fr; gap:24px; align-items:start;
// }

// /* ── PANEL ── */
// .gp-panel{
//   background:var(--bg1); border:1px solid var(--glass-b);
//   border-radius:24px; overflow:hidden;
//   animation:fadeUp .7s .15s var(--ease) both;
// }

// .gp-ph{
//   padding:22px 28px; border-bottom:1px solid var(--glass-b);
//   display:flex; justify-content:space-between; align-items:center;
//   background:linear-gradient(135deg,var(--bg2),var(--bg1));
//   position:relative;
// }
// .gp-ph::after{
//   content:''; position:absolute; bottom:0; left:0; right:0; height:1px;
//   background:linear-gradient(90deg,transparent,rgba(240,165,0,.3),transparent);
// }

// .gp-ph-l{ display:flex; align-items:center; gap:12px; }
// .gp-ph-icon{
//   width:36px; height:36px; border-radius:10px;
//   display:grid; place-items:center; font-size:16px;
// }
// .gp-ph-icon.g{ background:rgba(240,165,0,.12); }
// .gp-ph-icon.b{ background:rgba(77,159,255,.12); }

// .gp-ph h2{ font-family:var(--ff-serif); font-size:18px; font-weight:700; }

// .gp-badge{
//   padding:3px 12px; border-radius:99px;
//   font-size:12px; font-weight:700; letter-spacing:.05em;
//   background:var(--bg2); color:var(--dim2); border:1px solid var(--glass-b);
// }

// .gp-pb{ padding:28px; }

// /* FORM */
// .gp-form{ display:grid; gap:18px; }
// .gp-field{ display:grid; gap:8px; }
// .gp-lbl{
//   font-size:11px; font-weight:700; letter-spacing:.1em;
//   text-transform:uppercase; color:var(--dim);
// }

// .gp-input{
//   width:100%; height:52px;
//   background:var(--bg2); border:1px solid rgba(255,255,255,.08);
//   border-radius:14px; padding:0 18px;
//   font-family:var(--ff-sans); font-size:15px; color:var(--white);
//   transition:border-color .2s var(--ease), box-shadow .2s;
// }
// .gp-input::placeholder{ color:var(--dim); }
// .gp-input:focus{
//   outline:none; border-color:var(--gold);
//   box-shadow:0 0 0 3px rgba(240,165,0,.12), inset 0 1px 0 rgba(240,165,0,.08);
// }
// .gp-input.err{ border-color:var(--red); box-shadow:0 0 0 3px rgba(255,85,102,.1); }
// .gp-hint{ font-size:12px; color:var(--red); }

// /* submit */
// .gp-btn-wrap{
//   position:relative; border-radius:16px; padding:1.5px; margin-top:4px;
//   background:linear-gradient(90deg,var(--gold),var(--gold2),#fff8e1,var(--gold));
//   background-size:300%;
//   animation:shimmer 3s linear infinite;
// }
// .gp-btn{
//   width:100%; height:52px; border:none; border-radius:15px;
//   background:linear-gradient(135deg,#1a1508,var(--bg2));
//   color:var(--gold2); font-family:var(--ff-sans);
//   font-size:16px; font-weight:800;
//   cursor:pointer; display:flex; align-items:center;
//   justify-content:center; gap:10px;
//   transition:all .2s var(--ease);
// }
// .gp-btn:hover{ background:linear-gradient(135deg,var(--gold3),#2a1f00); transform:translateY(-1px); }
// .gp-btn:disabled{ opacity:.5; cursor:not-allowed; transform:none; }
// .gp-btn.sent{ color:var(--green); }

// .gp-toast{
//   margin-top:16px; padding:14px 18px;
//   background:rgba(46,204,113,.07); border:1px solid rgba(46,204,113,.22);
//   border-radius:14px; color:var(--green);
//   font-size:14px; font-weight:600;
//   display:flex; align-items:center; gap:12px;
//   animation:fadeUp .4s var(--ease);
// }

// /* QUEUE */
// .gp-q{ display:grid; gap:10px; max-height:64vh; overflow-y:auto; padding-right:4px; }
// .gp-q::-webkit-scrollbar{ width:3px; }
// .gp-q::-webkit-scrollbar-thumb{ background:rgba(240,165,0,.2); border-radius:2px; }

// .gp-empty{
//   display:flex; flex-direction:column; align-items:center;
//   justify-content:center; padding:48px 20px; gap:12px;
//   color:var(--dim); font-size:14px; text-align:center;
// }
// .gp-empty-i{ font-size:40px; filter:grayscale(1); opacity:.3; }

// .gp-song{
//   background:var(--bg2); border:1px solid var(--glass-b);
//   border-radius:16px; padding:14px 16px;
//   display:flex; align-items:center; gap:14px;
//   transition:border-color .2s var(--ease), transform .2s;
//   animation:slideIn .3s var(--ease) both;
// }
// .gp-song:hover{ border-color:rgba(240,165,0,.2); transform:translateY(-1px); }
// .gp-song.np{ border-color:rgba(240,165,0,.4); background:rgba(240,165,0,.04); }

// .gp-num{
//   width:34px; height:34px; border-radius:10px;
//   background:rgba(255,255,255,.05); border:1px solid var(--glass-b);
//   display:grid; place-items:center;
//   font-size:13px; font-weight:800; color:var(--dim2); flex-shrink:0;
// }
// .gp-num.np{ background:rgba(240,165,0,.12); border-color:rgba(240,165,0,.3); color:var(--gold2); }

// .gp-si{ flex:1; min-width:0; }
// .gp-st{
//   font-family:var(--ff-serif); font-size:14px; font-weight:700;
//   white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-bottom:2px;
// }
// .gp-sm{ font-size:13px; color:var(--dim2); }

// .gp-spill{
//   padding:3px 10px; border-radius:99px;
//   font-size:11px; font-weight:700; text-transform:uppercase;
//   letter-spacing:.07em; flex-shrink:0;
// }
// .gp-spill.np{ background:rgba(240,165,0,.12); color:var(--gold2); border:1px solid rgba(240,165,0,.25); }
// .gp-spill.q { background:rgba(255,255,255,.05); color:var(--dim2); border:1px solid var(--glass-b); }

// @media(max-width:860px){ .gp-main{ grid-template-columns:1fr; } }
// @media(max-width:480px){
//   .gp-hero{ padding:52px 20px 40px; }
//   .gp-main{ padding:28px 16px 56px; }
// }
// `;

// export default function GuestPage() {
//   const { token } = useParams();
//   const [event, setEvent] = useState(null);
//   const [queue, setQueue] = useState([]);
//   const [form, setForm] = useState({ guest_name:'', song_title:'', artist:'' });
//   const [submitting, setSubmitting] = useState(false);
//   const [sent, setSent] = useState(false);
//   const [errors, setErrors] = useState({});

//   const queueLabel = useMemo(() => `${queue.length} song${queue.length===1?'':'s'}`, [queue]);

//   const load = async () => {
//     if (!token) return;
//     try {
//       const res = await api.get(`/events/${token}/`);
//       setEvent(res.data); setQueue(res.data.queue || []);
//     } catch { setEvent(null); setQueue([]); }
//   };

//   useEffect(() => { load(); const t=setInterval(load,2500); return()=>clearInterval(t); }, [token]);

//   const validate = () => {
//     const e = {};
//     if (!form.song_title.trim()) e.song_title = true;
//     if (!form.artist.trim()) e.artist = true;
//     setErrors(e); return !Object.keys(e).length;
//   };

//   const submit = async (e) => {
//     e.preventDefault();
//     if (submitting || !validate()) return;
//     setSubmitting(true);
//     try {
//       await api.post('/song-request/', {
//         event_token:token, guest_name:form.guest_name.trim()||null,
//         song_title:form.song_title.trim(), artist:form.artist.trim(),
//       });
//       setForm({ guest_name:'', song_title:'', artist:'' });
//       setSent(true); setTimeout(()=>setSent(false),3500); await load();
//     } catch { console.error('Request failed'); }
//     setSubmitting(false);
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <div className="gp">

//         {/* HERO */}
//         <header className="gp-hero">
//           <div className="gp-tag"><span className="gp-dot"/>{event?.event_type||'Live Event'}</div>
//           <h1>{event?.name||'Live Song Requests'}</h1>
//           <p>Submit your track and watch it appear in the live queue — the DJ reviews everything in real time.</p>
//         </header>

//         {/* MAIN */}
//         <main className="gp-main">

//           {/* REQUEST */}
//           <div className="gp-panel">
//             <div className="gp-ph">
//               <div className="gp-ph-l">
//                 <div className="gp-ph-icon g">🎵</div>
//                 <h2>Request a Song</h2>
//               </div>
//               <span className="gp-badge">Step 1</span>
//             </div>
//             <div className="gp-pb">
//               <form className="gp-form" onSubmit={submit} noValidate>
//                 <div className="gp-field">
//                   <label className="gp-lbl">Your Name <span style={{color:'var(--dim)',fontSize:'11px',textTransform:'none',letterSpacing:0}}>(optional)</span></label>
//                   <input className="gp-input" placeholder="e.g. Alex" value={form.guest_name} onChange={e=>setForm({...form,guest_name:e.target.value})}/>
//                 </div>
//                 <div className="gp-field">
//                   <label className="gp-lbl">Song Title *</label>
//                   <input className={`gp-input${errors.song_title?' err':''}`} placeholder="e.g. Blinding Lights" value={form.song_title} onChange={e=>{setForm({...form,song_title:e.target.value});setErrors({...errors,song_title:false});}} required/>
//                   {errors.song_title && <span className="gp-hint">Song title is required</span>}
//                 </div>
//                 <div className="gp-field">
//                   <label className="gp-lbl">Artist *</label>
//                   <input className={`gp-input${errors.artist?' err':''}`} placeholder="e.g. The Weeknd" value={form.artist} onChange={e=>{setForm({...form,artist:e.target.value});setErrors({...errors,artist:false});}} required/>
//                   {errors.artist && <span className="gp-hint">Artist is required</span>}
//                 </div>
//                 <div className="gp-btn-wrap">
//                   <button className={`gp-btn${sent?' sent':''}`} type="submit" disabled={submitting||sent}>
//                     {submitting?'Sending…':sent?'✓ Request Sent!':'Send Request →'}
//                   </button>
//                 </div>
//               </form>
//               {sent && <div className="gp-toast">🎉 Your request is in! The DJ will review it shortly.</div>}
//             </div>
//           </div>

//           {/* QUEUE */}
//           <div className="gp-panel">
//             <div className="gp-ph">
//               <div className="gp-ph-l">
//                 <div className="gp-ph-icon b">🎧</div>
//                 <h2>Live Queue</h2>
//               </div>
//               <span className="gp-badge">{queueLabel}</span>
//             </div>
//             <div className="gp-pb">
//               <div className="gp-q">
//                 {queue.length===0
//                   ? <div className="gp-empty"><span className="gp-empty-i">🎶</span>Be the first to request a song!</div>
//                   : queue.map((s,i) => (
//                     <div className={`gp-song${s.status==='NOW_PLAYING'?' np':''}`} key={s.id}>
//                       <div className={`gp-num${s.status==='NOW_PLAYING'?' np':''}`}>
//                         {s.status==='NOW_PLAYING'?'♪':i+1}
//                       </div>
//                       <div className="gp-si">
//                         <div className="gp-st">{s.song_title}</div>
//                         <div className="gp-sm">{s.artist} · {s.guest_name||'Anonymous'}</div>
//                       </div>
//                       <span className={`gp-spill${s.status==='NOW_PLAYING'?' np':' q'}`}>
//                         {s.status==='NOW_PLAYING'?'Playing':'Queued'}
//                       </span>
//                     </div>
//                   ))
//                 }
//               </div>
//             </div>
//           </div>

//         </main>
//       </div>
//     </>
//   );
// }




// import { useEffect, useMemo, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import api from '../services/api';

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
//   --good: #34d399;
//   --ff-head: 'Syne', sans-serif;
//   --ff-body: 'DM Sans', sans-serif;
//   --ease: cubic-bezier(0.4, 0, 0.2, 1);
// }

// .gp-root {
//   min-height: 100vh;
//   background: var(--ink);
//   font-family: var(--ff-body);
//   color: var(--text);
//   position: relative;
//   overflow-x: hidden;
// }

// .gp-root::before {
//   content: '';
//   position: fixed;
//   top: -30vh; left: 50%;
//   transform: translateX(-50%);
//   width: 700px; height: 500px;
//   background: radial-gradient(ellipse, rgba(200,241,53,0.06) 0%, transparent 65%);
//   pointer-events: none; z-index: 0;
// }

// .gp-hero {
//   position: relative; z-index: 1;
//   text-align: center;
//   padding: 64px 24px 48px;
//   border-bottom: 1px solid var(--rim);
//   background: linear-gradient(180deg, rgba(200,241,53,0.03) 0%, transparent 100%);
// }

// .gp-event-type {
//   display: inline-flex; align-items: center; gap: 8px;
//   background: rgba(200,241,53,0.08);
//   border: 1px solid rgba(200,241,53,0.2);
//   color: var(--lime);
//   font-size: 12px; font-weight: 600;
//   letter-spacing: 0.1em; text-transform: uppercase;
//   padding: 5px 14px; border-radius: 99px; margin-bottom: 20px;
// }

// .gp-live-dot {
//   width: 6px; height: 6px;
//   background: var(--lime); border-radius: 50%;
//   animation: gp-pulse 2s ease-in-out infinite;
// }

// @keyframes gp-pulse {
//   0%, 100% { opacity: 1; box-shadow: 0 0 6px var(--lime); }
//   50% { opacity: 0.3; box-shadow: none; }
// }

// .gp-hero h1 {
//   font-family: var(--ff-head);
//   font-size: clamp(2.4rem, 6vw, 4rem);
//   font-weight: 800; letter-spacing: -0.04em;
//   line-height: 1.0; margin-bottom: 14px;
// }

// .gp-hero p {
//   color: var(--muted2); font-size: 16px;
//   max-width: 46ch; margin: 0 auto; line-height: 1.6;
// }

// .gp-main {
//   position: relative; z-index: 1;
//   max-width: 1060px; margin: 0 auto;
//   padding: 36px 24px 60px;
//   display: grid;
//   grid-template-columns: 1fr 1fr;
//   gap: 24px; align-items: start;
// }

// .gp-panel {
//   background: var(--surface);
//   border: 1px solid var(--rim);
//   border-radius: 20px; overflow: hidden;
// }

// .gp-panel-head {
//   padding: 20px 24px; border-bottom: 1px solid var(--rim);
//   display: flex; justify-content: space-between; align-items: center;
//   background: var(--ink2);
// }

// .gp-panel-head-left { display: flex; align-items: center; gap: 10px; }

// .gp-panel-icon {
//   width: 32px; height: 32px; border-radius: 9px;
//   display: grid; place-items: center; font-size: 14px;
// }
// .gp-panel-icon.lime { background: rgba(200,241,53,0.12); }
// .gp-panel-icon.blue { background: rgba(79,142,247,0.12); }

// .gp-panel-head h2 {
//   font-family: var(--ff-head);
//   font-size: 16px; font-weight: 700; letter-spacing: -0.02em;
// }

// .gp-panel-badge {
//   padding: 3px 10px; border-radius: 99px;
//   font-size: 12px; font-weight: 600;
//   background: var(--surface2); color: var(--muted2);
//   border: 1px solid var(--rim);
// }

// .gp-panel-body { padding: 24px; }

// .gp-form { display: grid; gap: 16px; }

// .gp-field { display: grid; gap: 7px; }

// .gp-label {
//   font-size: 12px; font-weight: 500;
//   letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted);
// }

// .gp-input {
//   width: 100%; height: 50px;
//   background: var(--ink2); border: 1px solid var(--rim);
//   border-radius: 12px; padding: 0 16px;
//   font-family: var(--ff-body); font-size: 15px; color: var(--text);
//   transition: border-color 0.2s var(--ease), box-shadow 0.2s;
// }
// .gp-input::placeholder { color: var(--muted); }
// .gp-input:focus {
//   outline: none; border-color: var(--lime);
//   box-shadow: 0 0 0 3px rgba(200,241,53,0.1);
// }
// .gp-input.err {
//   border-color: var(--red);
//   box-shadow: 0 0 0 3px rgba(255,77,106,0.1);
// }

// .gp-err-hint { font-size: 12px; color: var(--red); }

// .gp-submit {
//   margin-top: 4px; width: 100%; height: 52px;
//   background: var(--lime); color: var(--ink);
//   border: none; border-radius: 12px;
//   font-family: var(--ff-head); font-size: 16px; font-weight: 700;
//   cursor: pointer;
//   display: flex; align-items: center; justify-content: center; gap: 8px;
//   transition: background 0.2s var(--ease), transform 0.15s, box-shadow 0.2s;
// }
// .gp-submit:hover:not(:disabled) {
//   background: var(--lime2);
//   box-shadow: 0 8px 24px rgba(200,241,53,0.2);
//   transform: translateY(-1px);
// }
// .gp-submit:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }
// .gp-submit.sent {
//   background: rgba(52,211,153,0.15); color: var(--good);
//   border: 1px solid rgba(52,211,153,0.3);
// }

// .gp-success {
//   margin-top: 14px; padding: 14px 16px;
//   background: rgba(52,211,153,0.07);
//   border: 1px solid rgba(52,211,153,0.25);
//   border-radius: 12px; color: var(--good);
//   font-size: 14px; font-weight: 500;
//   display: flex; align-items: center; gap: 10px;
//   animation: gp-slide-in 0.3s var(--ease);
// }

// @keyframes gp-slide-in {
//   from { opacity: 0; transform: translateY(-8px); }
//   to { opacity: 1; transform: translateY(0); }
// }

// .gp-queue {
//   display: grid; gap: 10px;
//   max-height: 62vh; overflow-y: auto; padding-right: 4px;
// }
// .gp-queue::-webkit-scrollbar { width: 4px; }
// .gp-queue::-webkit-scrollbar-thumb { background: var(--rim2); border-radius: 2px; }

// .gp-empty {
//   display: flex; flex-direction: column;
//   align-items: center; justify-content: center;
//   padding: 40px 20px; color: var(--muted);
//   font-size: 14px; gap: 12px; text-align: center;
// }
// .gp-empty-icon { font-size: 36px; opacity: 0.35; }

// .gp-song {
//   background: var(--ink2); border: 1px solid var(--rim);
//   border-radius: 14px; padding: 14px 16px;
//   display: flex; align-items: center; gap: 14px;
//   transition: border-color 0.2s var(--ease);
// }
// .gp-song:hover { border-color: var(--rim2); }
// .gp-song.now-playing {
//   border-color: rgba(200,241,53,0.4);
//   background: rgba(200,241,53,0.03);
// }

// .gp-song-num {
//   width: 32px; height: 32px; border-radius: 8px;
//   background: var(--surface2); border: 1px solid var(--rim);
//   display: grid; place-items: center;
//   font-size: 12px; font-weight: 700; color: var(--muted2); flex-shrink: 0;
// }
// .gp-song-num.now-playing-num {
//   background: rgba(200,241,53,0.12);
//   border-color: rgba(200,241,53,0.3); color: var(--lime);
// }

// .gp-song-info { flex: 1; min-width: 0; }

// .gp-song-title {
//   font-family: var(--ff-head);
//   font-size: 14px; font-weight: 700; letter-spacing: -0.02em;
//   white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
//   margin-bottom: 2px;
// }

// .gp-song-meta { font-size: 13px; color: var(--muted); }

// .gp-song-pill {
//   padding: 3px 10px; border-radius: 99px;
//   font-size: 11px; font-weight: 600;
//   text-transform: uppercase; letter-spacing: 0.06em; flex-shrink: 0;
// }
// .gp-song-pill.now { background: rgba(200,241,53,0.12); color: var(--lime); border: 1px solid rgba(200,241,53,0.25); }
// .gp-song-pill.queue { background: var(--surface2); color: var(--muted2); border: 1px solid var(--rim); }

// @media (max-width: 860px) { .gp-main { grid-template-columns: 1fr; } }
// @media (max-width: 480px) {
//   .gp-hero { padding: 48px 20px 36px; }
//   .gp-main { padding: 24px 16px 48px; }
// }
// `;

// export default function GuestPage() {
//   const { token } = useParams();
//   const [event, setEvent] = useState(null);
//   const [queue, setQueue] = useState([]);
//   const [form, setForm] = useState({ guest_name: '', song_title: '', artist: '' });
//   const [submitting, setSubmitting] = useState(false);
//   const [sent, setSent] = useState(false);
//   const [errors, setErrors] = useState({});

//   const queueCountLabel = useMemo(() => `${queue.length} song${queue.length === 1 ? '' : 's'}`, [queue]);

//   const load = async () => {
//     if (!token) return;
//     try {
//       const res = await api.get(`/events/${token}/`);
//       setEvent(res.data);
//       setQueue(res.data.queue || []);
//     } catch {
//       setEvent(null); setQueue([]);
//     }
//   };

//   useEffect(() => {
//     load();
//     const t = setInterval(load, 2500);
//     return () => clearInterval(t);
//   }, [token]);

//   const validate = () => {
//     const next = {};
//     if (!form.song_title.trim()) next.song_title = true;
//     if (!form.artist.trim()) next.artist = true;
//     setErrors(next);
//     return Object.keys(next).length === 0;
//   };

//   const submit = async (e) => {
//     e.preventDefault();
//     if (submitting || !validate()) return;
//     setSubmitting(true);
//     try {
//       await api.post('/song-request/', {
//         event_token: token,
//         guest_name: form.guest_name.trim() || null,
//         song_title: form.song_title.trim(),
//         artist: form.artist.trim(),
//       });
//       setForm({ guest_name: '', song_title: '', artist: '' });
//       setSent(true);
//       setTimeout(() => setSent(false), 3500);
//       await load();
//     } catch { console.error('Request failed'); }
//     setSubmitting(false);
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <div className="gp-root">
//         <header className="gp-hero">
//           <div className="gp-event-type">
//             <span className="gp-live-dot" />
//             {event?.event_type || 'Live Event'}
//           </div>
//           <h1>{event?.name || 'Live Song Requests'}</h1>
//           <p>Drop your track request and watch it join the live queue. The DJ reviews everything in real time.</p>
//         </header>

//         <main className="gp-main">
//           <div className="gp-panel">
//             <div className="gp-panel-head">
//               <div className="gp-panel-head-left">
//                 <div className="gp-panel-icon lime">🎵</div>
//                 <h2>Request a Song</h2>
//               </div>
//               <span className="gp-panel-badge">Step 1</span>
//             </div>
//             <div className="gp-panel-body">
//               <form className="gp-form" onSubmit={submit} noValidate>
//                 <div className="gp-field">
//                   <label className="gp-label">Your Name <span style={{color:'var(--muted)',fontSize:'11px',textTransform:'none',letterSpacing:0}}>(optional)</span></label>
//                   <input className="gp-input" placeholder="e.g. Alex" value={form.guest_name} onChange={(e) => setForm({ ...form, guest_name: e.target.value })} />
//                 </div>
//                 <div className="gp-field">
//                   <label className="gp-label">Song Title *</label>
//                   <input className={`gp-input${errors.song_title ? ' err' : ''}`} placeholder="e.g. Blinding Lights" value={form.song_title} onChange={(e) => { setForm({ ...form, song_title: e.target.value }); setErrors({ ...errors, song_title: false }); }} required />
//                   {errors.song_title && <span className="gp-err-hint">Song title is required</span>}
//                 </div>
//                 <div className="gp-field">
//                   <label className="gp-label">Artist *</label>
//                   <input className={`gp-input${errors.artist ? ' err' : ''}`} placeholder="e.g. The Weeknd" value={form.artist} onChange={(e) => { setForm({ ...form, artist: e.target.value }); setErrors({ ...errors, artist: false }); }} required />
//                   {errors.artist && <span className="gp-err-hint">Artist is required</span>}
//                 </div>
//                 <button className={`gp-submit${sent ? ' sent' : ''}`} type="submit" disabled={submitting || sent}>
//                   {submitting ? 'Sending…' : sent ? '✓ Request Sent!' : 'Send Request →'}
//                 </button>
//               </form>
//               {sent && (
//                 <div className="gp-success">
//                   <span>🎉</span> Your request is in! The DJ will review it shortly.
//                 </div>
//               )}
//             </div>
//           </div>

//           <div className="gp-panel">
//             <div className="gp-panel-head">
//               <div className="gp-panel-head-left">
//                 <div className="gp-panel-icon blue">🎧</div>
//                 <h2>Live Queue</h2>
//               </div>
//               <span className="gp-panel-badge">{queueCountLabel}</span>
//             </div>
//             <div className="gp-panel-body">
//               <div className="gp-queue">
//                 {queue.length === 0 ? (
//                   <div className="gp-empty">
//                     <span className="gp-empty-icon">🎶</span>
//                     Queue is empty — be the first to request!
//                   </div>
//                 ) : queue.map((song, idx) => (
//                   <div className={`gp-song${song.status === 'NOW_PLAYING' ? ' now-playing' : ''}`} key={song.id}>
//                     <div className={`gp-song-num${song.status === 'NOW_PLAYING' ? ' now-playing-num' : ''}`}>
//                       {song.status === 'NOW_PLAYING' ? '▶' : idx + 1}
//                     </div>
//                     <div className="gp-song-info">
//                       <div className="gp-song-title">{song.song_title}</div>
//                       <div className="gp-song-meta">{song.artist} · {song.guest_name || 'Anonymous'}</div>
//                     </div>
//                     <span className={`gp-song-pill${song.status === 'NOW_PLAYING' ? ' now' : ' queue'}`}>
//                       {song.status === 'NOW_PLAYING' ? 'Playing' : 'Queued'}
//                     </span>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         </main>
//       </div>
//     </>
//   );
// }



// OLD CODE //


// import { useEffect, useMemo, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import api from '../services/api';

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

// :root {
//   --g-bg: #f8f9fc;
//   --g-panel: #ffffff;
//   --g-border: #e0e4e8;
//   --g-text: #2a3b4c;
//   --g-muted: #6b7a8b;
//   --g-accent: #007bff;
//   --g-accent-2: #0069d9;
//   --g-good: #28a745;
//   --g-font: 'Inter', sans-serif;
//   --g-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
//   --g-transition: all 0.2s ease;
// }

// .g-root {
//   min-height: 100vh;
//   color: var(--g-text);
//   font-family: var(--g-font);
//   background: var(--g-bg);
//   padding: 32px 20px;
// }

// .g-shell {
//   max-width: 1000px;
//   margin: 0 auto;
// }

// .g-header {
//   margin-bottom: 32px;
//   text-align: center;
// }

// .g-header h1 {
//   margin: 0;
//   font-size: clamp(2rem, 5vw, 2.8rem);
//   font-weight: 700;
//   line-height: 1.1;
// }

// .g-header p {
//   margin: 8px 0 0;
//   color: var(--g-muted);
//   font-size: 1.05rem;
//   max-width: 600px;
//   margin-left: auto;
//   margin-right: auto;
// }

// .g-grid {
//   display: grid;
//   grid-template-columns: 1fr 1fr;
//   gap: 24px;
// }

// .g-panel {
//   border: 1px solid var(--g-border);
//   background: var(--g-panel);
//   border-radius: 16px;
//   overflow: hidden;
//   box-shadow: var(--g-shadow);
//   transition: var(--g-transition);
// }

// .g-panel:hover {
//   box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
// }

// .g-head {
//   padding: 20px;
//   border-bottom: 1px solid var(--g-border);
//   display: flex;
//   justify-content: space-between;
//   align-items: center;
//   background: #f8f9fc;
// }

// .g-head h2 {
//   margin: 0;
//   font-size: 20px;
//   font-weight: 600;
// }

// .g-head small {
//   color: var(--g-muted);
//   font-size: 14px;
//   font-weight: 500;
// }

// .g-body {
//   padding: 20px;
// }

// .g-form {
//   display: grid;
//   gap: 16px;
// }

// .g-field label {
//   display: block;
//   font-size: 13px;
//   color: var(--g-muted);
//   font-weight: 500;
//   margin-bottom: 6px;
// }

// .g-field input {
//   width: 100%;
//   height: 44px;
//   border-radius: 8px;
//   border: 1px solid var(--g-border);
//   background: #ffffff;
//   color: var(--g-text);
//   font: inherit;
//   padding: 0 14px;
//   transition: var(--g-transition);
// }

// .g-field input:focus {
//   border-color: var(--g-accent);
//   outline: none;
//   box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.15);
// }

// .g-field input.error {
//   border-color: var(--g-bad);
//   box-shadow: 0 0 0 3px rgba(220, 53, 69, 0.15);
// }

// .g-submit {
//   margin-top: 8px;
//   height: 48px;
//   border: none;
//   border-radius: 8px;
//   background: var(--g-accent);
//   color: #ffffff;
//   font-size: 15px;
//   font-weight: 600;
//   cursor: pointer;
//   transition: var(--g-transition);
// }

// .g-submit:hover {
//   background: var(--g-accent-2);
// }

// .g-submit:disabled {
//   opacity: 0.65;
//   cursor: not-allowed;
// }

// .g-success {
//   margin-top: 12px;
//   border: 1px solid rgba(40, 167, 69, 0.4);
//   background: rgba(40, 167, 69, 0.08);
//   border-radius: 8px;
//   padding: 12px 16px;
//   color: var(--g-good);
//   font-size: 14px;
//   font-weight: 500;
// }

// .g-list {
//   max-height: 68vh;
//   overflow-y: auto;
//   display: grid;
//   gap: 12px;
//   padding-right: 4px;
// }

// .g-list::-webkit-scrollbar {
//   width: 6px;
// }

// .g-list::-webkit-scrollbar-thumb {
//   background: var(--g-border);
//   border-radius: 3px;
// }

// .g-item {
//   border: 1px solid var(--g-border);
//   border-radius: 12px;
//   padding: 16px;
//   background: #ffffff;
//   transition: var(--g-transition);
// }

// .g-item:hover {
//   box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
// }

// .g-item h3 {
//   margin: 0 0 6px;
//   font-size: 16px;
//   font-weight: 600;
// }

// .g-item p {
//   margin: 0;
//   color: var(--g-muted);
//   font-size: 14px;
// }

// .g-pill {
//   margin-top: 10px;
//   display: inline-flex;
//   align-items: center;
//   padding: 4px 12px;
//   border-radius: 999px;
//   font-size: 12px;
//   font-weight: 500;
//   background: #e9ecef;
//   color: #495057;
// }

// .g-pill.now-playing {
//   background: #fff3cd;
//   color: #856404;
// }

// .g-empty {
//   color: var(--g-muted);
//   padding: 20px;
//   text-align: center;
//   font-style: italic;
// }

// @media (max-width: 920px) {
//   .g-grid {
//     grid-template-columns: 1fr;
//   }
// }

// @media (max-width: 640px) {
//   .g-root {
//     padding: 20px 16px;
//   }
//   .g-header h1 {
//     font-size: 2.2rem;
//   }
// }
// `;

// export default function GuestPage() {
//   const { token } = useParams();

//   const [event, setEvent] = useState(null);
//   const [queue, setQueue] = useState([]);
//   const [form, setForm] = useState({ guest_name: '', song_title: '', artist: '' });
//   const [submitting, setSubmitting] = useState(false);
//   const [sent, setSent] = useState(false);
//   const [errors, setErrors] = useState({});

//   const eventToken = token;

//   const queueCountLabel = useMemo(() => `${queue.length} song${queue.length === 1 ? '' : 's'}`, [queue]);

//   const load = async () => {
//     if (!eventToken) return;
//     try {
//       const res = await api.get(`/events/${eventToken}/`);
//       setEvent(res.data);
//       setQueue(res.data.queue || []);
//     } catch {
//       setEvent(null);
//       setQueue([]);
//     }
//   };

//   useEffect(() => {
//     load();
//     const t = setInterval(load, 2500);
//     return () => clearInterval(t);
//   }, [eventToken]);

//   const validate = () => {
//     const next = {};
//     if (!form.song_title.trim()) next.song_title = true;
//     if (!form.artist.trim()) next.artist = true;
//     setErrors(next);
//     return Object.keys(next).length === 0;
//   };

//   const submit = async (e) => {
//     e.preventDefault();
//     if (submitting || !validate()) return;
//     setSubmitting(true);

//     try {
//       await api.post('/song-request/', {
//         event_token: eventToken,
//         guest_name: form.guest_name.trim() || null,
//         song_title: form.song_title.trim(),
//         artist: form.artist.trim(),
//       });
//       setForm({ guest_name: '', song_title: '', artist: '' });
//       setSent(true);
//       setTimeout(() => setSent(false), 3000);
//       await load();
//     } catch {
//       console.error('Request failed');
//     }

//     setSubmitting(false);
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <main className="g-root">
//         <section className="g-shell">
//           <header className="g-header">
//             <h1>{event?.name || 'Live Song Requests'}</h1>
//             <p>{event?.event_type || 'Submit your favorite track and see it join the live queue'}</p>
//           </header>

//           <section className="g-grid">
//             <article className="g-panel">
//               <div className="g-head">
//                 <h2>Request a Song</h2>
//                 <small>Step 1</small>
//               </div>
//               <div className="g-body">
//                 <form className="g-form" onSubmit={submit} noValidate>
//                   <div className="g-field">
//                     <label>Your Name (optional)</label>
//                     <input
//                       value={form.guest_name}
//                       onChange={(e) => setForm({ ...form, guest_name: e.target.value })}
//                       placeholder="e.g. Alex"
//                     />
//                   </div>

//                   <div className="g-field">
//                     <label>Song Title *</label>
//                     <input
//                       className={errors.song_title ? 'error' : ''}
//                       value={form.song_title}
//                       onChange={(e) => setForm({ ...form, song_title: e.target.value })}
//                       placeholder="e.g. Blinding Lights"
//                       required
//                     />
//                   </div>

//                   <div className="g-field">
//                     <label>Artist *</label>
//                     <input
//                       className={errors.artist ? 'error' : ''}
//                       value={form.artist}
//                       onChange={(e) => setForm({ ...form, artist: e.target.value })}
//                       placeholder="e.g. The Weeknd"
//                       required
//                     />
//                   </div>

//                   <button className="g-submit" type="submit" disabled={submitting || sent}>
//                     {submitting ? 'Sending...' : sent ? 'Request Sent ✓' : 'Send Request'}
//                   </button>
//                 </form>

//                 {sent && (
//                   <div className="g-success">
//                     Your song request has been sent! The DJ will review it soon.
//                   </div>
//                 )}
//               </div>
//             </article>

//             <article className="g-panel">
//               <div className="g-head">
//                 <h2>Live Queue</h2>
//                 <small>{queueCountLabel}</small>
//               </div>
//               <div className="g-body">
//                 <div className="g-list">
//                   {queue.length === 0 && (
//                     <div className="g-empty">The queue is empty right now — be the first to request!</div>
//                   )}

//                   {queue.map((song, idx) => (
//                     <div className="g-item" key={song.id}>
//                       <h3>{song.song_title} · {song.artist}</h3>
//                       <p>{song.guest_name || 'Anonymous guest'}</p>
//                       <span className={`g-pill ${song.status === 'NOW_PLAYING' ? 'now-playing' : ''}`}>
//                         {song.status === 'NOW_PLAYING' ? 'Now Playing' : `Position ${idx + 1}`}
//                       </span>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </article>
//           </section>
//         </section>
//       </main>
//     </>
//   );
// }
