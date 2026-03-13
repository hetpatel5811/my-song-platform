import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@400;500;600;700&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg:     #020205;
  --bg1:    #07070f;
  --bg2:    #0c0c1a;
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

@keyframes fadeUp   { from{opacity:0;transform:translateY(32px)} to{opacity:1;transform:translateY(0)} }
@keyframes fadeIn   { from{opacity:0} to{opacity:1} }
@keyframes fadeLeft { from{opacity:0;transform:translateX(-24px)} to{opacity:1;transform:translateX(0)} }

/* Glitch on headline */
@keyframes glitch-main {
  0%,90%,100% { transform:translate(0); text-shadow:none; }
  91% { transform:translate(-4px,2px); text-shadow:3px 0 var(--cyan); }
  92% { transform:translate(4px,-2px); text-shadow:-3px 0 var(--pink); }
  93% { transform:translate(-2px,1px); text-shadow:2px 0 var(--purple); }
  94% { transform:translate(0); text-shadow:none; }
}
@keyframes glitch-before {
  0%,90%,100% { opacity:0; }
  91%,93% { opacity:.6; transform:translate(-6px,0); clip-path:inset(30% 0 40% 0); }
  92%,94% { opacity:.6; transform:translate(6px,0);  clip-path:inset(60% 0 10% 0); }
}
@keyframes glitch-after {
  0%,90%,100% { opacity:0; }
  91%,93% { opacity:.5; transform:translate(6px,0);  clip-path:inset(10% 0 70% 0); }
  92%,94% { opacity:.5; transform:translate(-6px,0); clip-path:inset(50% 0 20% 0); }
}

/* Typewriter cursor blink */
@keyframes cursor-blink { 0%,49%{opacity:1} 50%,100%{opacity:0} }

/* Neon border flow */
@keyframes border-flow {
  0%   { background-position:0% 50%; }
  100% { background-position:400% 50%; }
}

/* Ambient orb drift */
@keyframes orb-1 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(80px,-60px) scale(1.2)} 66%{transform:translate(-40px,70px) scale(.85)} }
@keyframes orb-2 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(-70px,50px) scale(1.15)} 66%{transform:translate(60px,-40px) scale(.9)} }
@keyframes orb-3 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(40px,-80px) scale(1.1)} }

/* Spinning rings */
@keyframes spin-cw  { to{transform:rotate(360deg)} }
@keyframes spin-ccw { to{transform:rotate(-360deg)} }

/* Particle float */
@keyframes particle-rise {
  0%   { transform:translateY(0) translateX(0) scale(1); opacity:.8; }
  50%  { transform:translateY(-45vh) translateX(var(--sway)) scale(.7); opacity:.5; }
  100% { transform:translateY(-90vh) translateX(0) scale(.2); opacity:0; }
}

/* Laser sweep */
@keyframes laser-h1 { 0%{transform:translateX(-100%) rotate(-1deg);opacity:0} 10%{opacity:1} 90%{opacity:1} 100%{transform:translateX(100vw) rotate(-1deg);opacity:0} }
@keyframes laser-h2 { 0%{transform:translateX(100vw) rotate(1deg);opacity:0} 10%{opacity:.7} 90%{opacity:.7} 100%{transform:translateX(-100%) rotate(1deg);opacity:0} }
@keyframes laser-v1 { 0%{transform:translateY(-100%);opacity:0} 10%{opacity:.5} 90%{opacity:.5} 100%{transform:translateY(100vh);opacity:0} }

/* Scanline scroll */
@keyframes scanline { 0%{top:-8%} 100%{top:108%} }

/* Card shimmer */
@keyframes card-shimmer {
  0%   { transform:translateX(-100%) skewX(-15deg); }
  100% { transform:translateX(300%) skewX(-15deg); }
}

/* Pulse glow on button */
@keyframes btn-pulse {
  0%,100% { box-shadow:0 0 10px var(--cyan),0 0 24px rgba(0,245,255,.35),0 0 48px rgba(0,245,255,.15); }
  50%     { box-shadow:0 0 20px var(--cyan),0 0 48px rgba(0,245,255,.6), 0 0 80px rgba(0,245,255,.25); }
}

/* Blink */
@keyframes blink     { 0%,100%{opacity:1} 50%{opacity:.15} }
@keyframes blink-soft{ 0%,100%{opacity:.8} 50%{opacity:.3} }

/* Beat scale */
@keyframes beat { 0%,100%{transform:scale(1)} 50%{transform:scale(1.06)} }

/* Status bar dance */
@keyframes sb1 { 0%,100%{height:4px}  50%{height:16px} }
@keyframes sb2 { 0%,100%{height:16px} 50%{height:5px}  }
@keyframes sb3 { 0%,100%{height:10px} 50%{height:18px} }
@keyframes sb4 { 0%,100%{height:7px}  50%{height:20px} }
@keyframes sb5 { 0%,100%{height:18px} 50%{height:4px}  }
@keyframes sb6 { 0%,100%{height:12px} 50%{height:16px} }

/* Ripple on focus */
@keyframes input-ripple { 0%{transform:scale(0);opacity:.4} 100%{transform:scale(1);opacity:0} }

/* Floating music notes */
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

/* Warp speed stars */
@keyframes star-warp { 0%{transform:scale(0) translate(-50%,-50%);opacity:0} 30%{opacity:1} 100%{transform:scale(1) translate(-50%,-50%);opacity:0} }

/* ════════════════════════════════════
   ROOT
════════════════════════════════════ */
.lr {
  min-height:100vh; background:var(--bg);
  font-family:var(--ff-body); color:var(--white);
  display:grid; grid-template-columns:1.15fr 1fr;
  position:relative; overflow:hidden;
}

/* ── SCANLINE OVERLAY ── */
.lr-scanline {
  position:fixed; inset:0; pointer-events:none; z-index:200; overflow:hidden;
}
.lr-scanline::before {
  content:'';
  position:absolute; left:0; right:0; height:8%;
  background:linear-gradient(180deg,transparent,rgba(0,245,255,.025),transparent);
  animation:scanline 7s linear infinite;
}
.lr-scanline::after {
  content:'';
  position:fixed; inset:0;
  background:repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,245,255,.008) 3px,rgba(0,245,255,.008) 4px);
  pointer-events:none;
}

/* ── AMBIENT ORBS ── */
.lr-orbs { position:fixed; inset:0; pointer-events:none; z-index:0; }
.lr-orb  { position:absolute; border-radius:50%; mix-blend-mode:screen; }
.lr-orb-1 { width:600px;height:600px;top:-20%;left:-15%;background:radial-gradient(circle,rgba(182,36,255,.22) 0%,transparent 62%);animation:orb-1 20s ease-in-out infinite; }
.lr-orb-2 { width:500px;height:500px;bottom:-15%;right:-10%;background:radial-gradient(circle,rgba(0,245,255,.18) 0%,transparent 62%);animation:orb-2 24s ease-in-out infinite; }
.lr-orb-3 { width:350px;height:350px;top:35%;left:35%;background:radial-gradient(circle,rgba(255,45,120,.14) 0%,transparent 62%);animation:orb-3 16s ease-in-out infinite; }
.lr-orb-4 { width:250px;height:250px;top:60%;left:10%;background:radial-gradient(circle,rgba(170,255,0,.1) 0%,transparent 62%);animation:orb-1 18s 5s ease-in-out infinite; }

