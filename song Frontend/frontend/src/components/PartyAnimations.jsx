// const PARTY_CSS = `
// @keyframes pa-laser-a {
//   0% { transform: rotate(-24deg) translateX(-120%); opacity: 0; }
//   12% { opacity: 1; }
//   88% { opacity: 0.75; }
//   100% { transform: rotate(-24deg) translateX(140%); opacity: 0; }
// }
// @keyframes pa-laser-b {
//   0% { transform: rotate(22deg) translateX(120%); opacity: 0; }
//   14% { opacity: 0.7; }
//   86% { opacity: 0.55; }
//   100% { transform: rotate(22deg) translateX(-140%); opacity: 0; }
// }
// @keyframes pa-spot-a {
//   0%, 100% { transform: translateX(-20%) rotate(-8deg); opacity: 0; }
//   20% { opacity: 0.6; }
//   55% { transform: translateX(120%) rotate(8deg); opacity: 0.35; }
// }
// @keyframes pa-spot-b {
//   0%, 100% { transform: translateX(20%) rotate(10deg); opacity: 0; }
//   15% { opacity: 0.55; }
//   60% { transform: translateX(-120%) rotate(-10deg); opacity: 0.3; }
// }
// @keyframes pa-note-rise {
//   0% { transform: translateY(0) rotate(0deg) scale(0.95); opacity: 0; }
//   10% { opacity: 0.9; }
//   85% { opacity: 0.6; }
//   100% { transform: translateY(-110vh) rotate(360deg) scale(0.65); opacity: 0; }
// }
// @keyframes pa-note-sway {
//   0%, 100% { margin-left: 0; }
//   50% { margin-left: 18px; }
// }
// @keyframes pa-vinyl-spin {
//   to { transform: rotate(360deg); }
// }
// @keyframes pa-pulse-ring {
//   0% { transform: scale(1); opacity: 0.65; }
//   100% { transform: scale(1.8); opacity: 0; }
// }
// @keyframes pa-ticker {
//   from { transform: translateX(0); }
//   to { transform: translateX(-50%); }
// }
// @keyframes pa-ripple {
//   0% { transform: scale(0.7); opacity: 0.9; }
//   100% { transform: scale(2.2); opacity: 0; }
// }
// @keyframes pa-confetti {
//   0% { transform: translateY(0) rotate(0deg); opacity: 1; }
//   100% { transform: translateY(90px) rotate(540deg); opacity: 0; }
// }
// @keyframes pa-bar-1 { 0%,100%{height:8px} 50%{height:28px} }
// @keyframes pa-bar-2 { 0%,100%{height:20px} 50%{height:10px} }
// @keyframes pa-bar-3 { 0%,100%{height:34px} 50%{height:12px} }
// @keyframes pa-bar-4 { 0%,100%{height:14px} 50%{height:38px} }
// @keyframes pa-bar-5 { 0%,100%{height:24px} 50%{height:8px} }
// @keyframes pa-bar-6 { 0%,100%{height:12px} 50%{height:30px} }
// @keyframes pa-eq-1 { 0%,100%{height:6px} 50%{height:15px} }
// @keyframes pa-eq-2 { 0%,100%{height:15px} 50%{height:5px} }
// @keyframes pa-eq-3 { 0%,100%{height:9px} 50%{height:18px} }
// @keyframes pa-eq-4 { 0%,100%{height:18px} 50%{height:7px} }

// .pa-layer {
//   position: fixed;
//   inset: 0;
//   overflow: hidden;
//   pointer-events: none;
//   z-index: 0;
// }
// .pa-laser {
//   position: absolute;
//   left: -30%;
//   width: 160%;
//   height: 2px;
//   filter: blur(1px);
//   background: linear-gradient(90deg, transparent, var(--pa-c), transparent);
// }
// .pa-laser.a { top: 18%; --pa-c: rgba(240, 165, 0, 0.35); animation: pa-laser-a 8s linear infinite; }
// .pa-laser.b { top: 52%; --pa-c: rgba(255, 85, 102, 0.24); animation: pa-laser-b 10s linear infinite; }
// .pa-laser.c { top: 78%; --pa-c: rgba(77, 159, 255, 0.2); animation: pa-laser-a 12s linear infinite reverse; }

