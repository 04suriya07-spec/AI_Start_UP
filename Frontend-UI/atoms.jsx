/* eslint-disable no-undef */
/* ────────────────────────────────────────────────────────────────
   VIBRIX — atoms (icons, badges, stars, scope ring)
   ──────────────────────────────────────────────────────────────── */
const { useState, useEffect, useRef, useMemo, useCallback } = React;

/* Inline SVG icons — Lucide-ish, 1.5px stroke, current-color. */
function Icon({ name, size = 16, stroke = 1.5, className = '', style }) {
  const s = { width: size, height: size, ...(style || {}) };
  const common = {
    width: size, height: size, viewBox: '0 0 24 24',
    fill: 'none', stroke: 'currentColor', strokeWidth: stroke,
    strokeLinecap: 'round', strokeLinejoin: 'round', className,
    style,
  };
  switch (name) {
    case 'search':   return (<svg {...common}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>);
    case 'cart':     return (<svg {...common}><path d="M3 4h2l2.4 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="21" r="1"/><circle cx="18" cy="21" r="1"/></svg>);
    case 'bell':     return (<svg {...common}><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>);
    case 'menu':     return (<svg {...common}><path d="M4 6h16M4 12h16M4 18h16"/></svg>);
    case 'arrow-right': return (<svg {...common}><path d="M5 12h14M13 5l7 7-7 7"/></svg>);
    case 'arrow-left':  return (<svg {...common}><path d="M19 12H5M11 5l-7 7 7 7"/></svg>);
    case 'arrow-up-right': return (<svg {...common}><path d="M7 17 17 7M8 7h9v9"/></svg>);
    case 'play':     return (<svg {...common}><polygon points="6 4 20 12 6 20 6 4"/></svg>);
    case 'star':     return (<svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" className={className}><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>);
    case 'star-half':return (<svg width={size} height={size} viewBox="0 0 24 24" stroke="currentColor" fill="currentColor" strokeWidth="1" className={className}><path d="M12 17.77V2L8.91 8.26 2 9.27l5 4.87L5.82 21l6.18-3.23z"/><path d="M12 2v15.77l6.18 3.23L17 14.14l5-4.87L15.09 8.26 12 2z" fill="none" stroke="currentColor" strokeLinejoin="round"/></svg>);
    case 'check':    return (<svg {...common}><path d="M20 6 9 17l-5-5"/></svg>);
    case 'check-circle': return (<svg {...common}><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>);
    case 'x':        return (<svg {...common}><path d="M18 6 6 18M6 6l12 12"/></svg>);
    case 'plus':     return (<svg {...common}><path d="M12 5v14M5 12h14"/></svg>);
    case 'flame':    return (<svg {...common}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 17c2.76 0 5-2.24 5-5 0-2.5-2.5-4-5-7-2.5 3-5 4.5-5 7 0 1.38 1.12 2.5 2.5 2.5z"/></svg>);
    case 'zap':      return (<svg {...common}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="currentColor"/></svg>);
    case 'shield':   return (<svg {...common}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>);
    case 'sparkles': return (<svg {...common}><path d="m12 3-1.9 4.6L5.5 9.5l4.6 1.9L12 16l1.9-4.6L18.5 9.5l-4.6-1.9L12 3z"/><path d="M5 17v4M3 19h4M19 4v4M17 6h4"/></svg>);
    case 'bot':      return (<svg {...common}><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 5v3M9 3h6"/><circle cx="9" cy="14" r="1.2" fill="currentColor"/><circle cx="15" cy="14" r="1.2" fill="currentColor"/></svg>);
    case 'workflow': return (<svg {...common}><rect x="3" y="3" width="7" height="6" rx="1"/><rect x="14" y="15" width="7" height="6" rx="1"/><path d="M10 6h4a2 2 0 0 1 2 2v9"/></svg>);
    case 'candlestick': return (<svg {...common}><path d="M9 2v4M9 12v8M9 6h0a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h1zM17 6v3M17 13v8M17 9h0a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v0a2 2 0 0 1 2-2h1z"/></svg>);
    case 'layers':   return (<svg {...common}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>);
    case 'message-square': return (<svg {...common}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>);
    case 'copy':     return (<svg {...common}><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>);
    case 'git-branch': return (<svg {...common}><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>);
    case 'package':  return (<svg {...common}><path d="m7.5 4.27 9 5.15M2.7 7l9.3 5.4L21.3 7M12 22v-9.6"/><path d="M3 17V7l9-5 9 5v10l-9 5z"/></svg>);
    case 'download': return (<svg {...common}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>);
    case 'upload':   return (<svg {...common}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>);
    case 'eye':      return (<svg {...common}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>);
    case 'mic':      return (<svg {...common}><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/></svg>);
    case 'user':     return (<svg {...common}><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 16 0v1"/></svg>);
    case 'settings': return (<svg {...common}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9 1.65 1.65 0 0 0 4.27 7.18l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>);
    case 'filter':   return (<svg {...common}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>);
    case 'sliders':  return (<svg {...common}><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>);
    case 'rupee':    return (<svg {...common}><path d="M6 3h12M6 8h12M6 13c4 0 6-2 6-5M9 13l8 8M9 13H6"/></svg>);
    case 'tag':      return (<svg {...common}><path d="M20 12V7a2 2 0 0 0-2-2h-5L4 14l6 6 10-10z"/><circle cx="14" cy="9" r="1.5" fill="currentColor"/></svg>);
    case 'grid':     return (<svg {...common}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>);
    case 'list':     return (<svg {...common}><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>);
    case 'home':     return (<svg {...common}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2h-4V12h-6v10H5a2 2 0 0 1-2-2z"/></svg>);
    case 'compass':  return (<svg {...common}><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" fill="currentColor"/></svg>);
    case 'dashboard':return (<svg {...common}><path d="M3 13h8V3H3zM13 21h8v-9h-8zM13 8h8V3h-8zM3 21h8v-5H3z"/></svg>);
    case 'flask':    return (<svg {...common}><path d="M9 3h6M10 3v6L4 21h16L14 9V3"/></svg>);
    case 'wrench':   return (<svg {...common}><path d="M14.7 6.3a4.5 4.5 0 0 0-6.3 6.3l-6.4 6.4a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l6.4-6.4a4.5 4.5 0 0 0 6.3-6.3l-2.6 2.6L14.6 9 13 7.4z"/></svg>);
    case 'lock':     return (<svg {...common}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>);
    case 'globe':    return (<svg {...common}><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>);
    case 'logo-j':   return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M14 4h-2v10c0 1.3-.7 2-2 2s-2-.7-2-2H6c0 2.8 1.8 4 4 4s4-1.2 4-4V4z"/>
      </svg>);
    case 'chevron-right': return (<svg {...common}><polyline points="9 18 15 12 9 6"/></svg>);
    case 'chevron-down':  return (<svg {...common}><polyline points="6 9 12 15 18 9"/></svg>);
    case 'external': return (<svg {...common}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/></svg>);
    case 'verified': return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="m12 1 2.5 2.6 3.6-.4.7 3.6 3.2 1.8-1.8 3.2.4 3.6-3.6.7-1.8 3.2-3.2-1.8L8.5 19.2 7.7 15.6 4.1 14.9l1.8-3.2-.4-3.6L9 6.2 9.7 2.6 12 1z" opacity=".25"/>
        <path d="M9 12l2 2 4-4" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>);
    case 'india':    return (<svg {...common}><path d="M2 7h20M2 12h20M2 17h20"/></svg>);
    case 'database': return (<svg {...common}><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v6c0 1.7 4 3 9 3s9-1.3 9-3V5M3 11v6c0 1.7 4 3 9 3s9-1.3 9-3v-6"/></svg>);
    case 'lightning':return (<svg {...common}><polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/></svg>);
    case 'refresh':  return (<svg {...common}><path d="M21 12a9 9 0 1 1-3-6.7M21 3v6h-6"/></svg>);
    case 'rocket':   return (<svg {...common}><path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.9.7-2.2 0-3-.8-.7-2.1-.7-3 0zM12 15l-3-3a22 22 0 0 1 8-12 22 22 0 0 1 7 7 22 22 0 0 1-12 8zM9 12H4l5-5h4M15 15v5l5-5h-4"/></svg>);
    case 'pencil':   return (<svg {...common}><path d="m12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/></svg>);
    case 'trash':    return (<svg {...common}><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>);
    case 'send':     return (<svg {...common}><path d="m22 2-7 20-4-9-9-4z"/></svg>);
    default:         return (<svg {...common}><circle cx="12" cy="12" r="9"/></svg>);
  }
}

/* ── Stars (rating display) ─────────────────────────────── */
function Stars({ value = 0, size = 12 }) {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return (
    <span className="stars">
      {[0,1,2,3,4].map(i => {
        if (i < full) return <Icon key={i} name="star" size={size}/>;
        if (i === full && half) return <Icon key={i} name="star-half" size={size}/>;
        return <Icon key={i} name="star" size={size} style={{ opacity: .25 }}/>;
      })}
    </span>
  );
}

/* ── Format helpers ─────────────────────────────────────── */
function inr(n) {
  if (n === 0) return 'Free';
  return '₹' + n.toLocaleString('en-IN');
}
function compact(n) {
  if (n >= 10000000) return (n/10000000).toFixed(1).replace(/\.0$/, '') + 'Cr';
  if (n >= 100000)   return (n/100000).toFixed(1).replace(/\.0$/, '') + 'L';
  if (n >= 1000)     return (n/1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(n);
}

/* ── Badge color picker by label ────────────────────────── */
function badgeClass(label) {
  if (/free/i.test(label))         return 'badge green';
  if (/top|best/i.test(label))     return 'badge amber';
  if (/staff|enterprise/i.test(label)) return 'badge violet';
  if (/new/i.test(label))          return 'badge cyan';
  if (/crazy|premium/i.test(label))return 'badge pink';
  return 'badge cyan';
}

/* ── Vibrix monogram (topbar) ───────────────────────────── */
function VibrixMark({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ position: 'relative', zIndex: 2 }}>
      <path d="M5 5l5 12 2-4 2 4 5-12" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

/* ── Concentric ring SVG for the hero scope ─────────────── */
function ScopeRings({ accent = '#00d4ff' }) {
  return (
    <svg viewBox="0 0 200 200">
      <defs>
        <radialGradient id="rg" cx="50%" cy="50%" r="50%">
          <stop offset="0%"  stopColor={accent} stopOpacity="0.3"/>
          <stop offset="70%" stopColor={accent} stopOpacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="78" fill="url(#rg)"/>
      {/* outer dashed ring */}
      <g className="spin-cw">
        <circle cx="100" cy="100" r="92" fill="none" stroke={accent} strokeOpacity=".22" strokeWidth="1" strokeDasharray="3 6"/>
        <path d="M100 8 L104 2 L96 2 Z" fill={accent}/>
      </g>
      {/* mid arcs */}
      <g className="spin-ccw">
        <circle cx="100" cy="100" r="74" fill="none" stroke={accent} strokeOpacity=".15" strokeWidth="1"/>
        <path d="M100 26 a 74 74 0 0 1 74 74" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round"/>
        <circle cx="174" cy="100" r="3" fill={accent}/>
      </g>
      <g className="spin-cw" style={{ animationDuration: '14s' }}>
        <circle cx="100" cy="100" r="56" fill="none" stroke={accent} strokeOpacity=".35" strokeWidth="1" strokeDasharray="2 4"/>
        <path d="M100 44 a 56 56 0 0 0 -56 56" fill="none" stroke={accent} strokeWidth="1.5" strokeLinecap="round"/>
      </g>
      <circle cx="100" cy="100" r="38" fill="none" stroke={accent} strokeOpacity=".5" strokeWidth=".5"/>
      {/* tick marks around circle */}
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i * 15) * Math.PI / 180;
        const x1 = 100 + Math.cos(a) * 86, y1 = 100 + Math.sin(a) * 86;
        const x2 = 100 + Math.cos(a) * 90, y2 = 100 + Math.sin(a) * 90;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={accent} strokeOpacity={i % 3 === 0 ? .6 : .25} strokeWidth="1"/>;
      })}
    </svg>
  );
}

/* ── Sparkline (mini chart) ─────────────────────────────── */
function Sparkline({ data = [], color = '#00d4ff', width = 60, height = 24 }) {
  if (!data.length) return null;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const step = width / (data.length - 1);
  const pts = data.map((v, i) => `${(i * step).toFixed(1)},${(height - ((v - min) / range) * height).toFixed(1)}`).join(' ');
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"/>
      <circle cx={width} cy={height - ((data[data.length-1] - min) / range) * height} r="2" fill={color}/>
    </svg>
  );
}

/* expose to global scope for other Babel modules */
Object.assign(window, {
  VibrixIcon: Icon,
  VibrixStars: Stars,
  VibrixMark,
  VibrixScopeRings: ScopeRings,
  VibrixSparkline: Sparkline,
  vibrixInr: inr,
  vibrixCompact: compact,
  vibrixBadgeClass: badgeClass,
});