/* ── LASER BEAMS ── */
.lr-lasers { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
.lr-laser  { position:absolute; }
.lr-laser-h1 { top:28%; left:0; width:100%; height:1.5px; background:linear-gradient(90deg,transparent,rgba(0,245,255,.5),transparent); filter:blur(.5px); animation:laser-h1 10s 1s ease-in-out infinite; }
.lr-laser-h2 { top:62%; left:0; width:100%; height:1px;   background:linear-gradient(90deg,transparent,rgba(182,36,255,.45),transparent); filter:blur(.5px); animation:laser-h2 14s 4s ease-in-out infinite; }
.lr-laser-h3 { top:45%; left:0; width:100%; height:1px;   background:linear-gradient(90deg,transparent,rgba(255,45,120,.35),transparent); filter:blur(.5px); animation:laser-h1 18s 7s ease-in-out infinite; }
.lr-laser-v1 { top:0; left:30%; width:1px; height:100%; background:linear-gradient(180deg,transparent,rgba(0,245,255,.3),transparent); filter:blur(.5px); animation:laser-v1 12s 2s ease-in-out infinite; }

/* ── PARTICLES ── */
.lr-particles { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
.lr-particle  { position:absolute; border-radius:50%; animation:particle-rise linear infinite; }

/* ── MUSIC NOTES ── */
.lr-notes { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
.lr-note  { position:absolute; bottom:-40px; font-size:20px; filter:drop-shadow(0 0 6px currentColor); animation:note-float linear infinite, note-sway ease-in-out infinite; }

/* ── WARP STARS ── */
.lr-stars { position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden; }
.lr-star  { position:absolute; top:50%; left:50%; border-radius:50%; animation:star-warp linear infinite; }

/* ════════════════════════════════════
   LEFT PANEL
════════════════════════════════════ */
.lp-left {
  position:relative; z-index:1;
  padding:52px 56px;
  display:flex; flex-direction:column;
  border-right:1px solid rgba(0,245,255,.08);
  background:linear-gradient(145deg,rgba(182,36,255,.07) 0%,rgba(0,245,255,.03) 60%,transparent 100%);
  overflow:hidden;
  animation:fadeIn .9s var(--ease) both;
}
.lp-left::before {
  content:''; position:absolute; inset:0;
  background:radial-gradient(ellipse 90% 60% at 10% 90%,rgba(0,245,255,.07) 0%,transparent 55%);
  pointer-events:none;
}

/* logo */
.lp-logo { display:flex; align-items:center; gap:16px; }
.lp-logo-mark {
  width:52px; height:52px; border-radius:14px; position:relative;
  background:linear-gradient(135deg,var(--purple),var(--cyan));
  display:grid; place-items:center;
  font-family:var(--ff-display); font-size:20px; font-weight:900; color:#000;
  box-shadow:0 0 30px rgba(182,36,255,.55);
  animation:beat 2.4s ease-in-out infinite;
}
.lp-logo-mark::after {
  content:''; position:absolute; inset:-3px; border-radius:17px;
  background:linear-gradient(135deg,var(--purple),var(--cyan));
  z-index:-1; filter:blur(10px); opacity:.55;
}
.lp-logo-text { font-family:var(--ff-display); font-size:20px; font-weight:700; letter-spacing:.1em; }
.lp-logo-sub  { font-size:10px; color:var(--cyan); letter-spacing:.22em; text-transform:uppercase; margin-top:3px; opacity:.8; }

/* headline */
.lp-hero { flex:1; display:flex; flex-direction:column; justify-content:center; padding:52px 0 40px; }

.lp-eyebrow {
  display:inline-flex; align-items:center; gap:10px; margin-bottom:28px;
  font-family:var(--ff-display); font-size:10px; letter-spacing:.28em; color:var(--cyan); text-transform:uppercase;
}
.lp-eyebrow-dot {
  width:7px; height:7px; border-radius:50%;
  background:var(--cyan); box-shadow:0 0 10px var(--cyan),0 0 20px rgba(0,245,255,.4);
  animation:blink 1.2s ease-in-out infinite;
}

.lp-h1 {
  font-family:var(--ff-display); font-size:clamp(2.6rem,4.2vw,4rem);
  font-weight:900; line-height:.92; letter-spacing:-.01em; margin-bottom:24px;
  position:relative; width:fit-content;
  animation:glitch-main 9s ease-in-out infinite;
}
.lp-h1::before, .lp-h1::after {
  content:attr(data-text);
  position:absolute; inset:0;
  font-family:var(--ff-display); font-size:inherit; font-weight:inherit; line-height:inherit;
  background:linear-gradient(90deg,var(--cyan),var(--purple),var(--pink),var(--lime),var(--cyan));
  background-size:400%;
  -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
  animation:border-flow 4s linear infinite;
}
.lp-h1::before { animation:glitch-before 9s ease-in-out infinite, border-flow 4s linear infinite; }
.lp-h1::after  { animation:glitch-after  9s ease-in-out infinite, border-flow 4s 2s linear infinite; }

.lp-h1-word {
  display:block;
  background:linear-gradient(90deg,var(--cyan),var(--purple),var(--pink),var(--lime),var(--cyan));
  background-size:400%;
  -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
  animation:border-flow 4s linear infinite;
}
.lp-h1-word:nth-child(2){ animation-delay:.5s; }
.lp-h1-word:nth-child(3){ animation-delay:1s; }
.lp-h1-word:nth-child(4){ animation-delay:1.5s; }

.lp-cursor {
  display:inline-block; width:3px; height:.9em; background:var(--cyan);
  margin-left:6px; vertical-align:middle;
  box-shadow:0 0 8px var(--cyan);
  animation:cursor-blink .8s step-end infinite;
}

.lp-desc { font-size:15px; color:var(--dim2); line-height:1.75; max-width:40ch; margin-bottom:40px; }

/* feature pills */
.lp-feats { display:grid; gap:10px; }
.lp-feat {
  display:flex; align-items:center; gap:14px; padding:13px 18px; border-radius:14px;
  background:rgba(0,245,255,.025); border:1px solid rgba(0,245,255,.07);
  font-size:14px; color:var(--dim2);
  transition:all .25s var(--ease); cursor:default;
  animation:fadeLeft .6s var(--ease) both;
}
.lp-feat:nth-child(1){ animation-delay:.3s; }
.lp-feat:nth-child(2){ animation-delay:.45s; }
.lp-feat:nth-child(3){ animation-delay:.6s; }
.lp-feat:hover { background:rgba(0,245,255,.06); border-color:rgba(0,245,255,.22); color:var(--white); transform:translateX(6px); }
.lp-feat-icon {
  width:34px; height:34px; border-radius:10px; flex-shrink:0;
  display:grid; place-items:center; font-size:16px;
  background:rgba(0,245,255,.08); border:1px solid rgba(0,245,255,.12);
  transition:all .2s;
}
.lp-feat:hover .lp-feat-icon { background:rgba(0,245,255,.15); box-shadow:0 0 12px rgba(0,245,255,.2); }

/* footer */
.lp-footer { display:flex; align-items:center; gap:12px; font-size:12px; color:var(--dim); }
.lp-footer-line { flex:1; height:1px; background:linear-gradient(90deg,rgba(0,245,255,.18),transparent); }

/* wave canvas */
.lp-wave { position:absolute; bottom:0; left:0; right:0; height:130px; opacity:.6; }

/* ════════════════════════════════════
   RIGHT PANEL
════════════════════════════════════ */
.lp-right {
  position:relative; z-index:1;
  display:flex; align-items:center; justify-content:center;
  padding:52px 56px;
  animation:fadeUp .9s .18s var(--ease) both;
}

/* ── CARD ── */
.lp-card {
  width:100%; max-width:430px; background:var(--bg1); border-radius:26px;
  border:1px solid rgba(182,36,255,.18);
  padding:42px 40px;
  position:relative; overflow:hidden;
  box-shadow:0 32px 80px rgba(0,0,0,.6), 0 0 0 1px rgba(0,245,255,.04);
}
/* animated border top */
.lp-card::before {
  content:''; position:absolute; top:0; left:0; right:0; height:2px;
  background:linear-gradient(90deg,var(--purple),var(--cyan),var(--pink),var(--lime),var(--purple));
  background-size:400%; animation:border-flow 3s linear infinite;
}
/* inner glow */
.lp-card::after {
  content:''; position:absolute; inset:0; border-radius:26px;
  background:radial-gradient(ellipse 70% 50% at 50% 0%,rgba(182,36,255,.09) 0%,transparent 65%);
  pointer-events:none;
}
/* shimmer sweep on card */
.lp-card-shimmer {
  position:absolute; inset:0; pointer-events:none; overflow:hidden; border-radius:26px; z-index:0;
}
.lp-card-shimmer::after {
  content:''; position:absolute; top:0; bottom:0; width:40%;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.035),transparent);
  animation:card-shimmer 5s ease-in-out infinite;
}

/* ── SPINNING RINGS (right corner) ── */
.lp-rings {
  position:absolute; right:-50px; bottom:-50px;
  width:210px; height:210px; pointer-events:none;
}
.lp-ring { position:absolute; border-radius:50%; }
.lp-ring-1 { inset:0;    border:1.5px solid rgba(182,36,255,.18); animation:spin-cw  14s linear infinite; }
.lp-ring-2 { inset:22px; border:1px   dashed rgba(0,245,255,.14); animation:spin-ccw 20s linear infinite; }
.lp-ring-3 { inset:44px; border:1px   solid rgba(255,45,120,.12); animation:spin-cw  9s  linear infinite; }
.lp-ring-4 { inset:64px; border:1px   dashed rgba(170,255,0,.1);  animation:spin-ccw 7s  linear infinite; }
.lp-ring-dot { position:absolute; width:7px; height:7px; border-radius:50%; top:50%; left:-1px; transform:translateY(-50%); }
.lp-ring-dot-1 { background:var(--purple); box-shadow:0 0 10px var(--purple),0 0 20px rgba(182,36,255,.4); }
.lp-ring-dot-2 { background:var(--cyan);   box-shadow:0 0 10px var(--cyan),  0 0 20px rgba(0,245,255,.4); }
.lp-ring-dot-3 { background:var(--pink);   box-shadow:0 0 10px var(--pink),  0 0 20px rgba(255,45,120,.4); }
.lp-ring-dot-4 { background:var(--lime);   box-shadow:0 0 8px var(--lime); }

/* top-left mini rings */
.lp-rings-tl {
  position:absolute; left:-30px; top:-30px;
  width:120px; height:120px; pointer-events:none;
}
.lp-ring-tl { position:absolute; border-radius:50%; }
.lp-ring-tl-1 { inset:0;   border:1px solid rgba(0,245,255,.12); animation:spin-ccw 18s linear infinite; }
.lp-ring-tl-2 { inset:16px;border:1px dashed rgba(182,36,255,.1); animation:spin-cw 12s linear infinite; }

/* ── CARD HEAD ── */
.lp-card-head { margin-bottom:24px; position:relative; z-index:1; }
.lp-card-head h2 { font-family:var(--ff-display); font-size:1.7rem; font-weight:700; letter-spacing:.04em; margin-bottom:6px; }
.lp-card-head p  { color:var(--dim2); font-size:14px; letter-spacing:.02em; }

/* ── LIVE STATUS ── */
.lp-status {
  display:flex; align-items:center; gap:10px; padding:11px 16px; border-radius:12px; margin-bottom:26px;
  background:rgba(0,245,255,.04); border:1px solid rgba(0,245,255,.14);
  font-size:13px; color:var(--cyan); font-weight:600; letter-spacing:.04em;
  position:relative; z-index:1; overflow:hidden;
}
.lp-status::after {
  content:''; position:absolute; inset:0;
  background:linear-gradient(90deg,transparent,rgba(0,245,255,.04),transparent);
  background-size:200%; animation:border-flow 4s linear infinite;
}
.lp-status-dot {
  width:8px; height:8px; border-radius:50; flex-shrink:0;
  background:var(--cyan); box-shadow:0 0 12px var(--cyan),0 0 24px rgba(0,245,255,.4);
  animation:blink 1s ease-in-out infinite;
}
.lp-status-bars { margin-left:auto; display:flex; align-items:flex-end; gap:2.5px; height:18px; flex-shrink:0; }
.lp-status-bar  { width:3px; border-radius:1.5px; background:var(--cyan); opacity:.75; }
.lp-status-bar:nth-child(1){height:4px; animation:sb1 .55s ease-in-out infinite}
.lp-status-bar:nth-child(2){height:16px;animation:sb2 .7s .1s ease-in-out infinite}
.lp-status-bar:nth-child(3){height:10px;animation:sb3 .5s .2s ease-in-out infinite}
.lp-status-bar:nth-child(4){height:7px; animation:sb4 .8s .05s ease-in-out infinite}
.lp-status-bar:nth-child(5){height:18px;animation:sb5 .6s .15s ease-in-out infinite}
.lp-status-bar:nth-child(6){height:12px;animation:sb6 .65s .25s ease-in-out infinite}

/* ── FIELDS ── */
.lp-fields { display:grid; gap:20px; margin-bottom:22px; position:relative; z-index:1; }
.lp-field  { display:grid; gap:8px; }
.lp-label  {
  font-family:var(--ff-display); font-size:9px; letter-spacing:.28em;
  text-transform:uppercase; color:var(--dim2);
  display:flex; align-items:center; gap:8px;
}
.lp-label::after { content:''; flex:1; height:1px; background:linear-gradient(90deg,rgba(0,245,255,.15),transparent); }

.lp-iw { position:relative; }
.lp-iw-icon {
  position:absolute; left:16px; top:50%; transform:translateY(-50%);
  color:var(--dim2); font-size:15px; transition:color .2s, filter .2s;
  pointer-events:none;
}
.lp-iw:focus-within .lp-iw-icon {
  color:var(--cyan); filter:drop-shadow(0 0 6px var(--cyan));
}
.lp-input {
  width:100%; height:54px; border-radius:14px;
  background:var(--bg2); border:1px solid rgba(255,255,255,.07);
  padding:0 16px 0 46px;
  font-family:var(--ff-body); font-size:15px; font-weight:500; color:var(--white);
  transition:border-color .25s, box-shadow .25s, background .2s;
  letter-spacing:.02em;
}
.lp-input::placeholder { color:var(--dim); }
.lp-input:focus {
  outline:none; background:rgba(0,245,255,.025);
  border-color:var(--cyan);
  box-shadow:0 0 0 3px rgba(0,245,255,.1), 0 0 24px rgba(0,245,255,.1);
}

/* ripple on focus */
.lp-input-ripple {
  position:absolute; inset:0; border-radius:14px; pointer-events:none;
  border:1px solid var(--cyan); opacity:0;
}
.lp-iw:focus-within .lp-input-ripple { animation:input-ripple .5s var(--ease) forwards; }

/* ── ERROR ── */
.lp-err {
  padding:12px 16px; border-radius:12px; margin-bottom:18px;
  background:rgba(255,45,120,.07); border:1px solid rgba(255,45,120,.28);
  color:var(--pink); font-size:13px; font-weight:600; letter-spacing:.02em;
  display:flex; align-items:center; gap:10px;
  position:relative; z-index:1; animation:fadeUp .3s var(--ease);
}

/* ── SUBMIT BUTTON ── */
.lp-btn-wrap {
  position:relative; z-index:1;
  border-radius:15px; padding:1.5px;
  background:linear-gradient(90deg,var(--purple),var(--cyan),var(--pink),var(--lime),var(--purple));
  background-size:400%; animation:border-flow 3s linear infinite;
}
.lp-btn {
  display:flex; align-items:center; justify-content:center; gap:10px;
  width:100%; height:54px; border:none; border-radius:14px;
  background:linear-gradient(135deg,#100820,var(--bg2));
  color:var(--cyan); font-family:var(--ff-display); font-size:12px;
  font-weight:700; letter-spacing:.18em; text-transform:uppercase;
  cursor:pointer; position:relative; overflow:hidden;
  transition:background .2s var(--ease), transform .15s, color .2s;
  animation:btn-pulse 2.5s ease-in-out infinite;
}
.lp-btn::after {
  content:''; position:absolute; inset:0;
  background:linear-gradient(135deg,transparent 40%,rgba(0,245,255,.07));
  pointer-events:none;
}
.lp-btn:hover  { background:linear-gradient(135deg,#1a0a2e,#0a1020); transform:translateY(-2px); color:var(--white); box-shadow:0 0 32px rgba(0,245,255,.3); }
.lp-btn:active { transform:translateY(0); }
.lp-btn:disabled { opacity:.45; cursor:not-allowed; transform:none; animation:none; }
.lp-btn-arrow { font-size:18px; transition:transform .2s; }
.lp-btn:hover .lp-btn-arrow { transform:translateX(5px); }

/* loading dots */
.lp-btn-dots span {
  display:inline-block; width:5px; height:5px; border-radius:50%;
  background:var(--cyan); margin:0 2px;
  animation:blink-soft .6s ease-in-out infinite;
}
.lp-btn-dots span:nth-child(2){ animation-delay:.2s; }
.lp-btn-dots span:nth-child(3){ animation-delay:.4s; }

.lp-note { margin-top:18px; text-align:center; font-size:13px; color:var(--dim2); position:relative; z-index:1; letter-spacing:.02em; }
.lp-note span { color:var(--cyan); font-weight:700; }

/* ════════════════════════════════════
   RESPONSIVE
════════════════════════════════════ */
@media(max-width:960px){
  .lr{ grid-template-columns:1fr; }
  .lp-left{ padding:44px 36px; border-right:none; border-bottom:1px solid rgba(0,245,255,.08); }
  .lp-right{ padding:44px 36px; }
  .lp-h1{ font-size:2.8rem; }
}
@media(max-width:520px){
  .lp-left,.lp-right{ padding:32px 22px; }
  .lp-h1{ font-size:2.2rem; }
  .lp-card{ padding:32px 24px; }
}
`;

// ── Particles config ─────────────────────────────────────────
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

// ── Warp stars config ─────────────────────────────────────────
const STARS = Array.from({length: 40}, (_, i) => ({
  angle: (i / 40) * 360,
  size:  1.5 + Math.random() * 2.5,
  dur:   2 + Math.random() * 4,
  delay: Math.random() * 6,
  dist:  100 + Math.random() * 45,
}));

// ── Canvas Wave ───────────────────────────────────────────────
function WaveCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let t = 0, raf;
    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const { width: W, height: H } = canvas;
      ctx.clearRect(0, 0, W, H);

      const waves = [
        { y: .52, amp1: 20, f1: 3.5, amp2: 9,  f2: 6,  speed: 1,    color: 'rgba(0,245,255,.55)',   lw: 2   },
        { y: .65, amp1: 16, f1: 4.5, amp2: 7,  f2: 8,  speed: 1.25, color: 'rgba(182,36,255,.45)',  lw: 1.8 },
        { y: .44, amp1: 13, f1: 5,   amp2: 5,  f2: 10, speed: .8,   color: 'rgba(255,45,120,.35)',  lw: 1.5 },
        { y: .75, amp1: 10, f1: 6,   amp2: 4,  f2: 12, speed: 1.5,  color: 'rgba(170,255,0,.25)',   lw: 1.2 },
        { y: .35, amp1: 8,  f1: 7,   amp2: 3,  f2: 14, speed: .6,   color: 'rgba(0,245,255,.18)',   lw: 1   },
      ];

      waves.forEach(w => {
        ctx.beginPath();
        for (let x = 0; x <= W; x++) {
          const y = H * w.y
            + Math.sin((x / W) * Math.PI * w.f1 + t * w.speed) * w.amp1
            + Math.sin((x / W) * Math.PI * w.f2 + t * w.speed * 1.3) * w.amp2;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = w.color;
        ctx.lineWidth   = w.lw;
        ctx.stroke();
      });

      t += 0.01;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="lp-wave" />;
}

// ── Main Component ────────────────────────────────────────────
export default function DJLogin() {
  const [username,   setUsername]   = useState('');
  const [password,   setPassword]   = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState('');
  const { login, user, loading }    = useAuth();
  const navigate                    = useNavigate();

  useEffect(() => {
    if (loading || !user?.role) return;
    navigate(user.role === 'MANAGER' ? '/admin/dashboard' : '/dj/dashboard');
  }, [user, loading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const profile = await login(username, password);
      navigate(profile?.role === 'MANAGER' ? '/admin/dashboard' : '/dj/dashboard');
    } catch {
      setError('Invalid credentials — check username or password.');
    }
    setSubmitting(false);
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="lr">

        {/* ── SCANLINE OVERLAY ── */}
        <div className="lr-scanline" aria-hidden="true" />

        {/* ── AMBIENT ORBS ── */}
        <div className="lr-orbs" aria-hidden="true">
          <div className="lr-orb lr-orb-1" />
          <div className="lr-orb lr-orb-2" />
          <div className="lr-orb lr-orb-3" />
          <div className="lr-orb lr-orb-4" />
        </div>

        {/* ── LASER BEAMS ── */}
        <div className="lr-lasers" aria-hidden="true">
          <div className="lr-laser lr-laser-h1" />
          <div className="lr-laser lr-laser-h2" />
          <div className="lr-laser lr-laser-h3" />
          <div className="lr-laser lr-laser-v1" />
        </div>

        {/* ── PARTICLES ── */}
        <div className="lr-particles" aria-hidden="true">
          {PARTICLES.map((p, i) => (
            <div key={i} className="lr-particle" style={{
              left: `${p.l}%`, bottom: 0,
              width: p.s, height: p.s,
              background: p.color,
              boxShadow: `0 0 ${p.s * 3}px ${p.color}`,
              '--sway': p.sway,
              animationDuration: `${p.dur}s`,
              animationDelay: `${p.delay}s`,
            }} />
          ))}
        </div>

        {/* ── MUSIC NOTES ── */}
        <div className="lr-notes" aria-hidden="true">
          {NOTES.map((n, i) => (
            <span key={i} className="lr-note" style={{
              left: `${n.l}%`,
              fontSize: n.size,
              color: n.color,
              animationDuration: `${n.dur}s, ${n.sw}s`,
              animationDelay: `${n.delay}s, ${n.delay * .5}s`,
            }}>{n.note}</span>
          ))}
        </div>

        {/* ── WARP STARS ── */}
        <div className="lr-stars" aria-hidden="true">
          {STARS.map((s, i) => {
            const rad = (s.angle * Math.PI) / 180;
            return (
              <div key={i} className="lr-star" style={{
                width: s.size, height: s.size,
                background: i % 3 === 0 ? 'var(--cyan)' : i % 3 === 1 ? 'var(--purple)' : 'var(--pink)',
                boxShadow: `0 0 ${s.size * 2}px currentColor`,
                transform: `translate(calc(-50% + ${Math.cos(rad) * s.dist}px), calc(-50% + ${Math.sin(rad) * s.dist}px))`,
                animationDuration: `${s.dur}s`,
                animationDelay: `${s.delay}s`,
              }} />
            );
          })}
        </div>

        {/* ════════════════════════════════════
            LEFT PANEL
        ════════════════════════════════════ */}
        <aside className="lp-left">
          <div className="lp-logo">
            <div className="lp-logo-mark">NQ</div>
            <div>
              <div className="lp-logo-text">NightQueue</div>
              <div className="lp-logo-sub">Pro Platform</div>
            </div>
          </div>

          <div className="lp-hero">
            <div className="lp-eyebrow">
              <span className="lp-eyebrow-dot" />
              System Online — All Systems Go
            </div>

            <h1 className="lp-h1" data-text="DROP THE TRACK. OWN THE NIGHT.">
              <span className="lp-h1-word">DROP THE</span>
              <span className="lp-h1-word">TRACK.</span>
              <span className="lp-h1-word">OWN THE</span>
              <span className="lp-h1-word">NIGHT.<span className="lp-cursor"/></span>
            </h1>

            <p className="lp-desc">
              Real-time song request management for DJs and event managers.
              Keep the floor moving — all night long.
            </p>

            <div className="lp-feats">
              {[
                ['🎛️', 'Manager — build events, assign DJs, track stats'],
                ['🎧', 'DJ — live queue control, approve & play requests'],
                ['📱', 'Guests — scan QR, request instantly, watch live queue'],
              ].map(([icon, text]) => (
                <div className="lp-feat" key={text}>
                  <div className="lp-feat-icon">{icon}</div>
                  {text}
                </div>
              ))}
            </div>
          </div>

          <div className="lp-footer">
            <div className="lp-footer-line" />
            <span>© 2025 NightQueue</span>
          </div>

          <WaveCanvas />
        </aside>

        {/* ════════════════════════════════════
            RIGHT PANEL — LOGIN CARD
        ════════════════════════════════════ */}
        <main className="lp-right">
          <div className="lp-card">
            <div className="lp-card-shimmer" />

            {/* Corner rings */}
            <div className="lp-rings">
              <div className="lp-ring lp-ring-1"><div className="lp-ring-dot lp-ring-dot-1" /></div>
              <div className="lp-ring lp-ring-2"><div className="lp-ring-dot lp-ring-dot-2" /></div>
              <div className="lp-ring lp-ring-3"><div className="lp-ring-dot lp-ring-dot-3" /></div>
              <div className="lp-ring lp-ring-4"><div className="lp-ring-dot lp-ring-dot-4" /></div>
            </div>
            <div className="lp-rings-tl">
              <div className="lp-ring-tl lp-ring-tl-1" />
              <div className="lp-ring-tl lp-ring-tl-2" />
            </div>

            <div className="lp-card-head">
              <h2>ACCESS PORTAL</h2>
              <p>Enter your credentials to continue</p>
            </div>

            {/* Live status */}
            <div className="lp-status">
              <div className="lp-status-dot" />
              System Live — Requests Open
              <div className="lp-status-bars">
                {[1,2,3,4,5,6].map(i => <div key={i} className="lp-status-bar" />)}
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="lp-fields">
                <div className="lp-field">
                  <label className="lp-label">Username</label>
                  <div className="lp-iw">
                    <span className="lp-iw-icon">⌨</span>
                    <input
                      className="lp-input"
                      type="text"
                      placeholder="your_username"
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      required
                      autoComplete="username"
                    />
                    <div className="lp-input-ripple" />
                  </div>
                </div>
                <div className="lp-field">
                  <label className="lp-label">Password</label>
                  <div className="lp-iw">
                    <span className="lp-iw-icon">🔒</span>
                    <input
                      className="lp-input"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                    />
                    <div className="lp-input-ripple" />
                  </div>
                </div>
              </div>

              {error && (
                <div className="lp-err">
                  <span>⚠</span> {error}
                </div>
              )}

              <div className="lp-btn-wrap">
                <button className="lp-btn" type="submit" disabled={submitting}>
                  {submitting ? (
                    <span className="lp-btn-dots">
                      <span /><span /><span />
                    </span>
                  ) : (
                    <>ENTER THE BOOTH <span className="lp-btn-arrow">→</span></>
                  )}
                </button>
              </div>
            </form>

            <p className="lp-note">
              Role auto-detected — <span>Manager or DJ</span>
            </p>
          </div>
        </main>

      </div>
    </>
  );
}




// import { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import { MusicNotes, Lasers, Spotlights, Visualizer, VinylRecord, Ticker, PartyStyles } from './PartyAnimations';

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Cabinet+Grotesk:wght@400;500;700;800&display=swap');
// *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
// :root{
//   --bg:#080810;--bg1:#0e0e1a;--bg2:#13131f;
//   --gold:#f0a500;--gold2:#ffcb47;--gold3:#7a5200;
//   --white:#f0eff8;--dim:#6a6880;--dim2:#9997b0;--red:#ff5566;
//   --glass:rgba(255,255,255,.04);--glass-b:rgba(255,255,255,.08);
//   --ff-serif:'Playfair Display',serif;--ff-sans:'Cabinet Grotesk',sans-serif;
//   --ease:cubic-bezier(.16,1,.3,1);
// }
// @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
// @keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
// @keyframes borderFlow{0%{background-position:0% 50%}100%{background-position:200% 50%}}
// @keyframes orb{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(40px,-30px) scale(1.1)}66%{transform:translate(-20px,20px) scale(0.95)}}

// .lx{
//   min-height:100vh;background:var(--bg);font-family:var(--ff-sans);color:var(--white);
//   display:grid;grid-template-columns:1.1fr 1fr;position:relative;overflow:hidden;
// }
// .lx::before{
//   content:'';position:fixed;top:-20%;left:-10%;width:600px;height:600px;border-radius:50%;
//   background:radial-gradient(circle,rgba(240,165,0,.18) 0%,transparent 65%);
//   animation:orb 14s ease-in-out infinite;pointer-events:none;z-index:0;
// }
// .lx::after{
//   content:'';position:fixed;bottom:-20%;right:-10%;width:500px;height:500px;border-radius:50%;
//   background:radial-gradient(circle,rgba(240,165,0,.10) 0%,transparent 65%);
//   animation:orb 18s ease-in-out infinite reverse;pointer-events:none;z-index:0;
// }
// .lx-left{
//   position:relative;z-index:1;padding:56px 64px;
//   display:flex;flex-direction:column;justify-content:space-between;
//   border-right:1px solid var(--glass-b);
//   background:linear-gradient(135deg,rgba(240,165,0,.06) 0%,transparent 50%);
//   animation:fadeUp .8s var(--ease) both;
// }
// .lx-logo{display:flex;align-items:center;gap:14px;}
// .lx-logo-icon{
//   width:46px;height:46px;border-radius:12px;
//   background:linear-gradient(135deg,var(--gold),var(--gold3));
//   display:grid;place-items:center;
//   box-shadow:0 0 24px rgba(240,165,0,.4);font-size:20px;
// }
// .lx-logo-text{font-family:var(--ff-serif);font-size:22px;font-weight:700;letter-spacing:-.02em;}
// .lx-logo-sub{font-size:11px;color:var(--gold);letter-spacing:.15em;text-transform:uppercase;margin-top:1px;}
// .lx-mid{flex:1;display:flex;flex-direction:column;justify-content:center;padding:48px 0;}
// .lx-headline{
//   font-family:var(--ff-serif);font-size:clamp(3rem,5vw,4.4rem);
//   font-weight:900;line-height:.95;letter-spacing:-.03em;margin-bottom:24px;
// }
// .lx-headline em{
//   font-style:italic;
//   background:linear-gradient(90deg,var(--gold),var(--gold2),var(--gold));
//   background-size:200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;
//   background-clip:text;animation:shimmer 3s linear infinite;
// }
// .lx-desc{color:var(--dim2);font-size:16px;line-height:1.65;max-width:38ch;margin-bottom:32px;}
// .lx-viz-row{display:flex;align-items:center;gap:16px;margin-bottom:32px;}
// .lx-viz-label{font-size:11px;color:var(--gold);letter-spacing:.1em;text-transform:uppercase;font-weight:700;}
// .lx-pills{display:flex;flex-direction:column;gap:10px;}
// .lx-pill{
//   display:flex;align-items:center;gap:14px;padding:14px 18px;
//   background:var(--glass);border:1px solid var(--glass-b);border-radius:14px;
//   font-size:14px;color:var(--dim2);backdrop-filter:blur(8px);
//   transition:all .25s var(--ease);
// }
// .lx-pill:hover{border-color:rgba(240,165,0,.3);color:var(--white);background:rgba(240,165,0,.06);}
// .lx-pill-dot{
//   width:28px;height:28px;border-radius:8px;
//   background:rgba(240,165,0,.12);display:grid;place-items:center;font-size:13px;flex-shrink:0;
// }
// .lx-footer{font-size:12px;color:var(--dim);display:flex;align-items:center;gap:12px;}
// .lx-right{
//   position:relative;z-index:1;display:flex;align-items:center;justify-content:center;
//   padding:56px 64px;animation:fadeUp .8s .15s var(--ease) both;
// }
// .lx-card{
//   width:100%;max-width:420px;background:var(--bg1);border-radius:24px;
//   border:1px solid var(--glass-b);padding:40px;
//   box-shadow:0 40px 80px rgba(0,0,0,.6),0 0 0 1px rgba(240,165,0,.05);
// }
// .lx-card-head{margin-bottom:32px;}
// .lx-card-head h2{font-family:var(--ff-serif);font-size:2rem;font-weight:700;letter-spacing:-.03em;margin-bottom:6px;}
// .lx-card-head p{color:var(--dim2);font-size:15px;}
// .lx-card-vinyl{display:flex;align-items:center;gap:12px;margin-bottom:28px;padding:14px 16px;background:rgba(240,165,0,.04);border:1px solid rgba(240,165,0,.12);border-radius:14px;}
// .lx-card-vinyl-text{font-size:13px;color:var(--dim2);}
// .lx-card-vinyl-text strong{color:var(--gold2);font-size:14px;display:block;margin-bottom:2px;}
// .lx-fields{display:grid;gap:18px;margin-bottom:24px;}
// .lx-field{display:grid;gap:8px;}
// .lx-label{font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--dim);}
// .lx-iw{position:relative;}
// .lx-iw svg{position:absolute;left:16px;top:50%;transform:translateY(-50%);color:var(--dim);pointer-events:none;transition:color .2s;}
// .lx-input{
//   width:100%;height:54px;background:var(--bg2);border:1px solid rgba(255,255,255,.09);
//   border-radius:14px;padding:0 16px 0 46px;
//   font-family:var(--ff-sans);font-size:15px;color:var(--white);
//   transition:border-color .2s var(--ease),box-shadow .2s;
// }
// .lx-input::placeholder{color:var(--dim);}
// .lx-input:focus{outline:none;border-color:var(--gold);box-shadow:0 0 0 3px rgba(240,165,0,.15),inset 0 1px 0 rgba(240,165,0,.1);}
// .lx-iw:focus-within svg{color:var(--gold);}
// .lx-err{padding:12px 16px;border-radius:12px;background:rgba(255,85,102,.08);border:1px solid rgba(255,85,102,.25);color:var(--red);font-size:13px;margin-bottom:16px;animation:fadeUp .3s var(--ease);}
// .lx-btn-wrap{position:relative;border-radius:16px;padding:1px;background:linear-gradient(90deg,var(--gold),var(--gold2),#fff8e1,var(--gold));background-size:300%;animation:borderFlow 3s linear infinite;}
// .lx-btn{
//   width:100%;height:54px;border:none;border-radius:15px;
//   background:linear-gradient(135deg,#1a1508,var(--bg2));color:var(--gold2);
//   font-family:var(--ff-sans);font-size:16px;font-weight:800;
//   cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;
//   transition:background .25s var(--ease),transform .15s,color .2s;
// }
// .lx-btn:hover{background:linear-gradient(135deg,var(--gold3),#2a1f00);transform:translateY(-1px);}
// .lx-btn:disabled{opacity:.5;cursor:not-allowed;transform:none;}
// .lx-note{margin-top:20px;text-align:center;font-size:13px;color:var(--dim);}
// .lx-note span{color:var(--gold);font-weight:600;}
// @media(max-width:900px){.lx{grid-template-columns:1fr;}.lx-left{border-right:none;border-bottom:1px solid var(--glass-b);padding:40px 32px;}.lx-mid{padding:32px 0;}.lx-right{padding:40px 32px;}}
// @media(max-width:480px){.lx-left,.lx-right{padding:32px 20px;}.lx-headline{font-size:2.8rem;}}
// `;

// export default function DJLogin() {
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState('');
//   const { login, user, loading } = useAuth();
//   const navigate = useNavigate();

//   useEffect(() => {
//     if (loading || !user?.role) return;
//     navigate(user.role === 'MANAGER' ? '/admin/dashboard' : '/dj/dashboard');
//   }, [user, loading, navigate]);

//   const handleSubmit = async (e) => {
//     e.preventDefault(); setError(''); setSubmitting(true);
//     try {
//       const profile = await login(username, password);
//       navigate(profile?.role === 'MANAGER' ? '/admin/dashboard' : '/dj/dashboard');
//     } catch { setError('Invalid credentials. Please check and try again.'); }
//     setSubmitting(false);
//   };

//   return (
//     <>
//       <PartyStyles />
//       <style>{CSS}</style>
//       <div className="lx">
//         <MusicNotes />
//         <Lasers />
//         <Spotlights />

//         {/* LEFT */}
//         <aside className="lx-left">
//           <div className="lx-logo">
//             <div className="lx-logo-icon">🎛️</div>
//             <div>
//               <div className="lx-logo-text">NightQueue</div>
//               <div className="lx-logo-sub">Pro Platform</div>
//             </div>
//           </div>

//           <div className="lx-mid">
//             <h1 className="lx-headline">Where the<br/><em>Music</em><br/>Never Stops.</h1>
//             <p className="lx-desc">One login for managers and DJs. Create events, control queues, and keep the dance floor alive.</p>

//             {/* LIVE VISUALIZER ROW */}
//             <div className="lx-viz-row">
//               <span className="lx-viz-label">Live</span>
//               <Visualizer bars={12} />
//             </div>

//             <div className="lx-pills">
//               {[['🎛️','Manager — create events & assign DJs'],['🎧','DJ — approve requests & run the queue'],['📱','Guests — scan QR & submit songs instantly']].map(([icon,text])=>(
//                 <div className="lx-pill" key={text}>
//                   <div className="lx-pill-dot">{icon}</div>{text}
//                 </div>
//               ))}
//             </div>
//           </div>

//           <div className="lx-footer">
//             <VinylRecord />
//             <span>© 2025 NightQueue · All rights reserved.</span>
//           </div>
//         </aside>

//         {/* RIGHT */}
//         <main className="lx-right">
//           <div className="lx-card">
//             <div className="lx-card-head">
//               <h2>Welcome back</h2>
//               <p>Sign in to access your dashboard</p>
//             </div>

//             {/* Vinyl now-playing widget */}
//             <div className="lx-card-vinyl">
//               <VinylRecord />
//               <div className="lx-card-vinyl-text">
//                 <strong>NightQueue is Live</strong>
//                 Song requests are flowing in real-time
//               </div>
//               <Visualizer bars={6} />
//             </div>

//             <form onSubmit={handleSubmit} noValidate>
//               <div className="lx-fields">
//                 <div className="lx-field">
//                   <label className="lx-label">Username</label>
//                   <div className="lx-iw">
//                     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6"/></svg>
//                     <input className="lx-input" type="text" placeholder="your_username" value={username} onChange={e=>setUsername(e.target.value)} required autoComplete="username"/>
//                   </div>
//                 </div>
//                 <div className="lx-field">
//                   <label className="lx-label">Password</label>
//                   <div className="lx-iw">
//                     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>
//                     <input className="lx-input" type="password" placeholder="••••••••" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/>
//                   </div>
//                 </div>
//               </div>
//               {error && <div className="lx-err">{error}</div>}
//               <div className="lx-btn-wrap">
//                 <button className="lx-btn" type="submit" disabled={submitting}>
//                   {submitting ? 'Signing in…' : <><span>Sign In</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 5l7 7-7 7"/></svg></>}
//                 </button>
//               </div>
//             </form>
//             <p className="lx-note">Role auto-detected — <span>Manager or DJ</span></p>
//           </div>
//         </main>
//       </div>
//     </>
//   );
// }




// import { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Cabinet+Grotesk:wght@400;500;700;800&display=swap');

// *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

// :root {
//   --bg: #080810;
//   --bg1: #0e0e1a;
//   --bg2: #13131f;
//   --gold: #f0a500;
//   --gold2: #ffcb47;
//   --gold3: #7a5200;
//   --white: #f0eff8;
//   --dim: #6a6880;
//   --dim2: #9997b0;
//   --red: #ff5566;
//   --glass: rgba(255,255,255,0.04);
//   --glass-border: rgba(255,255,255,0.08);
//   --ff-serif: 'Playfair Display', serif;
//   --ff-sans: 'Cabinet Grotesk', sans-serif;
//   --ease: cubic-bezier(.16,1,.3,1);
// }

// @keyframes fadeUp {
//   from { opacity:0; transform:translateY(24px); }
//   to   { opacity:1; transform:translateY(0); }
// }
// @keyframes shimmer {
//   0%   { background-position: -200% center; }
//   100% { background-position:  200% center; }
// }
// @keyframes orb {
//   0%,100% { transform: translate(0,0) scale(1); }
//   33%     { transform: translate(40px,-30px) scale(1.1); }
//   66%     { transform: translate(-20px,20px) scale(0.95); }
// }
// @keyframes blink {
//   0%,100% { opacity:1; box-shadow:0 0 8px var(--gold); }
//   50%     { opacity:.3; box-shadow:none; }
// }
// @keyframes borderFlow {
//   0%   { background-position: 0% 50%; }
//   100% { background-position: 200% 50%; }
// }

// /* ── ROOT ── */
// .lx {
//   min-height: 100vh;
//   background: var(--bg);
//   font-family: var(--ff-sans);
//   color: var(--white);
//   display: grid;
//   grid-template-columns: 1.1fr 1fr;
//   position: relative;
//   overflow: hidden;
// }

// /* ambient orbs */
// .lx::before {
//   content:'';
//   position:fixed; top:-20%; left:-10%;
//   width:600px; height:600px; border-radius:50%;
//   background: radial-gradient(circle, rgba(240,165,0,.18) 0%, transparent 65%);
//   animation: orb 14s ease-in-out infinite;
//   pointer-events:none; z-index:0;
// }
// .lx::after {
//   content:'';
//   position:fixed; bottom:-20%; right:-10%;
//   width:500px; height:500px; border-radius:50%;
//   background: radial-gradient(circle, rgba(240,165,0,.10) 0%, transparent 65%);
//   animation: orb 18s ease-in-out infinite reverse;
//   pointer-events:none; z-index:0;
// }

// /* ── LEFT SIDE ── */
// .lx-left {
//   position:relative; z-index:1;
//   padding: 56px 64px;
//   display:flex; flex-direction:column; justify-content:space-between;
//   border-right: 1px solid var(--glass-border);
//   background: linear-gradient(135deg, rgba(240,165,0,.06) 0%, transparent 50%);
//   animation: fadeUp .8s var(--ease) both;
// }

// .lx-logo {
//   display:flex; align-items:center; gap:14px;
// }
// .lx-logo-icon {
//   width:46px; height:46px; border-radius:12px;
//   background: linear-gradient(135deg, var(--gold), var(--gold3));
//   display:grid; place-items:center;
//   box-shadow: 0 0 24px rgba(240,165,0,.4);
//   font-size:20px;
// }
// .lx-logo-text {
//   font-family: var(--ff-serif);
//   font-size:22px; font-weight:700; letter-spacing:-.02em;
// }
// .lx-logo-sub {
//   font-size:11px; color:var(--gold); letter-spacing:.15em;
//   text-transform:uppercase; margin-top:1px;
// }

// .lx-mid {
//   flex:1; display:flex; flex-direction:column; justify-content:center;
//   padding:64px 0;
// }

// .lx-eyebrow {
//   display:inline-flex; align-items:center; gap:8px;
//   font-size:11px; font-weight:700; letter-spacing:.15em;
//   text-transform:uppercase; color:var(--gold);
//   margin-bottom:28px;
// }
// .lx-eyebrow-dot {
//   width:7px; height:7px; border-radius:50%;
//   background:var(--gold); animation:blink 2s ease-in-out infinite;
// }

// .lx-headline {
//   font-family: var(--ff-serif);
//   font-size: clamp(3rem, 5vw, 4.4rem);
//   font-weight:900; line-height:.95;
//   letter-spacing:-.03em; margin-bottom:24px;
// }
// .lx-headline em {
//   font-style:italic; color:var(--gold);
//   background: linear-gradient(90deg, var(--gold), var(--gold2), var(--gold));
//   background-size:200%;
//   -webkit-background-clip:text; -webkit-text-fill-color:transparent;
//   background-clip:text;
//   animation: shimmer 3s linear infinite;
// }

// .lx-desc {
//   color:var(--dim2); font-size:16px; line-height:1.65;
//   max-width:38ch; margin-bottom:40px;
// }

// .lx-pills {
//   display:flex; flex-direction:column; gap:10px;
// }
// .lx-pill {
//   display:flex; align-items:center; gap:14px;
//   padding:14px 18px;
//   background:var(--glass); border:1px solid var(--glass-border);
//   border-radius:14px; font-size:14px; color:var(--dim2);
//   backdrop-filter:blur(8px);
//   transition:all .25s var(--ease);
// }
// .lx-pill:hover { border-color:rgba(240,165,0,.3); color:var(--white); background:rgba(240,165,0,.06); }
// .lx-pill-dot {
//   width:28px; height:28px; border-radius:8px;
//   background:rgba(240,165,0,.12); display:grid; place-items:center;
//   font-size:13px; flex-shrink:0;
// }

// .lx-footer { font-size:12px; color:var(--dim); }

// /* ── RIGHT SIDE ── */
// .lx-right {
//   position:relative; z-index:1;
//   display:flex; align-items:center; justify-content:center;
//   padding:56px 64px;
//   animation: fadeUp .8s .15s var(--ease) both;
// }

// .lx-card {
//   width:100%; max-width:420px;
//   background:var(--bg1);
//   border-radius:24px;
//   border:1px solid var(--glass-border);
//   padding:40px;
//   box-shadow: 0 40px 80px rgba(0,0,0,.6), 0 0 0 1px rgba(240,165,0,.05);
// }

// .lx-card-head { margin-bottom:32px; }
// .lx-card-head h2 {
//   font-family:var(--ff-serif);
//   font-size:2rem; font-weight:700; letter-spacing:-.03em;
//   margin-bottom:6px;
// }
// .lx-card-head p { color:var(--dim2); font-size:15px; }

// .lx-fields { display:grid; gap:18px; margin-bottom:24px; }

// .lx-field { display:grid; gap:8px; }
// .lx-label {
//   font-size:11px; font-weight:700; letter-spacing:.1em;
//   text-transform:uppercase; color:var(--dim);
// }

// .lx-iw { position:relative; }
// .lx-iw svg {
//   position:absolute; left:16px; top:50%; transform:translateY(-50%);
//   color:var(--dim); pointer-events:none; transition:color .2s;
// }
// .lx-input {
//   width:100%; height:54px;
//   background:var(--bg2); border:1px solid rgba(255,255,255,.09);
//   border-radius:14px; padding:0 16px 0 46px;
//   font-family:var(--ff-sans); font-size:15px; color:var(--white);
//   transition:border-color .2s var(--ease), box-shadow .2s;
// }
// .lx-input::placeholder { color:var(--dim); }
// .lx-input:focus {
//   outline:none;
//   border-color:var(--gold);
//   box-shadow:0 0 0 3px rgba(240,165,0,.15), inset 0 1px 0 rgba(240,165,0,.1);
// }
// .lx-iw:focus-within svg { color:var(--gold); }

// .lx-err {
//   padding:12px 16px; border-radius:12px;
//   background:rgba(255,85,102,.08); border:1px solid rgba(255,85,102,.25);
//   color:var(--red); font-size:13px; margin-bottom:16px;
//   animation:fadeUp .3s var(--ease);
// }

// /* animated border button */
// .lx-btn-wrap {
//   position:relative; border-radius:16px; padding:1px;
//   background: linear-gradient(90deg, var(--gold), var(--gold2), #fff8e1, var(--gold));
//   background-size:300%;
//   animation:borderFlow 3s linear infinite;
// }
// .lx-btn {
//   width:100%; height:54px; border:none; border-radius:15px;
//   background: linear-gradient(135deg, #1a1508, var(--bg2));
//   color:var(--gold2); font-family:var(--ff-sans);
//   font-size:16px; font-weight:800; letter-spacing:.03em;
//   cursor:pointer; display:flex; align-items:center;
//   justify-content:center; gap:10px;
//   transition:background .25s var(--ease), transform .15s, color .2s;
// }
// .lx-btn:hover { background:linear-gradient(135deg,var(--gold3),#2a1f00); color:var(--gold2); transform:translateY(-1px); }
// .lx-btn:disabled { opacity:.5; cursor:not-allowed; transform:none; }

// .lx-note { margin-top:20px; text-align:center; font-size:13px; color:var(--dim); }
// .lx-note span { color:var(--gold); font-weight:600; }

// /* RESPONSIVE */
// @media (max-width:900px) {
//   .lx { grid-template-columns:1fr; }
//   .lx-left { border-right:none; border-bottom:1px solid var(--glass-border); padding:40px 32px; }
//   .lx-mid { padding:32px 0; }
//   .lx-right { padding:40px 32px; }
// }
// @media (max-width:480px) {
//   .lx-left,.lx-right { padding:32px 20px; }
//   .lx-headline { font-size:2.8rem; }
// }
// `;

// export default function DJLogin() {
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState('');
//   const { login, user, loading } = useAuth();
//   const navigate = useNavigate();

//   useEffect(() => {
//     if (loading || !user?.role) return;
//     navigate(user.role === 'MANAGER' ? '/admin/dashboard' : '/dj/dashboard');
//   }, [user, loading, navigate]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError('');
//     setSubmitting(true);
//     try {
//       const profile = await login(username, password);
//       navigate(profile?.role === 'MANAGER' ? '/admin/dashboard' : '/dj/dashboard');
//     } catch {
//       setError('Invalid credentials. Please check and try again.');
//     }
//     setSubmitting(false);
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <div className="lx">

//         {/* LEFT */}
//         <aside className="lx-left">
//           <div className="lx-logo">
//             <div className="lx-logo-icon">🎛️</div>
//             <div>
//               <div className="lx-logo-text">NightQueue</div>
//               <div className="lx-logo-sub">Pro Platform</div>
//             </div>
//           </div>

//           <div className="lx-mid">
//             <div className="lx-eyebrow"><span className="lx-eyebrow-dot"/>Live Song Request System</div>
//             <h1 className="lx-headline">Where the<br/><em>Music</em><br/>Never Stops.</h1>
//             <p className="lx-desc">One login for managers and DJs. Create events, control queues, and keep the dance floor alive — all in real time.</p>
//             <div className="lx-pills">
//               {[['🎛️','Manager — create events & assign DJs'],['🎧','DJ — approve requests & run the queue'],['📱','Guests — scan QR & submit songs instantly']].map(([icon,text])=>(
//                 <div className="lx-pill" key={text}>
//                   <div className="lx-pill-dot">{icon}</div>{text}
//                 </div>
//               ))}
//             </div>
//           </div>

//           <div className="lx-footer">© 2025 NightQueue. All rights reserved.</div>
//         </aside>

//         {/* RIGHT */}
//         <main className="lx-right">
//           <div className="lx-card">
//             <div className="lx-card-head">
//               <h2>Welcome back</h2>
//               <p>Sign in to access your dashboard</p>
//             </div>

//             <form onSubmit={handleSubmit} noValidate>
//               <div className="lx-fields">
//                 <div className="lx-field">
//                   <label className="lx-label">Username</label>
//                   <div className="lx-iw">
//                     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6"/></svg>
//                     <input className="lx-input" type="text" placeholder="your_username" value={username} onChange={e=>setUsername(e.target.value)} required autoComplete="username"/>
//                   </div>
//                 </div>
//                 <div className="lx-field">
//                   <label className="lx-label">Password</label>
//                   <div className="lx-iw">
//                     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>
//                     <input className="lx-input" type="password" placeholder="••••••••" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/>
//                   </div>
//                 </div>
//               </div>

//               {error && <div className="lx-err">{error}</div>}

//               <div className="lx-btn-wrap">
//                 <button className="lx-btn" type="submit" disabled={submitting}>
//                   {submitting ? 'Signing in…' : <><span>Sign In</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 5l7 7-7 7"/></svg></>}
//                 </button>
//               </div>
//             </form>

//             <p className="lx-note">Role auto-detected — <span>Manager or DJ</span></p>
//           </div>
//         </main>

//       </div>
//     </>
//   );
// }




// import { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

// *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

// :root {
//   --ink: #0a0a0f;
//   --ink2: #111118;
//   --surface: #16161f;
//   --rim: #252535;
//   --text: #e8e8f0;
//   --muted: #6b6b8a;
//   --lime: #c8f135;
//   --lime2: #afd020;
//   --red: #ff4d6a;
//   --ff-head: 'Syne', sans-serif;
//   --ff-body: 'DM Sans', sans-serif;
//   --ease: cubic-bezier(0.4, 0, 0.2, 1);
// }

// .lx-root {
//   min-height: 100vh;
//   background: var(--ink);
//   font-family: var(--ff-body);
//   color: var(--text);
//   display: grid;
//   grid-template-columns: 1fr 1fr;
//   position: relative;
//   overflow: hidden;
// }

// .lx-brand {
//   position: relative;
//   padding: 60px 56px;
//   display: flex;
//   flex-direction: column;
//   justify-content: space-between;
//   border-right: 1px solid var(--rim);
//   background: var(--ink2);
//   overflow: hidden;
//   z-index: 1;
// }

// .lx-brand::after {
//   content: '';
//   position: absolute;
//   bottom: -120px;
//   left: -80px;
//   width: 420px;
//   height: 420px;
//   background: radial-gradient(circle, rgba(200,241,53,0.12) 0%, transparent 70%);
//   pointer-events: none;
// }

// .lx-logo {
//   display: flex;
//   align-items: center;
//   gap: 12px;
// }

// .lx-logo-mark {
//   width: 40px;
//   height: 40px;
//   background: var(--lime);
//   border-radius: 10px;
//   display: grid;
//   place-items: center;
//   color: var(--ink);
// }

// .lx-logo-name {
//   font-family: var(--ff-head);
//   font-size: 18px;
//   font-weight: 800;
//   letter-spacing: -0.02em;
// }

// .lx-headline {
//   flex: 1;
//   display: flex;
//   flex-direction: column;
//   justify-content: center;
//   padding: 60px 0;
// }

// .lx-tag {
//   display: inline-flex;
//   align-items: center;
//   gap: 8px;
//   background: rgba(200,241,53,0.1);
//   border: 1px solid rgba(200,241,53,0.25);
//   color: var(--lime);
//   font-size: 12px;
//   font-weight: 500;
//   letter-spacing: 0.1em;
//   text-transform: uppercase;
//   padding: 6px 14px;
//   border-radius: 99px;
//   width: fit-content;
//   margin-bottom: 28px;
// }

// .lx-tag-dot {
//   width: 6px;
//   height: 6px;
//   background: var(--lime);
//   border-radius: 50%;
//   animation: pulse 2s ease-in-out infinite;
// }

// @keyframes pulse {
//   0%, 100% { opacity: 1; transform: scale(1); }
//   50% { opacity: 0.4; transform: scale(0.8); }
// }

// .lx-h1 {
//   font-family: var(--ff-head);
//   font-size: clamp(2.8rem, 5vw, 4rem);
//   font-weight: 800;
//   line-height: 1.0;
//   letter-spacing: -0.04em;
//   margin-bottom: 20px;
// }

// .lx-h1 em {
//   color: var(--lime);
//   font-style: normal;
// }

// .lx-sub {
//   color: var(--muted);
//   font-size: 16px;
//   line-height: 1.6;
//   max-width: 36ch;
// }

// .lx-features {
//   display: grid;
//   gap: 12px;
// }

// .lx-feat {
//   display: flex;
//   align-items: center;
//   gap: 14px;
//   padding: 14px 18px;
//   border: 1px solid var(--rim);
//   border-radius: 12px;
//   background: rgba(255,255,255,0.02);
//   font-size: 14px;
//   color: var(--muted);
//   transition: border-color 0.2s var(--ease), color 0.2s var(--ease);
// }

// .lx-feat:hover {
//   border-color: rgba(200,241,53,0.3);
//   color: var(--text);
// }

// .lx-feat-icon {
//   width: 32px;
//   height: 32px;
//   border-radius: 8px;
//   background: rgba(200,241,53,0.1);
//   display: grid;
//   place-items: center;
//   flex-shrink: 0;
//   color: var(--lime);
//   font-size: 15px;
// }

// .lx-form-side {
//   position: relative;
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   padding: 60px 56px;
//   z-index: 1;
// }

// .lx-form-box {
//   width: 100%;
//   max-width: 400px;
// }

// .lx-form-head {
//   margin-bottom: 36px;
// }

// .lx-form-head h2 {
//   font-family: var(--ff-head);
//   font-size: 2rem;
//   font-weight: 800;
//   letter-spacing: -0.03em;
//   margin-bottom: 6px;
// }

// .lx-form-head p {
//   color: var(--muted);
//   font-size: 15px;
// }

// .lx-fields {
//   display: grid;
//   gap: 18px;
//   margin-bottom: 24px;
// }

// .lx-field { display: grid; gap: 8px; }

// .lx-label {
//   font-size: 12px;
//   font-weight: 500;
//   letter-spacing: 0.08em;
//   text-transform: uppercase;
//   color: var(--muted);
// }

// .lx-input-wrap { position: relative; }

// .lx-input-icon {
//   position: absolute;
//   left: 14px;
//   top: 50%;
//   transform: translateY(-50%);
//   color: var(--muted);
//   pointer-events: none;
//   transition: color 0.2s;
// }

// .lx-input {
//   width: 100%;
//   height: 52px;
//   background: var(--surface);
//   border: 1px solid var(--rim);
//   border-radius: 12px;
//   padding: 0 16px 0 44px;
//   font-family: var(--ff-body);
//   font-size: 15px;
//   color: var(--text);
//   transition: border-color 0.2s var(--ease), box-shadow 0.2s var(--ease);
// }

// .lx-input::placeholder { color: var(--muted); }

// .lx-input:focus {
//   outline: none;
//   border-color: var(--lime);
//   box-shadow: 0 0 0 3px rgba(200,241,53,0.12);
// }

// .lx-input-wrap:focus-within .lx-input-icon { color: var(--lime); }

// .lx-error-msg {
//   font-size: 13px;
//   color: var(--red);
//   padding: 10px 14px;
//   background: rgba(255,77,106,0.08);
//   border: 1px solid rgba(255,77,106,0.2);
//   border-radius: 8px;
//   margin-bottom: 12px;
//   animation: shake 0.3s ease;
// }

// @keyframes shake {
//   0%, 100% { transform: translateX(0); }
//   25% { transform: translateX(-6px); }
//   75% { transform: translateX(6px); }
// }

// .lx-btn {
//   width: 100%;
//   height: 52px;
//   background: var(--lime);
//   color: var(--ink);
//   border: none;
//   border-radius: 12px;
//   font-family: var(--ff-head);
//   font-size: 16px;
//   font-weight: 700;
//   cursor: pointer;
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   gap: 10px;
//   transition: background 0.2s var(--ease), transform 0.15s, box-shadow 0.2s;
// }

// .lx-btn:hover:not(:disabled) {
//   background: var(--lime2);
//   box-shadow: 0 8px 24px rgba(200,241,53,0.25);
//   transform: translateY(-1px);
// }

// .lx-btn:disabled { opacity: 0.55; cursor: not-allowed; }

// .lx-note {
//   margin-top: 20px;
//   text-align: center;
//   font-size: 13px;
//   color: var(--muted);
// }

// .lx-note span { color: var(--lime); font-weight: 500; }

// @media (max-width: 860px) {
//   .lx-root { grid-template-columns: 1fr; }
//   .lx-brand { border-right: none; border-bottom: 1px solid var(--rim); padding: 32px; }
//   .lx-headline { padding: 32px 0; }
//   .lx-form-side { padding: 40px 32px; }
// }

// @media (max-width: 480px) {
//   .lx-brand, .lx-form-side { padding: 32px 24px; }
//   .lx-h1 { font-size: 2.4rem; }
// }
// `;

// const ArrowIcon = () => (
//   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
//     <path d="M5 12h14M13 5l7 7-7 7" />
//   </svg>
// );

// export default function DJLogin() {
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState('');
//   const { login, user, loading } = useAuth();
//   const navigate = useNavigate();

//   useEffect(() => {
//     if (loading || !user?.role) return;
//     navigate(user.role === 'MANAGER' ? '/admin/dashboard' : '/dj/dashboard');
//   }, [user, loading, navigate]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError('');
//     setSubmitting(true);
//     try {
//       const profile = await login(username, password);
//       navigate(profile?.role === 'MANAGER' ? '/admin/dashboard' : '/dj/dashboard');
//     } catch {
//       setError('Invalid credentials. Please try again.');
//     }
//     setSubmitting(false);
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <div className="lx-root">
//         <aside className="lx-brand">
//           <div className="lx-logo">
//             <div className="lx-logo-mark">
//               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
//                 <circle cx="12" cy="12" r="3" />
//                 <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
//               </svg>
//             </div>
//             <span className="lx-logo-name">NightQueue</span>
//           </div>

//           <div className="lx-headline">
//             <div className="lx-tag">
//               <span className="lx-tag-dot" />
//               Song Request Platform
//             </div>
//             <h1 className="lx-h1">One Login.<br /><em>Infinite</em><br />Vibes.</h1>
//             <p className="lx-sub">Manager and DJ accounts share the same portal. Role detection is automatic after you sign in.</p>
//           </div>

//           <div className="lx-features">
//             {[
//               { icon: '🎛️', text: 'Manager — create events & assign DJs' },
//               { icon: '🎧', text: 'DJ — manage queue & approve requests' },
//               { icon: '📱', text: 'Guests — scan QR & submit songs' },
//             ].map(({ icon, text }) => (
//               <div className="lx-feat" key={text}>
//                 <div className="lx-feat-icon">{icon}</div>
//                 {text}
//               </div>
//             ))}
//           </div>
//         </aside>

//         <main className="lx-form-side">
//           <div className="lx-form-box">
//             <div className="lx-form-head">
//               <h2>Welcome back</h2>
//               <p>Sign in with your platform credentials</p>
//             </div>

//             <form onSubmit={handleSubmit} noValidate>
//               <div className="lx-fields">
//                 <div className="lx-field">
//                   <label className="lx-label">Username</label>
//                   <div className="lx-input-wrap">
//                     <input className="lx-input" type="text" placeholder="your_username" value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" />
//                     <span className="lx-input-icon">
//                       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                         <circle cx="12" cy="8" r="4" /><path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6" />
//                       </svg>
//                     </span>
//                   </div>
//                 </div>

//                 <div className="lx-field">
//                   <label className="lx-label">Password</label>
//                   <div className="lx-input-wrap">
//                     <input className="lx-input" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
//                     <span className="lx-input-icon">
//                       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                         <rect x="4" y="11" width="16" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
//                       </svg>
//                     </span>
//                   </div>
//                 </div>
//               </div>

//               {error && <p className="lx-error-msg">{error}</p>}

//               <button className="lx-btn" type="submit" disabled={submitting}>
//                 {submitting ? 'Signing in…' : <><span>Continue</span><ArrowIcon /></>}
//               </button>
//             </form>

//             <p className="lx-note">Role is auto-detected — <span>manager or DJ</span></p>
//           </div>
//         </main>
//       </div>
//     </>
//   );
// }



// OLD CODE //

// import { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';

// const IArrow = () => (
//   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
//     <path d="M5 12h14" />
//     <path d="M13 5l7 7-7 7" />
//   </svg>
// );

// const IUser = () => (
//   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//     <circle cx="12" cy="8" r="4" />
//     <path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6" />
//   </svg>
// );

// const ILock = () => (
//   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//     <rect x="4" y="11" width="16" height="9" rx="2" />
//     <path d="M8 11V8a4 4 0 0 1 8 0v3" />
//   </svg>
// );

// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

// :root {
//   --a-bg: #f8f9fc;
//   --a-bg-2: #ffffff;
//   --a-panel: #ffffff;
//   --a-border: #e0e4e8;
//   --a-text: #2a3b4c;
//   --a-muted: #6b7a8b;
//   --a-accent: #007bff;
//   --a-accent-2: #0069d9;
//   --a-warn: #ffc107;
//   --a-font: 'Inter', sans-serif;
//   --a-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
//   --a-transition: all 0.2s ease;
// }

// .login-shell {
//   min-height: 100vh;
//   display: grid;
//   place-items: center;
//   font-family: var(--a-font);
//   color: var(--a-text);
//   background: var(--a-bg);
//   padding: 32px;
// }

// .login-panel {
//   width: min(920px, 100%);
//   display: grid;
//   grid-template-columns: 1.1fr 1fr;
//   border-radius: 16px;
//   overflow: hidden;
//   border: 1px solid var(--a-border);
//   background: var(--a-panel);
//   box-shadow: var(--a-shadow);
// }

// .login-brand {
//   padding: 40px;
//   border-right: 1px solid var(--a-border);
//   background: var(--a-bg-2);
// }

// .login-kicker {
//   display: inline-flex;
//   gap: 8px;
//   align-items: center;
//   padding: 6px 12px;
//   border-radius: 999px;
//   border: 1px solid var(--a-border);
//   color: var(--a-accent);
//   font-size: 12px;
//   font-weight: 500;
// }

// .login-dot {
//   width: 6px;
//   height: 6px;
//   border-radius: 50%;
//   background: var(--a-accent);
// }

// .login-brand h1 {
//   font-size: clamp(2rem, 4vw, 2.5rem);
//   font-weight: 700;
//   margin: 16px 0 8px;
//   line-height: 1.1;
// }

// .login-brand p {
//   color: var(--a-muted);
//   max-width: 34ch;
//   margin: 0;
//   font-size: 15px;
// }

// .login-features {
//   margin-top: 24px;
//   display: grid;
//   gap: 8px;
// }

// .login-features span {
//   color: var(--a-text);
//   font-size: 14px;
//   display: flex;
//   align-items: center;
//   gap: 8px;
// }

// .login-features span::before {
//   content: '✓';
//   color: var(--a-accent);
//   font-weight: bold;
// }

// .login-form-wrap {
//   padding: 40px;
// }

// .login-form-wrap h2 {
//   margin: 0 0 4px;
//   font-size: 24px;
//   font-weight: 600;
// }

// .login-form-wrap small {
//   color: var(--a-muted);
//   font-size: 14px;
// }

// .login-form {
//   margin-top: 20px;
//   display: grid;
//   gap: 16px;
// }

// .field label {
//   font-size: 13px;
//   color: var(--a-muted);
//   display: block;
//   margin-bottom: 6px;
//   font-weight: 500;
// }

// .input-wrap {
//   position: relative;
// }

// .input-wrap svg {
//   position: absolute;
//   left: 12px;
//   top: 50%;
//   transform: translateY(-50%);
//   color: var(--a-muted);
// }

// .input-wrap input {
//   width: 100%;
//   height: 44px;
//   border-radius: 8px;
//   border: 1px solid var(--a-border);
//   background: var(--a-bg-2);
//   color: var(--a-text);
//   font: inherit;
//   padding: 0 12px 0 36px;
//   transition: var(--a-transition);
// }

// .input-wrap input:hover,
// .input-wrap input:focus {
//   border-color: var(--a-accent);
//   outline: none;
// }

// .login-btn {
//   margin-top: 8px;
//   height: 44px;
//   border: none;
//   border-radius: 8px;
//   background: var(--a-accent);
//   color: #ffffff;
//   font-size: 15px;
//   font-weight: 600;
//   display: inline-flex;
//   align-items: center;
//   justify-content: center;
//   gap: 8px;
//   cursor: pointer;
//   transition: var(--a-transition);
// }

// .login-btn:hover {
//   background: var(--a-accent-2);
// }

// .login-btn:disabled {
//   opacity: 0.7;
//   cursor: not-allowed;
// }

// .login-note {
//   margin-top: 16px;
//   font-size: 13px;
//   color: var(--a-muted);
//   text-align: center;
// }

// @media (max-width: 860px) {
//   .login-panel { grid-template-columns: 1fr; }
//   .login-brand { border-right: none; border-bottom: 1px solid var(--a-border); padding: 32px; }
//   .login-form-wrap { padding: 32px; }
// }

// @media (max-width: 480px) {
//   .login-shell { padding: 20px; }
// }
// `;

// export default function DJLogin() {
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   const [submitting, setSubmitting] = useState(false);
//   const { login, user, loading } = useAuth();
//   const navigate = useNavigate();

//   useEffect(() => {
//     if (loading || !user?.role) return;
//     navigate(user.role === 'MANAGER' ? '/admin/dashboard' : '/dj/dashboard');
//   }, [user, loading, navigate]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setSubmitting(true);
//     try {
//       const profile = await login(username, password);
//       navigate(profile?.role === 'MANAGER' ? '/admin/dashboard' : '/dj/dashboard');
//     } catch {
//       console.error('Invalid credentials');
//     }
//     setSubmitting(false);
//   };

//   return (
//     <>
//       <style>{CSS}</style>
//       <main className="login-shell">
//         <section className="login-panel">
//           <aside className="login-brand">
//             <span className="login-kicker"><span className="login-dot" /> Song Request Platform</span>
//             <h1>One Login. Two Roles. Smooth Night.</h1>
//             <p>Use the same sign-in page for manager and DJ accounts. Routing is automatic after authentication.</p>
//             <div className="login-features">
//               <span>Manager: create and control events</span>
//               <span>DJ: approve requests and run live queue</span>
//               <span>Guest: scan QR and submit songs</span>
//             </div>
//           </aside>

//           <div className="login-form-wrap">
//             <h2>Sign In</h2>
//             <small>Use your platform credentials</small>
//             <form className="login-form" onSubmit={handleSubmit} noValidate>
//               <div className="field">
//                 <label>Username</label>
//                 <div className="input-wrap">
//                   <IUser />
//                   <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required placeholder="username" />
//                 </div>
//               </div>

//               <div className="field">
//                 <label>Password</label>
//                 <div className="input-wrap">
//                   <ILock />
//                   <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="password" />
//                 </div>
//               </div>

//               <button className="login-btn" type="submit" disabled={submitting}>
//                 {submitting ? 'Signing in...' : <>Continue <IArrow /></>}
//               </button>
//             </form>
//             <div className="login-note">Role is detected automatically: manager or DJ</div>
//           </div>
//         </section>
//       </main>
//     </>
//   );
// }