// .pa-spot {
//   position: absolute;
//   top: -40%;
//   width: 260px;
//   height: 180%;
//   border-radius: 50%;
//   filter: blur(42px);
//   mix-blend-mode: screen;
// }
// .pa-spot.a {
//   left: -10%;
//   background: radial-gradient(ellipse, rgba(240, 165, 0, 0.12) 0%, transparent 70%);
//   animation: pa-spot-a 18s ease-in-out infinite;
// }
// .pa-spot.b {
//   right: -10%;
//   background: radial-gradient(ellipse, rgba(77, 159, 255, 0.08) 0%, transparent 70%);
//   animation: pa-spot-b 21s ease-in-out infinite;
// }

// .pa-note {
//   position: absolute;
//   bottom: -50px;
//   line-height: 1;
//   filter: drop-shadow(0 0 8px currentColor);
//   animation: pa-note-rise linear infinite, pa-note-sway ease-in-out infinite;
// }

// .pa-visualizer {
//   display: inline-flex;
//   align-items: flex-end;
//   gap: 3px;
//   height: 44px;
// }
// .pa-visualizer-bar {
//   width: 4px;
//   border-radius: 999px 999px 0 0;
//   background: linear-gradient(to top, var(--pa-bar-start), var(--pa-bar-end));
//   box-shadow: 0 0 6px color-mix(in srgb, var(--pa-bar-end) 45%, transparent);
// }
// .pa-visualizer.gold { --pa-bar-start: #f0a500; --pa-bar-end: #ffcb47; }
// .pa-visualizer.blue { --pa-bar-start: #4d9fff; --pa-bar-end: #99cbff; }
// .pa-visualizer.green { --pa-bar-start: #2ecc71; --pa-bar-end: #7fffc4; }
// .pa-visualizer.red { --pa-bar-start: #ff5566; --pa-bar-end: #ff99aa; }
// .pa-visualizer-bar:nth-child(6n+1) { animation: pa-bar-1 0.72s ease-in-out infinite; }
// .pa-visualizer-bar:nth-child(6n+2) { animation: pa-bar-2 0.84s ease-in-out infinite; }
// .pa-visualizer-bar:nth-child(6n+3) { animation: pa-bar-3 0.68s ease-in-out infinite; }
// .pa-visualizer-bar:nth-child(6n+4) { animation: pa-bar-4 0.77s ease-in-out infinite; }
// .pa-visualizer-bar:nth-child(6n+5) { animation: pa-bar-5 0.9s ease-in-out infinite; }
// .pa-visualizer-bar:nth-child(6n) { animation: pa-bar-6 0.74s ease-in-out infinite; }

// .pa-vinyl-wrap {
//   position: relative;
//   width: 56px;
//   height: 56px;
//   display: inline-flex;
//   align-items: center;
//   justify-content: center;
// }
// .pa-vinyl {
//   width: 56px;
//   height: 56px;
//   border-radius: 50%;
//   border: 2px solid rgba(240, 165, 0, 0.28);
//   background:
//     radial-gradient(circle at center, #1b1b28 0 20%, #f0a500 20% 25%, #1b1b28 25% 42%, #312200 42% 48%, #1b1b28 48% 100%);
//   box-shadow: 0 0 20px rgba(240, 165, 0, 0.18);
//   animation: pa-vinyl-spin 3s linear infinite;
// }
// .pa-vinyl-ring,
// .pa-vinyl-ring-2 {
//   position: absolute;
//   inset: 0;
//   border-radius: 50%;
//   border: 2px solid rgba(240, 165, 0, 0.35);
//   animation: pa-pulse-ring 2s ease-out infinite;
// }
// .pa-vinyl-ring-2 {
//   border-color: rgba(240, 165, 0, 0.18);
//   animation-delay: 1s;
// }

// .pa-ticker-wrap {
//   overflow: hidden;
//   padding: 8px 0;
//   white-space: nowrap;
//   border-top: 1px solid rgba(240, 165, 0, 0.14);
//   border-bottom: 1px solid rgba(240, 165, 0, 0.14);
//   background: rgba(240, 165, 0, 0.04);
// }
// .pa-ticker-track {
//   display: inline-flex;
//   gap: 40px;
//   min-width: max-content;
//   animation: pa-ticker 20s linear infinite;
// }
// .pa-ticker-item {
//   display: inline-flex;
//   align-items: center;
//   gap: 10px;
//   color: rgba(240, 165, 0, 0.62);
//   font-size: 12px;
//   font-weight: 700;
//   text-transform: uppercase;
//   letter-spacing: 0.12em;
// }
// .pa-ticker-dot {
//   width: 4px;
//   height: 4px;
//   border-radius: 50%;
//   background: #f0a500;
// }

// .pa-ripple-wrap {
//   position: relative;
//   display: inline-flex;
//   width: 10px;
//   height: 10px;
// }
// .pa-ripple-ring,
// .pa-ripple-ring-2,
// .pa-ripple-ring-3 {
//   position: absolute;
//   inset: -4px;
//   border-radius: 50%;
//   border: 2px solid rgba(240, 165, 0, 0.45);
//   animation: pa-ripple 1.8s ease-out infinite;
// }
// .pa-ripple-ring-2 { animation-delay: 0.6s; border-color: rgba(240, 165, 0, 0.28); }
// .pa-ripple-ring-3 { animation-delay: 1.2s; border-color: rgba(240, 165, 0, 0.16); }
// .pa-ripple-dot {
//   position: relative;
//   z-index: 1;
//   width: 10px;
//   height: 10px;
//   border-radius: 50%;
//   background: #f0a500;
// }

// .pa-eq {
//   display: inline-flex;
//   align-items: flex-end;
//   gap: 2px;
//   height: 18px;
// }
// .pa-eq-bar {
//   width: 3px;
//   border-radius: 999px;
//   background: currentColor;
// }
// .pa-eq-bar:nth-child(1) { animation: pa-eq-1 0.62s ease-in-out infinite; }
// .pa-eq-bar:nth-child(2) { animation: pa-eq-2 0.74s ease-in-out infinite; }
// .pa-eq-bar:nth-child(3) { animation: pa-eq-3 0.58s ease-in-out infinite; }
// .pa-eq-bar:nth-child(4) { animation: pa-eq-4 0.8s ease-in-out infinite; }

// .pa-confetti {
//   position: absolute;
//   top: 0;
//   left: 50%;
//   transform: translateX(-50%);
//   pointer-events: none;
// }
// .pa-confetti-piece {
//   position: absolute;
//   width: 8px;
//   height: 8px;
//   border-radius: 2px;
//   animation: pa-confetti 0.9s ease-out forwards;
// }
// `;

// const NOTES = ['♪', '♫', '♬', '♩', '🎵', '🎶'];
// const NOTE_COLORS = ['#f0a500', '#ffcb47', '#ff5566', '#4d9fff', '#2ecc71', '#ff88cc'];
// const NOTE_LAYOUT = [
//   { left: 6, size: 18, rise: 9, sway: 4, delay: 0 },
//   { left: 14, size: 22, rise: 11, sway: 5, delay: 2 },
//   { left: 24, size: 16, rise: 8, sway: 3.5, delay: 1 },
//   { left: 33, size: 26, rise: 13, sway: 5.5, delay: 5 },
//   { left: 46, size: 20, rise: 10, sway: 4.4, delay: 3 },
//   { left: 58, size: 15, rise: 12, sway: 3.8, delay: 7 },
//   { left: 71, size: 24, rise: 9, sway: 4.6, delay: 4 },
//   { left: 83, size: 18, rise: 14, sway: 5, delay: 6 },
//   { left: 93, size: 21, rise: 10, sway: 4, delay: 1.5 },
// ];

// const TICKER_ITEMS = [
//   'Live Queue',
//   'Song Requests',
//   'Drop Your Track',
//   'DJ Live',
//   'Now Playing',
//   'Party Mode',
//   'Live Queue',
//   'Song Requests',
//   'Drop Your Track',
//   'DJ Live',
//   'Now Playing',
//   'Party Mode',
// ];

// export function PartyStyles() {
//   return <style>{PARTY_CSS}</style>;
// }

// export function MusicNotes() {
//   return (
//     <div className="pa-layer" aria-hidden="true">
//       {NOTE_LAYOUT.map((note, index) => (
//         <span
//           key={index}
//           className="pa-note"
//           style={{
//             left: `${note.left}%`,
//             fontSize: `${note.size}px`,
//             color: NOTE_COLORS[index % NOTE_COLORS.length],
//             animationDuration: `${note.rise}s, ${note.sway}s`,
//             animationDelay: `${note.delay}s, ${note.delay / 2}s`,
//           }}
//         >
//           {NOTES[index % NOTES.length]}
//         </span>
//       ))}
//     </div>
//   );
// }

// export function Lasers() {
//   return (
//     <div className="pa-layer" aria-hidden="true">
//       <div className="pa-laser a" />
//       <div className="pa-laser b" />
//       <div className="pa-laser c" />
//     </div>
//   );
// }

// export function Spotlights() {
//   return (
//     <div className="pa-layer" aria-hidden="true">
//       <div className="pa-spot a" />
//       <div className="pa-spot b" />
//     </div>
//   );
// }

// export function Visualizer({ color = 'gold', bars = 12 }) {
//   return (
//     <div className={`pa-visualizer ${color}`}>
//       {Array.from({ length: bars }).map((_, index) => (
//         <span key={index} className="pa-visualizer-bar" />
//       ))}
//     </div>
//   );
// }

// export function VinylRecord() {
//   return (
//     <span className="pa-vinyl-wrap" aria-hidden="true">
//       <span className="pa-vinyl-ring" />
//       <span className="pa-vinyl-ring-2" />
//       <span className="pa-vinyl" />
//     </span>
//   );
// }

// export function Ticker() {
//   return (
//     <div className="pa-ticker-wrap" aria-hidden="true">
//       <div className="pa-ticker-track">
//         {TICKER_ITEMS.map((item, index) => (
//           <span key={index} className="pa-ticker-item">
//             <span className="pa-ticker-dot" />
//             {item}
//           </span>
//         ))}
//       </div>
//     </div>
//   );
// }

// export function EqIcon({ style }) {
//   return (
//     <span className="pa-eq" style={style} aria-hidden="true">
//       <span className="pa-eq-bar" />
//       <span className="pa-eq-bar" />
//       <span className="pa-eq-bar" />
//       <span className="pa-eq-bar" />
//     </span>
//   );
// }

// export function RippleDot() {
//   return (
//     <span className="pa-ripple-wrap" aria-hidden="true">
//       <span className="pa-ripple-ring" />
//       <span className="pa-ripple-ring-2" />
//       <span className="pa-ripple-ring-3" />
//       <span className="pa-ripple-dot" />
//     </span>
//   );
// }

// export function ConfettiBurst({ show }) {
//   if (!show) return null;

//   const colors = ['#f0a500', '#ff5566', '#4d9fff', '#2ecc71', '#ffcb47', '#ffffff'];
//   const pieces = Array.from({ length: 18 }, (_, index) => ({
//     color: colors[index % colors.length],
//     left: (Math.random() - 0.5) * 180,
//     delay: Math.random() * 0.25,
//     size: 6 + Math.random() * 6,
//     rotate: Math.random() * 360,
//   }));

//   return (
//     <div className="pa-confetti" aria-hidden="true">
//       {pieces.map((piece, index) => (
//         <span
//           key={index}
//           className="pa-confetti-piece"
//           style={{
//             background: piece.color,
//             width: `${piece.size}px`,
//             height: `${piece.size}px`,
//             left: `calc(50% + ${piece.left}px)`,
//             animationDelay: `${piece.delay}s`,
//             transform: `rotate(${piece.rotate}deg)`,
//             borderRadius: index % 3 === 0 ? '50%' : '2px',
//           }}
//         />
//       ))}
//     </div>
//   );
// }
