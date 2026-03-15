import { useState, useCallback, useRef, useEffect } from "react";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=Space+Mono:wght@400;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%}
body{font-family:'DM Sans',sans-serif;background:#03060f;color:#cce4ff;-webkit-font-smoothing:antialiased;overflow-x:hidden}
::-webkit-scrollbar{width:4px;height:4px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:rgba(0,200,255,0.2);border-radius:4px}
.app-root{min-height:100vh;background:radial-gradient(ellipse 70% 40% at 50% -10%,rgba(0,120,220,0.18) 0%,transparent 65%),radial-gradient(ellipse 35% 35% at 92% 85%,rgba(0,220,255,0.07) 0%,transparent 55%),#03060f;position:relative}
.app-root::before{content:'';position:fixed;inset:0;pointer-events:none;z-index:0;background-image:linear-gradient(rgba(0,150,255,0.028) 1px,transparent 1px),linear-gradient(90deg,rgba(0,150,255,0.028) 1px,transparent 1px);background-size:52px 52px}
.gc{background:rgba(5,14,28,0.82);border:1px solid rgba(0,180,255,0.11);border-radius:18px;backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);position:relative;overflow:hidden;transition:border-color .25s,transform .2s,box-shadow .25s}
.gc::after{content:'';position:absolute;inset:0;border-radius:18px;background:linear-gradient(135deg,rgba(0,200,255,0.025) 0%,transparent 55%);pointer-events:none}
.gc.lift:hover{transform:translateY(-3px);border-color:rgba(0,200,255,0.26);box-shadow:0 10px 36px rgba(0,0,0,0.5)}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes spinR{to{transform:rotate(-360deg)}}
@keyframes pulseRing{0%,100%{box-shadow:0 0 0 0 rgba(0,210,255,0.35),0 0 14px rgba(0,210,255,0.25)}50%{box-shadow:0 0 0 6px rgba(0,210,255,0),0 0 28px rgba(0,210,255,0.5)}}
@keyframes toastIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes scanLine{0%{transform:translateY(-100%)}100%{transform:translateY(100vh)}}
.fu{animation:fadeUp .38s cubic-bezier(.16,1,.3,1) both}
.fu1{animation-delay:.05s}.fu2{animation-delay:.1s}.fu3{animation-delay:.15s}.fu4{animation-delay:.2s}
.fi{animation:fadeIn .3s ease both}
.spin-cw{animation:spin .9s linear infinite}
.spin-ccw{animation:spinR 1.4s linear infinite}
.pulse-ring{animation:pulseRing 2.6s ease-in-out infinite}
.float{animation:float 3.2s ease-in-out infinite}
.toast-in{animation:toastIn .3s cubic-bezier(.16,1,.3,1)}
.modal-ov{animation:fadeIn .2s ease}
.modal-panel{animation:fadeUp .32s cubic-bezier(.16,1,.3,1)}
.scan-wrap{pointer-events:none;position:fixed;inset:0;z-index:0;overflow:hidden}
.scan-line{position:absolute;left:0;right:0;height:180px;background:linear-gradient(to bottom,transparent 0%,rgba(0,180,255,0.018) 50%,transparent 100%);animation:scanLine 9s linear infinite}
.neon{color:#00d4ff;text-shadow:0 0 18px rgba(0,212,255,0.55)}
.inp{width:100%;background:rgba(0,160,255,0.045);border:1px solid rgba(0,180,255,0.2);border-radius:10px;padding:11px 14px;font-family:'DM Sans',sans-serif;font-size:13px;color:#cce4ff;outline:none;transition:border-color .2s,background .2s,box-shadow .2s}
.inp::placeholder{color:rgba(120,170,210,0.4)}
.inp:focus{border-color:#00d4ff;background:rgba(0,212,255,0.07);box-shadow:0 0 0 3px rgba(0,212,255,0.1)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;font-family:'DM Sans',sans-serif;font-weight:600;border:none;cursor:pointer;border-radius:10px;transition:all .2s;white-space:nowrap;position:relative;overflow:hidden;letter-spacing:0.2px}
.btn:active{transform:scale(0.96)}
.btn::before{content:'';position:absolute;inset:0;background:rgba(255,255,255,0);transition:background .2s}
.btn:hover::before{background:rgba(255,255,255,0.07)}
.tag-vip{background:rgba(130,80,255,0.14);color:#b48aff;border:1px solid rgba(130,80,255,0.28)}
.tag-active{background:rgba(0,240,130,0.1);color:#00f087;border:1px solid rgba(0,240,130,0.28)}
.tag-cold{background:rgba(80,120,165,0.14);color:#90b4d4;border:1px solid rgba(80,120,165,0.25)}
.chip{display:inline-flex;align-items:center;gap:5px;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:1px;padding:3px 9px;border-radius:20px;font-family:'Orbitron',monospace}
.chip-sent{background:rgba(0,240,130,0.1);color:#00f087;border:1px solid rgba(0,240,130,0.28)}
.chip-draft{background:rgba(80,120,165,0.12);color:#90b4d4;border:1px solid rgba(80,120,165,0.22)}
.chip-scheduled{background:rgba(255,170,60,0.1);color:#ffaa3c;border:1px solid rgba(255,170,60,0.28)}
.tr-hover{transition:background .13s}
.tr-hover:hover{background:rgba(0,180,255,0.04)}
.day-cell{min-height:96px;padding:10px 10px 8px;background:rgba(4,11,22,0.75);border:1px solid rgba(0,160,255,0.09);border-radius:13px;cursor:pointer;position:relative;overflow:hidden;transition:all .2s}
.day-cell:hover{border-color:rgba(0,210,255,0.38);background:rgba(0,100,200,0.12);transform:translateY(-2px);box-shadow:0 8px 22px rgba(0,0,0,0.4),0 0 14px rgba(0,210,255,0.1)}
.day-cell.today{border-color:rgba(0,210,255,0.44);background:rgba(0,80,180,0.14)}
.day-cell.hcamp{border-color:rgba(0,235,120,0.32)}
.day-cell.dim{opacity:.2;pointer-events:none}
.day-cell .hover-ai{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(2,6,14,0.78);opacity:0;transition:opacity .18s;border-radius:12px}
.day-cell:hover .hover-ai{opacity:1}
.pub-opt{background:rgba(4,11,22,0.8);border:1px solid rgba(0,180,255,0.12);border-radius:14px;padding:18px 15px;cursor:pointer;text-align:left;transition:all .2s}
.pub-opt:hover{border-color:rgba(0,212,255,0.35);background:rgba(0,100,200,0.1)}
.pub-opt.sel{border-color:#00d4ff;background:rgba(0,180,255,0.08);box-shadow:0 0 0 2px rgba(0,212,255,0.15)}
`;

const HOLIDAYS={"1-1":"🎆 New Year's Day","1-15":"🏅 MLK Jr. Day","2-2":"🦫 Groundhog Day","2-14":"❤️ Valentine's Day","2-17":"🇺🇸 Presidents Day","3-8":"🌸 Women's Day","3-17":"🍀 St. Patrick's Day","3-20":"🌱 First Day of Spring","4-1":"😂 April Fools","4-22":"🌍 Earth Day","5-5":"🌮 Cinco de Mayo","5-11":"👩‍👧 Mother's Day","5-26":"🪖 Memorial Day","6-15":"👨‍👧 Father's Day","6-19":"✊ Juneteenth","6-21":"☀️ Summer Solstice","7-4":"🎇 Independence Day","9-1":"👷 Labor Day","9-22":"🍂 First Day of Fall","10-31":"🎃 Halloween","11-11":"🎖️ Veterans Day","11-27":"🦃 Thanksgiving","11-28":"🛍️ Black Friday","12-1":"💻 Cyber Monday","12-21":"❄️ Winter Solstice","12-24":"🎄 Christmas Eve","12-25":"🎅 Christmas","12-31":"🥂 New Year's Eve"};
const getH=(m,d)=>HOLIDAYS[`${m+1}-${d}`];
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const WDAYS=["SUN","MON","TUE","WED","THU","FRI","SAT"];
const genId=()=>Math.random().toString(36).slice(2,9);
const CLIENTS=[{id:"1",name:"Sarah & James Wilson",email:"wilson@example.com",phone:"+1 555 010 1234",company:"Private",tag:"vip",addedAt:new Date().toISOString()},{id:"2",name:"Grand Meridian Events",email:"events@meridian.example.com",phone:"+1 555 020 5678",company:"Grand Meridian Hotel",tag:"active",addedAt:new Date().toISOString()},{id:"3",name:"Crystal Lake Catering",email:"hello@crystallake.example.com",phone:"+1 555 030 9012",company:"Crystal Lake Co.",tag:"active",addedAt:new Date().toISOString()},{id:"4",name:"Ritz Carlton Events",email:"banquets@ritz.example.com",phone:"+1 555 040 3456",company:"Ritz Carlton",tag:"vip",addedAt:new Date().toISOString()},{id:"5",name:"Blue Ocean Weddings",email:"info@blueocean.example.com",phone:"+1 555 050 7890",company:"Blue Ocean Events",tag:"cold",addedAt:new Date().toISOString()}];

function fallbackEmail(c){return`<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body style="margin:0;background:#06101e;font-family:'Helvetica Neue',sans-serif"><div style="max-width:800px;margin:24px auto;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 4px 40px rgba(0,0,0,0.6)"><div style="background:linear-gradient(160deg,#03060f,#040d1e 60%,#071428);padding:56px 44px;text-align:center;position:relative"><div style="position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,#00d4ff,transparent)"></div><div style="color:rgba(0,212,255,0.55);font-family:'Courier New',monospace;font-size:10px;letter-spacing:4px;text-transform:uppercase;margin-bottom:18px">ARCTIC ARTISTRY</div><h1 style="color:#fff;font-size:30px;font-weight:700;line-height:1.25;margin-bottom:12px">${c.headline||"Sculpted in Ice"}</h1><p style="color:rgba(200,230,255,0.5);font-size:15px;line-height:1.6">${c.subheadline||""}</p></div><div style="padding:44px;color:#1a2a40;font-size:15px;line-height:1.85">${(c.body||"").replace(/\n/g,"<br><br>")}</div><div style="text-align:center;padding:0 44px 44px"><a href="#" style="display:inline-block;background:linear-gradient(135deg,#00d4ff,#1a6ac9);color:#03060f;padding:16px 44px;border-radius:9px;text-decoration:none;font-weight:800;font-size:12px;letter-spacing:2.5px;text-transform:uppercase">${c.cta||"BOOK NOW"}</a></div><div style="background:#f7fbff;padding:22px 44px;text-align:center;font-size:11px;color:#9ab8cf;border-top:1px solid #e8f2f8">© ${new Date().getFullYear()} Arctic Artistry · <a href="#" style="color:#9ab8cf">Unsubscribe</a></div></div></body></html>`;}

// ── SVG Icons ──
function Ic({id,size=16,color="currentColor",style:sx={}}) {
  const s={width:size,height:size,display:"inline-block",flexShrink:0,verticalAlign:"middle",...sx};
  const p={
    dashboard:   <><rect x="3" y="3" width="8" height="8" rx="2" stroke={color} strokeWidth="1.5" fill="none"/><rect x="13" y="3" width="8" height="8" rx="2" stroke={color} strokeWidth="1.5" fill="none"/><rect x="3" y="13" width="8" height="8" rx="2" stroke={color} strokeWidth="1.5" fill="none"/><rect x="13" y="13" width="8" height="8" rx="2" stroke={color} strokeWidth="1.5" fill="none"/></>,
    calendar:    <><rect x="3" y="4" width="18" height="17" rx="2.5" stroke={color} strokeWidth="1.5" fill="none"/><path d="M16 2v4M8 2v4M3 9h18" stroke={color} strokeWidth="1.5" strokeLinecap="round"/><circle cx="8" cy="14" r="1" fill={color}/><circle cx="12" cy="14" r="1" fill={color}/><circle cx="16" cy="14" r="1" fill={color}/></>,
    campaigns:   <><path d="M4 5h16v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5z" stroke={color} strokeWidth="1.5" fill="none"/><path d="M4 5l8 7 8-7" stroke={color} strokeWidth="1.5" strokeLinecap="round"/><path d="M9 20h6M12 18v3" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></>,
    clients:     <><circle cx="9" cy="8" r="4" stroke={color} strokeWidth="1.5" fill="none"/><path d="M3 21c0-4 2.7-7 6-7h6c3.3 0 6 3 6 7" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/><path d="M17 5l2 2 4-4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></>,
    analytics:   <><path d="M3 20L9 13l4 4 8-9" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/><circle cx="9" cy="13" r="1.5" fill={color}/><circle cx="13" cy="17" r="1.5" fill={color}/><circle cx="21" cy="8" r="1.5" fill={color}/></>,
    templates:   <><rect x="3" y="3" width="18" height="18" rx="2" stroke={color} strokeWidth="1.5" fill="none"/><path d="M3 9h18M9 9v12" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></>,
    sparkle:     <><path d="M12 2l1.8 5.4L19 9l-5.2 1.6L12 16l-1.8-5.4L5 9l5.2-1.6z" stroke={color} strokeWidth="1.4" strokeLinejoin="round" fill="none"/><path d="M5.5 18l.7 2L8 20.8l-2 .7-.7 2-.7-2-2-.7 2-.7z" stroke={color} strokeWidth="1.1" strokeLinejoin="round" fill="none"/></>,
    key:         <><circle cx="8" cy="15" r="4" stroke={color} strokeWidth="1.5" fill="none"/><path d="M12 11l9-9M18 6l2 2M15 9l2 2" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></>,
    eye:         <><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" stroke={color} strokeWidth="1.5" fill="none"/><circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.5" fill="none"/></>,
    eyeoff:      <><path d="M17.94 17.94A10 10 0 0112 20c-7 0-11-8-11-8a18 18 0 015.06-5.94M9.9 4.24A9 9 0 0112 4c7 0 11 8 11 8a18 18 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/><line x1="1" y1="1" x2="23" y2="23" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></>,
    send:        <><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>,
    download:    <><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>,
    copy:        <><rect x="9" y="9" width="13" height="13" rx="2" stroke={color} strokeWidth="1.5" fill="none"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" stroke={color} strokeWidth="1.5" fill="none"/></>,
    trash:       <><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>,
    plus:        <><line x1="12" y1="4" x2="12" y2="20" stroke={color} strokeWidth="1.5" strokeLinecap="round"/><line x1="4" y1="12" x2="20" y2="12" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></>,
    upload:      <><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>,
    search:      <><circle cx="11" cy="11" r="7" stroke={color} strokeWidth="1.5" fill="none"/><path d="M21 21l-4.4-4.4" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></>,
    x:           <><line x1="18" y1="6" x2="6" y2="18" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></>,
    check:       <><polyline points="20 6 9 17 4 12" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>,
    chevR:       <><polyline points="9 18 15 12 9 6" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>,
    chevL:       <><polyline points="15 18 9 12 15 6" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>,
    trendUp:     <><polyline points="22 7 13.5 15.5 8.5 10.5 1 18" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/><polyline points="16 7 22 7 22 13" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>,
    bell:        <><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/></>,
    settings:    <><circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.5" fill="none"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" stroke={color} strokeWidth="1.5" fill="none"/></>,
    refresh:     <><polyline points="1 4 1 10 7 10" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/></>,
    image:       <><rect x="3" y="3" width="18" height="18" rx="2" stroke={color} strokeWidth="1.5" fill="none"/><circle cx="8.5" cy="8.5" r="1.5" fill={color}/><polyline points="21 15 16 10 5 21" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>,
    zap:         <><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>,
    users:       <><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/><circle cx="9" cy="7" r="4" stroke={color} strokeWidth="1.5" fill="none"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/></>,
    mail:        <><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke={color} strokeWidth="1.5" fill="none"/><polyline points="22 6 12 13 2 6" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/></>,
    barChart:    <><line x1="18" y1="20" x2="18" y2="10" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><line x1="12" y1="20" x2="12" y2="4" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><line x1="6" y1="20" x2="6" y2="14" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></>,
    cpu:         <><rect x="4" y="4" width="16" height="16" rx="2" stroke={color} strokeWidth="1.5" fill="none"/><rect x="9" y="9" width="6" height="6" stroke={color} strokeWidth="1.5" fill="none"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></>,
    warning:     <><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke={color} strokeWidth="1.5" fill="none"/><line x1="12" y1="9" x2="12" y2="13" stroke={color} strokeWidth="1.5" strokeLinecap="round"/><circle cx="12" cy="17" r="0.5" fill={color} stroke={color} strokeWidth="1.5"/></>,
    success:     <><path d="M22 11.08V12a10 10 0 11-5.93-9.14" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/><polyline points="22 4 12 14.01 9 11.01" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>,
    save:        <><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" stroke={color} strokeWidth="1.5" fill="none"/><polyline points="17 21 17 13 7 13 7 21" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/><polyline points="7 3 7 8 15 8" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/></>,
    star:        <><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>,
  };
  return <svg viewBox="0 0 24 24" style={s} fill="none">{p[id]||<circle cx="12" cy="12" r="8" stroke={color} strokeWidth="1.5" fill="none"/>}</svg>;
}

// ── Primitives ──
function Btn({children,onClick,v="ghost",size="md",disabled=false,sx={}}) {
  const sz=size==="sm"?{height:30,padding:"0 12px",fontSize:11,borderRadius:8,gap:5}:size==="lg"?{height:44,padding:"0 24px",fontSize:14,borderRadius:12,gap:8}:{height:36,padding:"0 16px",fontSize:12.5,borderRadius:10,gap:6};
  const vr={cyan:{background:"linear-gradient(135deg,#00d4ff,#009dcc)",color:"#030a14",fontWeight:700},ghost:{background:"rgba(255,255,255,0.05)",color:"#cce4ff",border:"1px solid rgba(0,180,255,0.18)"},outline:{background:"transparent",color:"#00d4ff",border:"1px solid rgba(0,210,255,0.38)"},muted:{background:"transparent",color:"#90b4d4",border:"1px solid rgba(80,130,180,0.25)"},danger:{background:"rgba(255,60,90,0.08)",color:"#ff5070",border:"1px solid rgba(255,60,90,0.28)"},green:{background:"linear-gradient(135deg,#00f087,#00b864)",color:"#030a14",fontWeight:700}};
  return <button onClick={onClick} disabled={disabled} className="btn" style={{...sz,...vr[v],opacity:disabled?0.38:1,cursor:disabled?"not-allowed":"pointer",...sx}}>{children}</button>;
}

function Lbl({children,icon}) {
  return <div style={{fontSize:9.5,fontWeight:700,letterSpacing:"2px",textTransform:"uppercase",color:"rgba(100,160,210,0.7)",marginBottom:7,display:"flex",alignItems:"center",gap:5,fontFamily:"'Orbitron',monospace"}}>{icon&&<Ic id={icon} size={10} color="rgba(100,160,210,0.7)"/>}{children}</div>;
}

function Field({label,value,onChange,placeholder="",type="text",rows,icon}) {
  return <div style={{marginBottom:14}}><Lbl icon={icon}>{label}</Lbl>{rows?<textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={rows} className="inp" style={{lineHeight:1.7,resize:"vertical"}}/>:<input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} className="inp"/>}</div>;
}

function Toast({message,type,onClose}) {
  useEffect(()=>{const t=setTimeout(onClose,4200);return()=>clearTimeout(t);},[]);
  const cfg={ok:{icon:"success",accent:"#00f087"},err:{icon:"warning",accent:"#ff5070"},ai:{icon:"sparkle",accent:"#00d4ff"}}[type]||{icon:"check",accent:"#00f087"};
  return <div className="toast-in" style={{display:"flex",alignItems:"center",gap:11,background:"rgba(4,11,22,0.96)",backdropFilter:"blur(20px)",border:`1px solid ${cfg.accent}44`,borderLeft:`3px solid ${cfg.accent}`,borderRadius:13,padding:"13px 16px",boxShadow:"0 16px 44px rgba(0,0,0,0.55)",maxWidth:330,minWidth:240}}><Ic id={cfg.icon} size={16} color={cfg.accent} style={{flexShrink:0}}/><span style={{flex:1,fontSize:13,color:"#cce4ff",lineHeight:1.45}}>{message}</span><button onClick={onClose} style={{background:"none",border:"none",color:"rgba(100,160,210,0.5)",cursor:"pointer",padding:2,display:"flex"}}><Ic id="x" size={13} color="rgba(100,160,210,0.5)"/></button></div>;
}

function ApiKeyBox({label,hint,value,onChange,accent}) {
  const [show,setShow]=useState(false);
  const ok=value.startsWith("sk-");
  return <div style={{display:"flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.035)",border:`1px solid ${ok?accent+"50":"rgba(0,170,255,0.14)"}`,borderRadius:11,padding:"6px 11px 6px 10px",transition:"all .3s",boxShadow:ok?`0 0 12px ${accent}22`:"none"}}><div style={{position:"relative",flexShrink:0}}><Ic id="key" size={14} color={ok?accent:"rgba(100,160,210,0.45)"}/><div style={{position:"absolute",top:-3,right:-3,width:7,height:7,borderRadius:"50%",background:ok?accent:"rgba(100,160,210,0.2)",boxShadow:ok?`0 0 7px ${accent}`:"none",border:"1.5px solid #03060f",transition:"all .3s"}}/></div><div style={{flexShrink:0,lineHeight:1.2}}><div style={{fontSize:8.5,fontWeight:700,letterSpacing:"1.5px",textTransform:"uppercase",color:ok?accent:"rgba(100,160,210,0.55)",fontFamily:"'Orbitron',monospace"}}>{label}</div><div style={{fontSize:7.5,color:"rgba(100,160,210,0.38)",marginTop:1}}>{hint}</div></div><div style={{width:1,height:20,background:"rgba(255,255,255,0.07)",flexShrink:0}}/><input type={show?"text":"password"} value={value} onChange={e=>onChange(e.target.value)} placeholder="sk-ant-..." style={{background:"none",border:"none",outline:"none",color:"rgba(200,230,255,0.8)",fontSize:11,width:118,fontFamily:"'Space Mono',monospace"}}/><button onClick={()=>setShow(!show)} style={{background:"none",border:"none",color:"rgba(100,160,210,0.4)",cursor:"pointer",padding:0,display:"flex",flexShrink:0}}><Ic id={show?"eyeoff":"eye"} size={13} color="rgba(100,160,210,0.4)"/></button></div>;
}

// ── Top Nav ──
const TABS=[{id:"dashboard",icon:"dashboard",label:"Dashboard"},{id:"calendar",icon:"calendar",label:"Calendar"},{id:"campaigns",icon:"campaigns",label:"Campaigns"},{id:"clients",icon:"clients",label:"Clients"},{id:"analytics",icon:"analytics",label:"Analytics"},{id:"templates",icon:"templates",label:"Templates"}];

function TopNav({tab,setTab}) {
  return <nav style={{position:"sticky",top:0,zIndex:200,height:60,background:"rgba(2,6,14,0.94)",backdropFilter:"blur(28px)",WebkitBackdropFilter:"blur(28px)",borderBottom:"1px solid rgba(0,170,255,0.1)",display:"flex",alignItems:"center",padding:"0 18px",gap:0}}>
    <div style={{display:"flex",alignItems:"center",gap:10,marginRight:24,flexShrink:0}}>
      <div className="pulse-ring" style={{width:36,height:36,borderRadius:10,flexShrink:0,background:"linear-gradient(135deg,#00d4ff,#0072c6)",display:"flex",alignItems:"center",justifyContent:"center"}}>
        <span style={{fontFamily:"'Orbitron',monospace",fontWeight:900,fontSize:12,color:"#030a14",letterSpacing:"-0.5px"}}>CE</span>
      </div>
      <div>
        <div style={{fontFamily:"'Orbitron',monospace",fontWeight:800,fontSize:13,color:"#e8f4ff",letterSpacing:"1.5px",lineHeight:1.1}}>CYNX <span className="neon">ENGAGE</span></div>
        <div style={{fontSize:8,color:"rgba(100,160,210,0.45)",letterSpacing:"2px",textTransform:"uppercase",marginTop:2}}>AI MARKETING PLATFORM</div>
      </div>
    </div>
    <div style={{width:1,height:30,background:"rgba(0,170,255,0.12)",marginRight:20,flexShrink:0}}/>
    <div style={{display:"flex",alignItems:"stretch",height:"100%"}}>
      {TABS.map(t=>{const on=tab===t.id;return <button key={t.id} onClick={()=>setTab(t.id)} style={{height:"100%",display:"flex",alignItems:"center",gap:7,padding:"0 13px",background:"none",border:"none",borderBottom:`2px solid ${on?"#00d4ff":"transparent"}`,borderTop:"2px solid transparent",cursor:"pointer",transition:"all .2s",position:"relative"}}>
        <Ic id={t.icon} size={14} color={on?"#00d4ff":"rgba(100,160,210,0.45)"}/>
        <span style={{fontSize:10.5,fontWeight:on?700:500,letterSpacing:"0.8px",textTransform:"uppercase",color:on?"#e8f4ff":"rgba(100,160,210,0.45)",fontFamily:"'DM Sans',sans-serif",transition:"color .2s"}}>{t.label}</span>
        {on&&<div style={{position:"absolute",bottom:-1,left:"50%",transform:"translateX(-50%)",width:5,height:5,borderRadius:"50%",background:"#00d4ff",boxShadow:"0 0 9px #00d4ff"}}/>}
      </button>;})}
    </div>
    <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:7}}>
      {["bell","settings"].map(b=><button key={b} style={{width:34,height:34,borderRadius:9,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(0,170,255,0.12)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",transition:"all .2s"}} onMouseOver={e=>e.currentTarget.style.borderColor="rgba(0,212,255,0.32)"} onMouseOut={e=>e.currentTarget.style.borderColor="rgba(0,170,255,0.12)"}><Ic id={b} size={15} color="rgba(100,160,210,0.5)"/></button>)}
    </div>
  </nav>;
}

// ── Stat Card ──
function StatCard({label,value,change,icon,color,delay=0}) {
  return <div className="gc lift fu" style={{padding:22,animationDelay:`${delay}s`}}>
    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:14}}>
      <div style={{width:40,height:40,borderRadius:11,background:`${color}14`,border:`1px solid ${color}28`,display:"flex",alignItems:"center",justifyContent:"center"}}><Ic id={icon} size={18} color={color}/></div>
      <div style={{display:"flex",alignItems:"center",gap:4,fontSize:11,fontWeight:700,color:change>=0?"#00f087":"#ff5070",background:change>=0?"rgba(0,240,130,0.07)":"rgba(255,80,110,0.07)",border:`1px solid ${change>=0?"rgba(0,240,130,0.2)":"rgba(255,80,110,0.2)"}`,borderRadius:20,padding:"2px 8px"}}>
        <Ic id="trendUp" size={10} color={change>=0?"#00f087":"#ff5070"}/>{Math.abs(change)}%
      </div>
    </div>
    <div style={{fontFamily:"'Orbitron',monospace",fontSize:28,fontWeight:700,color:"#e8f4ff",lineHeight:1,marginBottom:6}}>{value}</div>
    <div style={{fontSize:11,color:"rgba(100,160,210,0.6)",fontWeight:500}}>{label}</div>
    <div style={{position:"absolute",bottom:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${color}40,transparent)`,borderRadius:"0 0 18px 18px"}}/>
  </div>;
}

// ── Dashboard ──
function Dashboard({campaigns,clients,setTab}) {
  const now=new Date(),list=Object.values(campaigns),sent=list.filter(c=>c.status==="sent"),drafts=list.filter(c=>c.status==="draft"),totalSent=sent.reduce((a,c)=>a+(c.sentTo||0),0),avgOpen=sent.length>0?Math.round(sent.reduce((a,c)=>a+(c.openRate||28),0)/sent.length):0;
  const hr=now.getHours(),greeting=hr<12?"MORNING":hr<17?"AFTERNOON":"EVENING";
  const upcoming=[];for(let i=1;i<=30;i++){const d=new Date(now);d.setDate(d.getDate()+i);const h=getH(d.getMonth(),d.getDate());if(h)upcoming.push({day:d.getDate(),month:d.getMonth(),holiday:h,daysAway:i});}
  return <div style={{padding:"28px 22px",maxWidth:1280,margin:"0 auto",position:"relative",zIndex:1}}>
    <div className="fu" style={{marginBottom:26,display:"flex",alignItems:"flex-end",justifyContent:"space-between"}}>
      <div>
        <div style={{fontSize:9,fontWeight:700,letterSpacing:"3px",color:"rgba(100,160,210,0.45)",marginBottom:6,fontFamily:"'Orbitron',monospace"}}>GOOD {greeting}</div>
        <h1 style={{fontFamily:"'Orbitron',monospace",fontSize:24,fontWeight:800,color:"#e8f4ff",letterSpacing:"0.5px",lineHeight:1}}>COMMAND <span className="neon">CENTER</span></h1>
        <p style={{fontSize:13,color:"rgba(140,190,230,0.65)",marginTop:7}}>{now.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}{getH(now.getMonth(),now.getDate())&&<span style={{color:"#00d4ff",fontWeight:600,marginLeft:8}}>· {getH(now.getMonth(),now.getDate())}</span>}</p>
      </div>
      <Btn v="cyan" onClick={()=>setTab("calendar")} size="lg"><Ic id="sparkle" size={16} color="#030a14"/>Generate Campaign</Btn>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:13,marginBottom:20}}>
      <StatCard label="Total Clients" value={clients.length} change={12} icon="users" color="#00d4ff" delay={0}/>
      <StatCard label="Campaigns Sent" value={sent.length} change={8} icon="send" color="#00ffcc" delay={0.05}/>
      <StatCard label="Emails Delivered" value={totalSent.toLocaleString()} change={23} icon="mail" color="#00f087" delay={0.1}/>
      <StatCard label="Avg. Open Rate" value={`${avgOpen}%`} change={5} icon="barChart" color="#ffaa3c" delay={0.15}/>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:13}}>
      {/* Holidays */}
      <div className="gc fu fu2" style={{padding:22}}>
        <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:16}}>
          <div style={{width:30,height:30,borderRadius:9,background:"rgba(0,212,255,0.1)",border:"1px solid rgba(0,212,255,0.18)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic id="calendar" size={15} color="#00d4ff"/></div>
          <div><div style={{fontFamily:"'Orbitron',monospace",fontSize:10,fontWeight:700,color:"#e8f4ff",letterSpacing:"1px"}}>UPCOMING HOLIDAYS</div><div style={{fontSize:10,color:"rgba(100,160,210,0.45)",marginTop:1}}>Next 30 days</div></div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:5}}>
          {upcoming.slice(0,5).map(h=><div key={`${h.month}-${h.day}`} onClick={()=>setTab("calendar")} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"9px 11px",borderRadius:10,background:"rgba(0,150,255,0.04)",border:"1px solid rgba(0,150,255,0.09)",cursor:"pointer",transition:"all .15s"}} onMouseOver={e=>e.currentTarget.style.background="rgba(0,150,255,0.09)"} onMouseOut={e=>e.currentTarget.style.background="rgba(0,150,255,0.04)"}>
            <div><div style={{fontSize:12,fontWeight:600,color:"#cce4ff"}}>{h.holiday}</div><div style={{fontSize:10,color:"rgba(100,160,210,0.45)",marginTop:1}}>{MONTHS[h.month]} {h.day}</div></div>
            <div style={{fontSize:9,fontWeight:800,fontFamily:"'Orbitron',monospace",padding:"3px 8px",borderRadius:6,background:h.daysAway<=7?"rgba(255,80,90,0.12)":h.daysAway<=14?"rgba(255,170,60,0.1)":"rgba(0,212,255,0.08)",color:h.daysAway<=7?"#ff6070":h.daysAway<=14?"#ffaa3c":"#00d4ff",border:`1px solid ${h.daysAway<=7?"rgba(255,80,90,0.22)":h.daysAway<=14?"rgba(255,170,60,0.22)":"rgba(0,212,255,0.2)"}`}}>{h.daysAway}D</div>
          </div>)}
        </div>
        <button onClick={()=>setTab("calendar")} style={{marginTop:13,width:"100%",background:"none",border:"1px solid rgba(0,170,255,0.12)",borderRadius:8,color:"#00d4ff",fontSize:11,fontWeight:600,cursor:"pointer",padding:"8px 0",transition:"all .2s",fontFamily:"'DM Sans',sans-serif"}} onMouseOver={e=>e.currentTarget.style.borderColor="rgba(0,212,255,0.32)"} onMouseOut={e=>e.currentTarget.style.borderColor="rgba(0,170,255,0.12)"}>View Calendar →</button>
      </div>
      {/* Recent campaigns */}
      <div className="gc fu fu3" style={{padding:22}}>
        <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:16}}>
          <div style={{width:30,height:30,borderRadius:9,background:"rgba(0,255,204,0.08)",border:"1px solid rgba(0,255,204,0.18)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic id="mail" size={15} color="#00ffcc"/></div>
          <div><div style={{fontFamily:"'Orbitron',monospace",fontSize:10,fontWeight:700,color:"#e8f4ff",letterSpacing:"1px"}}>RECENT CAMPAIGNS</div><div style={{fontSize:10,color:"rgba(100,160,210,0.45)",marginTop:1}}>{list.length} total</div></div>
        </div>
        {list.length===0?<div style={{textAlign:"center",padding:"28px 0"}}><Ic id="mail" size={36} color="rgba(100,160,210,0.18)" style={{margin:"0 auto 10px",display:"block"}}/><div style={{fontSize:12,color:"rgba(100,160,210,0.45)"}}>No campaigns yet</div><button onClick={()=>setTab("calendar")} style={{marginTop:7,background:"none",border:"none",color:"#00d4ff",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>Generate your first →</button></div>
        :list.slice(-5).reverse().map(c=><div key={c.id} style={{display:"flex",alignItems:"center",gap:9,padding:"9px 0",borderBottom:"1px solid rgba(0,150,255,0.06)"}}>
          <div style={{width:7,height:7,borderRadius:"50%",flexShrink:0,background:c.status==="sent"?"#00f087":c.status==="scheduled"?"#ffaa3c":"rgba(100,160,210,0.35)",boxShadow:c.status==="sent"?"0 0 6px #00f087":""}}/>
          <div style={{flex:1,minWidth:0}}><div style={{fontSize:12,fontWeight:600,color:"#cce4ff",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.subject||"Untitled"}</div><div style={{fontSize:10,color:"rgba(100,160,210,0.45)",marginTop:1,fontFamily:"'Space Mono',monospace"}}>{c.date}</div></div>
          {c.openRate&&<div style={{fontSize:10,fontWeight:700,color:"#00d4ff",fontFamily:"'Orbitron',monospace"}}>{c.openRate}%</div>}
        </div>)}
        <button onClick={()=>setTab("campaigns")} style={{marginTop:13,width:"100%",background:"none",border:"1px solid rgba(0,170,255,0.12)",borderRadius:8,color:"#00ffcc",fontSize:11,fontWeight:600,cursor:"pointer",padding:"8px 0",transition:"all .2s",fontFamily:"'DM Sans',sans-serif"}} onMouseOver={e=>e.currentTarget.style.borderColor="rgba(0,255,204,0.32)"} onMouseOut={e=>e.currentTarget.style.borderColor="rgba(0,170,255,0.12)"}>View All →</button>
      </div>
      {/* Quick actions */}
      <div className="gc fu fu4" style={{padding:22}}>
        <div style={{fontFamily:"'Orbitron',monospace",fontSize:10,fontWeight:700,color:"#e8f4ff",letterSpacing:"1px",marginBottom:16}}>QUICK ACTIONS</div>
        <div style={{display:"flex",flexDirection:"column",gap:6}}>
          {[{label:"Generate AI Campaign",sub:"Create email for any date",icon:"sparkle",color:"#00d4ff",tab:"calendar"},{label:"Import Clients",sub:"Upload a CSV list",icon:"upload",color:"#00ffcc",tab:"clients"},{label:"Browse Templates",sub:"Pre-built frameworks",icon:"templates",color:"#9b72ff",tab:"templates"},{label:"View Analytics",sub:"Track performance",icon:"analytics",color:"#00f087",tab:"analytics"}].map(a=><button key={a.tab} onClick={()=>setTab(a.tab)} style={{display:"flex",alignItems:"center",gap:11,padding:"10px 12px",borderRadius:11,background:"rgba(0,150,255,0.03)",border:"1px solid rgba(0,150,255,0.09)",cursor:"pointer",transition:"all .2s",textAlign:"left",width:"100%",fontFamily:"'DM Sans',sans-serif"}} onMouseOver={e=>{e.currentTarget.style.background="rgba(0,150,255,0.08)";e.currentTarget.style.borderColor="rgba(0,150,255,0.18)";}} onMouseOut={e=>{e.currentTarget.style.background="rgba(0,150,255,0.03)";e.currentTarget.style.borderColor="rgba(0,150,255,0.09)";}}>
            <div style={{width:34,height:34,borderRadius:10,background:`${a.color}12`,border:`1px solid ${a.color}22`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic id={a.icon} size={16} color={a.color}/></div>
            <div style={{flex:1}}><div style={{fontSize:12,fontWeight:700,color:"#cce4ff"}}>{a.label}</div><div style={{fontSize:10,color:"rgba(100,160,210,0.45)",marginTop:1}}>{a.sub}</div></div>
            <Ic id="chevR" size={13} color="rgba(100,160,210,0.3)"/>
          </button>)}
        </div>
        {drafts.length>0&&<div style={{marginTop:12,padding:"10px 12px",borderRadius:10,background:"rgba(255,170,60,0.06)",border:"1px solid rgba(255,170,60,0.2)",display:"flex",alignItems:"center",gap:8}}><Ic id="warning" size={14} color="#ffaa3c"/><div><div style={{fontSize:11,fontWeight:700,color:"#ffaa3c"}}>{drafts.length} unpublished draft{drafts.length>1?"s":""}</div><div style={{fontSize:10,color:"rgba(100,160,210,0.45)",marginTop:1}}>Head to Campaigns to publish</div></div></div>}
      </div>
    </div>
  </div>;
}

// ── Calendar ──
function CalendarPage({campaigns,onOpenDay}) {
  const now=new Date(),[month,setMonth]=useState(now.getMonth()),[year,setYear]=useState(now.getFullYear());
  const firstDay=new Date(year,month,1).getDay(),dim=new Date(year,month+1,0).getDate(),prevDim=new Date(year,month,0).getDate(),total=Math.ceil((firstDay+dim)/7)*7;
  const shift=d=>{let m=month+d,y=year;if(m>11){m=0;y++}if(m<0){m=11;y--}setMonth(m);setYear(y);};
  const hCount=Array.from({length:dim},(_,i)=>i+1).filter(d=>getH(month,d)).length;
  return <div style={{padding:"28px 22px",maxWidth:1280,margin:"0 auto",position:"relative",zIndex:1}}>
    <div className="fu" style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",marginBottom:22}}>
      <div>
        <div style={{fontSize:9,letterSpacing:"3px",color:"rgba(100,160,210,0.45)",marginBottom:6,fontFamily:"'Orbitron',monospace",fontWeight:700}}>MARKETING CALENDAR</div>
        <h1 style={{fontFamily:"'Orbitron',monospace",fontSize:22,fontWeight:800,color:"#e8f4ff",letterSpacing:"0.5px"}}>{MONTHS[month].toUpperCase()} <span className="neon">{year}</span></h1>
        <p style={{fontSize:12,color:"rgba(100,160,210,0.45)",marginTop:4}}>{hCount} holiday{hCount!==1?"s":""} this month · Click any day to generate an AI campaign</p>
      </div>
      <div style={{display:"flex",gap:8,alignItems:"center"}}>
        <button onClick={()=>{setMonth(now.getMonth());setYear(now.getFullYear());}} style={{height:34,padding:"0 14px",borderRadius:9,background:"rgba(0,212,255,0.09)",color:"#00d4ff",border:"1px solid rgba(0,212,255,0.28)",fontSize:9,fontWeight:700,cursor:"pointer",letterSpacing:"1.5px",textTransform:"uppercase",fontFamily:"'Orbitron',monospace",transition:"all .2s"}} onMouseOver={e=>e.currentTarget.style.background="rgba(0,212,255,0.17)"} onMouseOut={e=>e.currentTarget.style.background="rgba(0,212,255,0.09)"}>TODAY</button>
        {[{id:"chevL",fn:()=>shift(-1)},{id:"chevR",fn:()=>shift(1)}].map(b=><button key={b.id} onClick={b.fn} style={{width:34,height:34,borderRadius:9,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(0,170,255,0.14)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",transition:"all .2s"}} onMouseOver={e=>e.currentTarget.style.borderColor="rgba(0,212,255,0.38)"} onMouseOut={e=>e.currentTarget.style.borderColor="rgba(0,170,255,0.14)"}><Ic id={b.id} size={16} color="rgba(140,190,230,0.7)"/></button>)}
      </div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:5,marginBottom:5}}>
      {WDAYS.map(d=><div key={d} style={{textAlign:"center",fontSize:9,fontWeight:700,letterSpacing:"2.5px",color:"rgba(100,160,210,0.38)",padding:"6px 0",fontFamily:"'Orbitron',monospace"}}>{d}</div>)}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:5}}>
      {Array.from({length:firstDay},(_,i)=><div key={`p${i}`} className="day-cell dim"><div style={{fontSize:13,fontWeight:600,color:"rgba(100,160,210,0.3)"}}>{prevDim-firstDay+i+1}</div></div>)}
      {Array.from({length:dim},(_,i)=>{const day=i+1,isToday=now.getDate()===day&&now.getMonth()===month&&now.getFullYear()===year,h=getH(month,day),camp=campaigns[`${year}-${month}-${day}`];return <div key={day} onClick={()=>onOpenDay(day,month,year)} className={`day-cell${isToday?" today":""}${camp?" hcamp":""}`}>
        {(isToday||camp)&&<div style={{position:"absolute",top:0,left:0,right:0,height:2,borderRadius:"13px 13px 0 0",background:isToday?"linear-gradient(90deg,#0072c6,#00d4ff)":"linear-gradient(90deg,#00956e,#00f087)"}}/>}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:5}}>
          <span style={{fontSize:14,fontWeight:700,color:isToday?"#00d4ff":"#e8f4ff",fontFamily:"'Orbitron',monospace"}}>{day}</span>
          {isToday&&<span style={{fontSize:6.5,fontWeight:800,letterSpacing:"1px",color:"#00d4ff",background:"rgba(0,212,255,0.12)",border:"1px solid rgba(0,212,255,0.28)",padding:"1px 5px",borderRadius:4,fontFamily:"'Orbitron',monospace"}}>NOW</span>}
        </div>
        {h&&<div style={{fontSize:8.5,fontWeight:600,color:"rgba(0,210,255,0.8)",background:"rgba(0,170,255,0.07)",border:"1px solid rgba(0,170,255,0.14)",borderRadius:5,padding:"3px 6px",marginBottom:4,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",lineHeight:1.3}}>{h}</div>}
        {camp&&<div style={{display:"flex",alignItems:"center",gap:4,fontSize:8,fontWeight:700,color:"#00f087",textTransform:"uppercase",letterSpacing:"0.8px",fontFamily:"'Orbitron',monospace"}}><Ic id="check" size={9} color="#00f087"/>{camp.status}</div>}
        <div className="hover-ai"><div style={{display:"flex",alignItems:"center",gap:5,background:"linear-gradient(135deg,#00d4ff,#0072c6)",borderRadius:8,padding:"5px 11px",fontSize:8.5,fontWeight:800,color:"#030a14",letterSpacing:"1px",fontFamily:"'Orbitron',monospace"}}><Ic id="sparkle" size={10} color="#030a14"/> AI GENERATE</div></div>
      </div>;})}
      {Array.from({length:total-firstDay-dim},(_,i)=><div key={`n${i}`} className="day-cell dim"><div style={{fontSize:13,fontWeight:600,color:"rgba(100,160,210,0.3)"}}>{i+1}</div></div>)}
    </div>
  </div>;
}

// ── Campaign Modal ──
const GOALS=["Showcase seasonal ice sculptures","Promote event bookings","Holiday special offer / discount","New design collection reveal","Customer appreciation","Announce upcoming availability"];
const TONES=["Luxury & Elegant","Exciting & Energetic","Professional","Friendly & Warm","Bold & Dramatic"];

function CampaignModal({day,month,year,clients,existing,onSave,onClose,toast}) {
  const holiday=getH(month,day),dateStr=`${MONTHS[month]} ${day}, ${year}`;
  const [step,setStep]=useState(existing?"review":"brief"),[campaign,setCampaign]=useState(existing||null),[loadStep,setLoadStep]=useState(""),[pubMode,setPubMode]=useState(null),[genImgLoading,setGenImgLoading]=useState(false);
  const [brief,setBrief]=useState({businessName:"Arctic Artistry Ice Sculptures",tone:TONES[0],goal:GOALS[0],offer:"",notes:""});
  const upd=(k,v)=>setBrief(b=>({...b,[k]:v})),updC=(k,v)=>setCampaign(c=>c?{...c,[k]:v}:c);

  const runGenerate=async()=>{
    setStep("generating");
    const ls=["Analyzing campaign brief...","Writing subject & preheader...","Crafting body copy...","Building HTML template...","Generating image prompt...","Finalizing..."];
    let si=0;setLoadStep(ls[0]);const iv=setInterval(()=>{si=(si+1)%ls.length;setLoadStep(ls[si]);},1700);
    const prompt=`You are a world-class email marketer for a luxury ice sculpture business.\nBusiness: ${brief.businessName}\nDate: ${dateStr}\n${holiday?`Holiday: ${holiday}`:""}\nGoal: ${brief.goal}\nTone: ${brief.tone}\n${brief.offer?`Offer: ${brief.offer}`:""}\n${brief.notes?`Notes: ${brief.notes}`:""}\nReturn ONLY valid JSON no markdown:\n{"subject":"under 65 chars","preheader":"under 90 chars","headline":"4-7 words","subheadline":"subtitle","body":"3 paragraphs separated by \\n\\n","cta":"2-4 words","imagePrompt":"DALL-E 3 luxury ice sculpture prompt","htmlEmail":"complete standalone HTML inline CSS max-width 620px dark navy header hero CTA footer"}`;
    try {
      const res=await fetch("/api/openai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"gpt-4o",max_tokens:5000,messages:[{role:"user",content:prompt}]})});
      clearInterval(iv);const data=await res.json();
      if(data.error)throw new Error(data.error.message);
      let raw=data.choices[0].message.content.replace(/```json|```/g,"").trim();const m=raw.match(/\{[\s\S]*\}/);if(!m)throw new Error("Parse error");
      const parsed=JSON.parse(m[0]);
      const nc={id:genId(),status:"draft",date:dateStr,holiday:holiday||undefined,openRate:Math.round(22+Math.random()*18),clickRate:Math.round(5+Math.random()*8),...parsed};
      setCampaign(nc);onSave(nc);setStep("review");toast("Campaign generated!","ai");
    } catch(err){clearInterval(iv);toast("Failed: "+err.message,"err");setStep("brief");}
  };

  const genImage=async()=>{
    if(!campaign)return;
    setGenImgLoading(true);
    const p=`Create a compact SVG viewBox="0 0 600 280" of a breathtaking ice sculpture at a luxury gala. Deep navy #03060f, crystal whites, neon cyan #00d4ff. Geometric crystal facets, radial glows, sparkle points. No text. Return ONLY SVG starting with <svg`;
    try {
      const res=await fetch("/api/gemini",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:p}]}]})});
      const data=await res.json();if(data.error)throw new Error(data.error.message);
      let svg=data.candidates[0].content.parts[0].text.trim();if(!svg.startsWith("<svg")){const m=svg.match(/<svg[\s\S]*<\/svg>/);svg=m?m[0]:"";}
      if(svg){const blob=new Blob([svg],{type:"image/svg+xml"});const url=URL.createObjectURL(blob);setCampaign({...campaign,imageSvg:url});onSave({...campaign,imageSvg:url});toast("Image generated!","ai");}
    } catch(err){toast("Image failed: "+err.message,"err");}
    setGenImgLoading(false);
  };

  const execPublish=()=>{
    if(!campaign||!pubMode){toast("Select a publish method","err");return;}
    const html=campaign.htmlEmail||fallbackEmail(campaign);
    if(pubMode==="download"){const blob=new Blob([html],{type:"text/html"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`cynx-${campaign.id}.html`;a.click();}
    else if(pubMode==="copy"){navigator.clipboard.writeText(html);}
    else if(pubMode==="clients"){
      const sel=clients.filter((_,i)=>{const el=document.getElementById(`ck${i}`);return el&&el.checked;});
      if(!sel.length){toast("Select at least one client","err");return;}
      const nc={...campaign,status:"sent",sentTo:sel.length,sentAt:new Date().toISOString()};setCampaign(nc);onSave(nc);
      window.location.href=`mailto:?bcc=${encodeURIComponent(sel.map(c=>c.email).join(","))}&subject=${encodeURIComponent(campaign.subject||"")}&body=${encodeURIComponent(`${campaign.headline}\n\n${campaign.body}\n\n${campaign.cta}`)}`;
    }
    setStep("success");toast(pubMode==="copy"?"Copied!":"Published!","ok");
  };

  const si={brief:0,generating:0,review:1,publish:2,success:2}[step]||0;
  const STEPS=[{label:"Brief"},{label:"Review"},{label:"Publish"}];

  return <div className="modal-ov" style={{position:"fixed",inset:0,background:"rgba(1,4,10,0.88)",backdropFilter:"blur(22px)",zIndex:500,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
    <div className="gc modal-panel" style={{width:"100%",maxWidth:1050,maxHeight:"91vh",display:"flex",flexDirection:"column",borderRadius:22,border:"1px solid rgba(0,180,255,0.2)"}}>
      {/* Header */}
      <div style={{padding:"18px 22px",borderBottom:"1px solid rgba(0,170,255,0.1)",display:"flex",alignItems:"center",gap:14,flexShrink:0}}>
        <div style={{flex:1}}>
          <div style={{fontSize:8.5,letterSpacing:"2.5px",color:"rgba(100,160,210,0.45)",fontFamily:"'Orbitron',monospace",fontWeight:700,marginBottom:4}}>AI CAMPAIGN GENERATOR</div>
          <div style={{fontFamily:"'Orbitron',monospace",fontSize:15,fontWeight:700,color:"#e8f4ff",letterSpacing:"0.5px"}}>{dateStr.toUpperCase()}</div>
          {holiday&&<div style={{fontSize:11,color:"#00d4ff",fontWeight:600,marginTop:2}}>{holiday}</div>}
        </div>
        {step!=="success"&&<div style={{display:"flex",alignItems:"center",gap:0,background:"rgba(0,160,255,0.05)",border:"1px solid rgba(0,160,255,0.1)",borderRadius:12,padding:"4px",flexShrink:0}}>
          {STEPS.map((s,i)=><div key={s.label} style={{display:"flex",alignItems:"center"}}>
            <div style={{display:"flex",alignItems:"center",gap:7,padding:"7px 13px",borderRadius:9,background:i===si?"rgba(0,212,255,0.1)":"transparent",border:i===si?"1px solid rgba(0,212,255,0.22)":"1px solid transparent",transition:"all .3s"}}>
              <div style={{width:19,height:19,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,background:i<si?"#00d4ff":i===si?"rgba(0,212,255,0.15)":"rgba(0,160,255,0.08)",border:i<si?"none":i===si?"1px solid rgba(0,212,255,0.45)":"1px solid rgba(0,160,255,0.2)"}}>
                {i<si?<Ic id="check" size={10} color="#030a14"/>:<span style={{fontSize:9,fontWeight:800,color:i===si?"#00d4ff":"rgba(100,160,210,0.4)",fontFamily:"'Orbitron',monospace"}}>{i+1}</span>}
              </div>
              <span style={{fontSize:9.5,fontWeight:700,letterSpacing:"0.8px",textTransform:"uppercase",color:i===si?"#e8f4ff":i<si?"#00d4ff":"rgba(100,160,210,0.4)",fontFamily:"'Orbitron',monospace"}}>{s.label}</span>
            </div>
            {i<2&&<div style={{width:18,height:1,background:i<si?"rgba(0,212,255,0.4)":"rgba(0,160,255,0.1)",margin:"0 2px",transition:"background .4s"}}/>}
          </div>)}
        </div>}
        <button onClick={onClose} style={{width:32,height:32,borderRadius:8,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(0,170,255,0.14)",color:"rgba(100,160,210,0.5)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .2s",flexShrink:0}} onMouseOver={e=>e.currentTarget.style.borderColor="rgba(255,60,90,0.4)"} onMouseOut={e=>e.currentTarget.style.borderColor="rgba(0,170,255,0.14)"}><Ic id="x" size={14} color="rgba(100,160,210,0.5)"/></button>
      </div>
      {/* Body */}
      <div style={{flex:1,overflowY:"auto",padding:"22px"}}>
        {step==="brief"&&<div>
          {holiday&&<div style={{display:"flex",alignItems:"center",gap:12,padding:"13px 16px",borderRadius:12,background:"rgba(0,212,255,0.04)",border:"1px solid rgba(0,212,255,0.17)",marginBottom:18}}>
            <div style={{width:38,height:38,borderRadius:10,background:"rgba(0,212,255,0.1)",border:"1px solid rgba(0,212,255,0.24)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>{holiday.split(" ")[0]}</div>
            <div style={{flex:1}}><div style={{fontSize:13,fontWeight:700,color:"#e8f4ff"}}>{holiday} Detected</div><div style={{fontSize:11,color:"rgba(140,190,230,0.6)",marginTop:2}}>AI will craft a themed ice sculpture campaign around this occasion</div></div>
            <div style={{fontSize:8,fontWeight:800,background:"linear-gradient(135deg,#00d4ff,#009dcc)",color:"#030a14",padding:"3px 9px",borderRadius:5,letterSpacing:"1.5px",fontFamily:"'Orbitron',monospace"}}>AI READY</div>
          </div>}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <Field label="Business Name" value={brief.businessName} onChange={v=>upd("businessName",v)} icon="star"/>
            <div style={{marginBottom:14}}><Lbl icon="zap">Email Tone</Lbl><select value={brief.tone} onChange={e=>upd("tone",e.target.value)} className="inp" style={{cursor:"pointer"}}>{TONES.map(t=><option key={t} style={{background:"#040d1e"}}>{t}</option>)}</select></div>
          </div>
          <div style={{marginBottom:16}}>
            <Lbl icon="barChart">Campaign Goal</Lbl>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
              {GOALS.map(g=><button key={g} onClick={()=>upd("goal",g)} style={{fontSize:11,fontWeight:500,padding:"11px 10px",borderRadius:10,lineHeight:1.45,border:`1px solid ${brief.goal===g?"rgba(0,212,255,0.44)":"rgba(0,160,255,0.12)"}`,background:brief.goal===g?"rgba(0,212,255,0.08)":"rgba(0,160,255,0.03)",color:brief.goal===g?"#00d4ff":"rgba(140,190,230,0.7)",cursor:"pointer",textAlign:"left",transition:"all .15s",fontFamily:"'DM Sans',sans-serif"}}>{g}</button>)}
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <Field label="Special Offer (optional)" value={brief.offer} onChange={v=>upd("offer",v)} placeholder="e.g. 15% off wedding bookings..."/>
            <Field label="Additional Notes" value={brief.notes} onChange={v=>upd("notes",v)} placeholder="Target audience, specific designs..." rows={3}/>
          </div>
        </div>}
        {step==="generating"&&<div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"56px 20px",textAlign:"center"}}>
          <div style={{position:"relative",marginBottom:24,width:70,height:70}}>
            <div className="spin-cw" style={{position:"absolute",inset:0,borderRadius:"50%",border:"2px solid rgba(0,210,255,0.12)",borderTopColor:"#00d4ff",boxShadow:"0 0 28px rgba(0,212,255,0.35)"}}/>
            <div className="spin-ccw" style={{position:"absolute",inset:10,borderRadius:"50%",border:"1.5px solid rgba(0,255,204,0.1)",borderBottomColor:"rgba(0,255,204,0.45)"}}/>
            <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}><Ic id="sparkle" size={20} color="#00d4ff"/></div>
          </div>
          <div style={{fontFamily:"'Orbitron',monospace",fontSize:19,fontWeight:700,color:"#e8f4ff",marginBottom:8,letterSpacing:"0.5px"}}>GENERATING CAMPAIGN</div>
          <p style={{fontSize:13,color:"rgba(140,190,230,0.6)",marginBottom:18,lineHeight:1.65}}>AI is crafting your copy, designing the HTML email,<br/>and building your image prompt</p>
          <div style={{display:"flex",alignItems:"center",gap:8,fontSize:11,color:"#00d4ff",background:"rgba(0,212,255,0.05)",border:"1px solid rgba(0,212,255,0.15)",borderRadius:9,padding:"9px 18px",fontFamily:"'Space Mono',monospace"}}>
            <div className="spin-cw" style={{width:10,height:10,borderRadius:"50%",border:"1.5px solid rgba(0,212,255,0.2)",borderTopColor:"#00d4ff",flexShrink:0}}/>{loadStep}
          </div>
        </div>}
        {step==="review"&&campaign&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
          <div>
            <Field label="Subject Line" value={campaign.subject||""} onChange={v=>updC("subject",v)} icon="mail"/>
            <Field label="Preheader" value={campaign.preheader||""} onChange={v=>updC("preheader",v)} icon="eye"/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <Field label="Headline" value={campaign.headline||""} onChange={v=>updC("headline",v)}/>
              <Field label="Sub-headline" value={campaign.subheadline||""} onChange={v=>updC("subheadline",v)}/>
            </div>
            <Field label="Body Copy" value={campaign.body||""} onChange={v=>updC("body",v)} rows={6}/>
            <Field label="CTA Button Text" value={campaign.cta||""} onChange={v=>updC("cta",v)} icon="zap"/>
            <div style={{background:"rgba(0,212,255,0.03)",border:"1px solid rgba(0,212,255,0.14)",borderRadius:12,padding:14,marginTop:2}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:11}}><Ic id="image" size={12} color="rgba(100,160,210,0.5)"/><Lbl>Hero Image</Lbl><div style={{fontSize:7.5,fontWeight:800,background:"linear-gradient(90deg,#00d4ff,#009dcc)",color:"#030a14",padding:"2px 7px",borderRadius:4,letterSpacing:"1.5px",fontFamily:"'Orbitron',monospace",marginLeft:"auto"}}>AI GEN</div></div>
              <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
                <div onClick={genImage} style={{width:92,height:72,borderRadius:10,border:"1.5px dashed rgba(0,212,255,0.28)",background:"rgba(0,212,255,0.03)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0,overflow:"hidden",transition:"all .2s"}} onMouseOver={e=>{e.currentTarget.style.borderColor="#00d4ff";e.currentTarget.style.boxShadow="0 0 16px rgba(0,212,255,0.2)"}} onMouseOut={e=>{e.currentTarget.style.borderColor="rgba(0,212,255,0.28)";e.currentTarget.style.boxShadow="none"}}>
                  {campaign.imageSvg?<img src={campaign.imageSvg} alt="AI" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:genImgLoading?<div className="spin-cw" style={{width:22,height:22,borderRadius:"50%",border:"2px solid rgba(0,212,255,0.15)",borderTopColor:"#00d4ff"}}/>:<Ic id="plus" size={22} color="rgba(0,212,255,0.55)"/>}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <p style={{fontSize:11,color:"rgba(140,190,230,0.6)",lineHeight:1.6,marginBottom:7}}>{campaign.imageSvg?"✓ Generated. For photorealistic:":"Click + for AI illustration."}</p>
                  <div style={{fontSize:9.5,color:"#00d4ff",background:"rgba(0,212,255,0.04)",padding:"6px 9px",borderRadius:7,border:"1px solid rgba(0,212,255,0.12)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontFamily:"'Space Mono',monospace"}}>{(campaign.imagePrompt||"").substring(0,88)}...</div>
                  <button onClick={()=>navigator.clipboard.writeText(campaign.imagePrompt||"").then(()=>toast("Copied!","ok"))} style={{marginTop:6,background:"none",border:"none",color:"#00d4ff",fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",display:"flex",alignItems:"center",gap:4}}><Ic id="copy" size={10} color="#00d4ff"/> Copy DALL-E Prompt</button>
                </div>
              </div>
            </div>
          </div>
          <div style={{display:"flex",flexDirection:"column",borderRadius:13,overflow:"hidden",border:"1px solid rgba(0,170,255,0.14)"}}>
            <div style={{background:"rgba(2,6,14,0.98)",padding:"9px 14px",display:"flex",alignItems:"center",gap:8,flexShrink:0,borderBottom:"1px solid rgba(0,170,255,0.1)"}}>
              <div style={{display:"flex",gap:5}}>{["#ff5f57","#febc2e","#28c840"].map(c=><div key={c} style={{width:10,height:10,borderRadius:"50%",background:c}}/>)}</div>
              <span style={{fontSize:8.5,color:"rgba(100,160,210,0.4)",letterSpacing:"2px",textTransform:"uppercase",marginLeft:4,fontFamily:"'Orbitron',monospace"}}>EMAIL PREVIEW</span>
            </div>
            <iframe srcDoc={campaign.htmlEmail||fallbackEmail(campaign)} style={{flex:1,border:"none",background:"#fff",minHeight:390}} sandbox="allow-same-origin"/>
          </div>
        </div>}
        {step==="publish"&&campaign&&<div>
          <p style={{fontSize:13,color:"rgba(140,190,230,0.6)",marginBottom:18,lineHeight:1.6}}>Choose how to deliver your campaign:</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:20}}>
            {[{id:"clients",icon:"send",title:"Send to Clients",desc:"Deliver via email app with BCC list",color:"#00f087"},{id:"download",icon:"download",title:"Download HTML",desc:"Save .html for Mailchimp, Klaviyo…",color:"#00d4ff"},{id:"copy",icon:"copy",title:"Copy HTML",desc:"Copy to clipboard for any platform",color:"#9b72ff"}].map(opt=><div key={opt.id} onClick={()=>setPubMode(opt.id)} className={`pub-opt${pubMode===opt.id?" sel":""}`}>
              <div style={{width:38,height:38,borderRadius:11,background:`${opt.color}12`,border:`1px solid ${opt.color}28`,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12}}><Ic id={opt.icon} size={18} color={opt.color}/></div>
              <div style={{fontFamily:"'Orbitron',monospace",fontSize:11.5,fontWeight:700,color:"#e8f4ff",marginBottom:5}}>{opt.title}</div>
              <div style={{fontSize:11,color:"rgba(100,160,210,0.5)",lineHeight:1.55}}>{opt.desc}</div>
            </div>)}
          </div>
          {pubMode==="clients"&&<div style={{borderRadius:14,border:"1px solid rgba(0,170,255,0.14)",overflow:"hidden"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"11px 16px",background:"rgba(0,160,255,0.04)",borderBottom:"1px solid rgba(0,160,255,0.08)"}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}><Ic id="users" size={13} color="#00d4ff"/><span style={{fontSize:9,fontWeight:700,letterSpacing:"2px",textTransform:"uppercase",color:"rgba(140,190,230,0.7)",fontFamily:"'Orbitron',monospace"}}>SELECT RECIPIENTS</span></div>
              <div style={{display:"flex",gap:10}}>
                <button onClick={()=>clients.forEach((_,i)=>{const e=document.getElementById(`ck${i}`);if(e)e.checked=true;})} style={{background:"none",border:"none",color:"#00d4ff",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>Select All</button>
                <span style={{color:"rgba(100,160,210,0.3)"}}>·</span>
                <button onClick={()=>clients.forEach((_,i)=>{const e=document.getElementById(`ck${i}`);if(e)e.checked=false;})} style={{background:"none",border:"none",color:"rgba(100,160,210,0.5)",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>None</button>
              </div>
            </div>
            {clients.length===0?<div style={{padding:24,textAlign:"center",fontSize:12,color:"rgba(100,160,210,0.5)"}}>No clients yet.</div>:<div style={{maxHeight:220,overflowY:"auto"}}>
              {clients.map((c,i)=><label key={c.id} className="tr-hover" style={{display:"flex",alignItems:"center",gap:11,padding:"11px 16px",cursor:"pointer",borderBottom:"1px solid rgba(0,160,255,0.05)"}}>
                <input type="checkbox" id={`ck${i}`} defaultChecked style={{accentColor:"#00d4ff",width:14,height:14}}/>
                <div style={{flex:1,minWidth:0}}><div style={{fontSize:12,fontWeight:600,color:"#cce4ff",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.name}</div><div style={{fontSize:10,color:"rgba(100,160,210,0.45)"}}>{c.email}</div></div>
                <span className={`tag-${c.tag}`} style={{fontSize:8,fontWeight:800,textTransform:"uppercase",letterSpacing:"1px",padding:"2px 9px",borderRadius:20,flexShrink:0,fontFamily:"'Orbitron',monospace"}}>{c.tag}</span>
              </label>)}
            </div>}
          </div>}
        </div>}
        {step==="success"&&<div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"52px 20px",textAlign:"center"}}>
          <div className="float" style={{width:76,height:76,borderRadius:"50%",background:"rgba(0,240,130,0.09)",border:"2px solid rgba(0,240,130,0.28)",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:20,boxShadow:"0 0 36px rgba(0,240,130,0.14)"}}><Ic id="success" size={34} color="#00f087"/></div>
          <div style={{fontFamily:"'Orbitron',monospace",fontSize:21,fontWeight:800,color:"#00f087",marginBottom:8,letterSpacing:"1px"}}>{pubMode==="copy"?"COPIED!":pubMode==="clients"?"LAUNCHED!":"DOWNLOADED!"}</div>
          <p style={{fontSize:13,color:"rgba(140,190,230,0.6)",maxWidth:380,lineHeight:1.75}}>{pubMode==="copy"?"HTML copied to clipboard. Paste into your email platform's HTML editor.":pubMode==="clients"?"Your email client is opening with selected recipients in BCC.":"HTML file saved. Import into Mailchimp, Klaviyo, or any email service."}</p>
        </div>}
      </div>
      {/* Footer */}
      <div style={{display:"flex",alignItems:"center",gap:9,padding:"13px 22px",borderTop:"1px solid rgba(0,170,255,0.08)",background:"rgba(2,6,14,0.5)",borderRadius:"0 0 22px 22px",flexShrink:0}}>
        <div style={{flex:1,fontSize:9,color:"rgba(100,160,210,0.3)",fontFamily:"'Space Mono',monospace"}}>{campaign?`// id:${campaign.id} status:${campaign.status}`:""}</div>
        {step==="brief"&&<><Btn v="muted" onClick={onClose}><Ic id="x" size={13} color="rgba(140,190,230,0.5)"/>Cancel</Btn><Btn v="cyan" onClick={runGenerate} size="lg"><Ic id="sparkle" size={15} color="#030a14"/>Generate with AI</Btn></>}
        {step==="review"&&<><Btn v="muted" onClick={()=>setStep("brief")}><Ic id="refresh" size={13} color="rgba(140,190,230,0.5)"/>Re-generate</Btn><Btn v="ghost" onClick={()=>{if(campaign)onSave(campaign);toast("Draft saved!","ok");}}><Ic id="save" size={13} color="rgba(140,190,230,0.6)"/>Save Draft</Btn><Btn v="outline" onClick={()=>{if(campaign)onSave(campaign);setStep("publish");}}>Publish<Ic id="chevR" size={13} color="#00d4ff"/></Btn></>}
        {step==="publish"&&<><Btn v="muted" onClick={()=>setStep("review")}><Ic id="chevL" size={13} color="rgba(140,190,230,0.5)"/>Back</Btn><Btn v="cyan" onClick={execPublish} size="lg"><Ic id="send" size={14} color="#030a14"/>Publish Now</Btn></>}
        {step==="success"&&<Btn v="green" onClick={onClose} size="lg"><Ic id="check" size={14} color="#030a14"/>Done</Btn>}
      </div>
    </div>
  </div>;
}

// ── Campaigns Page ──
function CampaignsPage({campaigns,deleteCampaign,toast}) {
  const list=Object.values(campaigns).sort((a,b)=>new Date(b.date)-new Date(a.date));
  const dl=c=>{const blob=new Blob([c.htmlEmail||fallbackEmail(c)],{type:"text/html"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`cynx-${c.id}.html`;a.click();toast("Downloaded!","ok");};
  const cp=c=>{navigator.clipboard.writeText(c.htmlEmail||fallbackEmail(c));toast("Copied!","ok");};
  return <div style={{padding:"28px 22px",maxWidth:1280,margin:"0 auto",position:"relative",zIndex:1}}>
    <div className="fu" style={{marginBottom:22}}><div style={{fontSize:9,letterSpacing:"3px",color:"rgba(100,160,210,0.45)",marginBottom:5,fontFamily:"'Orbitron',monospace",fontWeight:700}}>CAMPAIGN LIBRARY</div><h1 style={{fontFamily:"'Orbitron',monospace",fontSize:22,fontWeight:800,color:"#e8f4ff",letterSpacing:"0.5px"}}>ALL <span className="neon">CAMPAIGNS</span></h1><p style={{fontSize:12,color:"rgba(100,160,210,0.45)",marginTop:4}}>{list.length} campaigns total</p></div>
    {list.length===0?<div className="gc fu" style={{padding:"60px 20px",textAlign:"center"}}><Ic id="mail" size={46} color="rgba(100,160,210,0.12)" style={{margin:"0 auto 14px",display:"block"}}/><div style={{fontFamily:"'Orbitron',monospace",fontWeight:700,color:"rgba(140,190,230,0.6)",fontSize:15,marginBottom:7}}>NO CAMPAIGNS YET</div><div style={{fontSize:13,color:"rgba(100,160,210,0.45)"}}>Go to Calendar to generate your first AI campaign.</div></div>
    :<div className="gc fu" style={{overflow:"hidden"}}>
      <table style={{width:"100%",borderCollapse:"collapse"}}>
        <thead><tr style={{background:"rgba(0,160,255,0.04)",borderBottom:"1px solid rgba(0,160,255,0.1)"}}>{["Subject & Headline","Date","Holiday","Status","Recipients","Open Rate",""].map(h=><th key={h} style={{padding:"11px 16px",textAlign:"left",fontSize:8.5,fontWeight:700,letterSpacing:"2px",textTransform:"uppercase",color:"rgba(100,160,210,0.5)",fontFamily:"'Orbitron',monospace"}}>{h}</th>)}</tr></thead>
        <tbody>{list.map(c=><tr key={c.id} className="tr-hover" style={{borderBottom:"1px solid rgba(0,160,255,0.05)"}}>
          <td style={{padding:"13px 16px",maxWidth:250}}><div style={{fontSize:12,fontWeight:600,color:"#cce4ff",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.subject||"Untitled"}</div><div style={{fontSize:10,color:"rgba(100,160,210,0.45)",marginTop:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.headline}</div></td>
          <td style={{padding:"13px 16px",fontSize:10.5,color:"rgba(100,160,210,0.5)",whiteSpace:"nowrap",fontFamily:"'Space Mono',monospace"}}>{c.date}</td>
          <td style={{padding:"13px 16px"}}>{c.holiday?<span style={{fontSize:9,background:"rgba(0,160,255,0.07)",color:"rgba(0,210,255,0.85)",border:"1px solid rgba(0,160,255,0.18)",padding:"2px 9px",borderRadius:20,fontWeight:600,whiteSpace:"nowrap",display:"inline-block"}}>{c.holiday}</span>:<span style={{color:"rgba(100,160,210,0.3)"}}>—</span>}</td>
          <td style={{padding:"13px 16px"}}><div className={`chip chip-${c.status}`}><div style={{width:5,height:5,borderRadius:"50%",background:c.status==="sent"?"#00f087":c.status==="scheduled"?"#ffaa3c":"rgba(100,160,210,0.4)",boxShadow:c.status==="sent"?"0 0 5px #00f087":""}}/>{c.status}</div></td>
          <td style={{padding:"13px 16px",fontSize:12,color:"rgba(140,190,230,0.7)",fontFamily:"'Space Mono',monospace"}}>{c.sentTo||"—"}</td>
          <td style={{padding:"13px 16px"}}>{c.openRate?<div style={{display:"flex",alignItems:"center",gap:8}}><div style={{height:4,width:56,background:"rgba(0,160,255,0.1)",borderRadius:2,overflow:"hidden"}}><div style={{height:"100%",background:"#00f087",borderRadius:2,width:`${c.openRate}%`,boxShadow:"0 0 6px rgba(0,240,130,0.35)"}}/></div><span style={{fontSize:11,fontWeight:800,color:"#00f087",fontFamily:"'Orbitron',monospace"}}>{c.openRate}%</span></div>:<span style={{color:"rgba(100,160,210,0.3)"}}>—</span>}</td>
          <td style={{padding:"13px 16px"}}><div style={{display:"flex",gap:4}}>
            {[{id:"download",fn:()=>dl(c)},{id:"copy",fn:()=>cp(c)},{id:"trash",fn:()=>deleteCampaign(c.id)}].map(({id,fn})=><button key={id} onClick={fn} style={{width:28,height:28,borderRadius:7,background:"rgba(0,160,255,0.04)",border:"1px solid rgba(0,160,255,0.1)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .15s"}} onMouseOver={e=>e.currentTarget.style.borderColor=id==="trash"?"rgba(255,60,90,0.4)":"rgba(0,212,255,0.3)"} onMouseOut={e=>e.currentTarget.style.borderColor="rgba(0,160,255,0.1)"}><Ic id={id} size={12} color={id==="trash"?"rgba(255,80,100,0.65)":"rgba(100,160,210,0.55)"}/></button>)}
          </div></td>
        </tr>)}</tbody>
      </table>
    </div>}
  </div>;
}

// ── Clients Page ──
function ClientsPage({clients,setClients,toast}) {
  const [search,setSearch]=useState(""),[showAdd,setShowAdd]=useState(false),[dragging,setDragging]=useState(false),[form,setForm]=useState({name:"",email:"",phone:"",company:"",tag:"active"});
  const fileRef=useRef(null);
  const filtered=clients.filter(c=>c.name.toLowerCase().includes(search.toLowerCase())||c.email.toLowerCase().includes(search.toLowerCase())||(c.company||"").toLowerCase().includes(search.toLowerCase()));
  const parseCSV=text=>{const lines=text.split("\n").filter(l=>l.trim()),first=lines[0].toLowerCase(),start=first.includes("name")||first.includes("email")?1:0;let n=0;const nc=[...clients];for(let i=start;i<lines.length;i++){const p=lines[i].split(",").map(s=>s.trim().replace(/^"|"$/g,""));if(p.length>=2&&p[1].includes("@")){nc.push({id:genId(),name:p[0]||"Unknown",email:p[1],phone:p[2]||"",company:p[3]||"",tag:(p[4]||"active").toLowerCase().trim(),addedAt:new Date().toISOString()});n++;}}setClients(nc);toast(`Imported ${n} client${n!==1?"s":""}!`,"ok");};
  const handleFile=f=>{const r=new FileReader();r.onload=e=>parseCSV(e.target.result);r.readAsText(f);};
  const addClient=()=>{if(!form.name||!form.email){toast("Name and email required","err");return;}setClients([...clients,{id:genId(),...form,addedAt:new Date().toISOString()}]);setForm({name:"",email:"",phone:"",company:"",tag:"active"});setShowAdd(false);toast(`${form.name} added!`,"ok");};
  return <div style={{padding:"28px 22px",maxWidth:1280,margin:"0 auto",position:"relative",zIndex:1}}>
    <div className="fu" style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",marginBottom:22}}>
      <div><div style={{fontSize:9,letterSpacing:"3px",color:"rgba(100,160,210,0.45)",marginBottom:5,fontFamily:"'Orbitron',monospace",fontWeight:700}}>CLIENT DATABASE</div><h1 style={{fontFamily:"'Orbitron',monospace",fontSize:22,fontWeight:800,color:"#e8f4ff",letterSpacing:"0.5px"}}>CLIENT <span className="neon">MANAGER</span></h1><p style={{fontSize:12,color:"rgba(100,160,210,0.45)",marginTop:4}}>{clients.length} contacts · {clients.filter(c=>c.tag==="vip").length} VIP · {clients.filter(c=>c.tag==="active").length} Active</p></div>
      <div style={{display:"flex",gap:8}}>
        <Btn v="outline" onClick={()=>setShowAdd(!showAdd)}><Ic id="plus" size={14} color="#00d4ff"/>Add Client</Btn>
        <Btn v="cyan" onClick={()=>fileRef.current?.click()}><Ic id="upload" size={14} color="#030a14"/>Import CSV</Btn>
        <input ref={fileRef} type="file" accept=".csv" style={{display:"none"}} onChange={e=>e.target.files?.[0]&&handleFile(e.target.files[0])}/>
      </div>
    </div>
    {showAdd&&<div className="gc fu" style={{padding:22,marginBottom:13}}>
      <div style={{fontFamily:"'Orbitron',monospace",fontWeight:700,fontSize:11,color:"#e8f4ff",letterSpacing:"1px",marginBottom:15}}>NEW CLIENT</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}><Field label="Full Name" value={form.name} onChange={v=>setForm({...form,name:v})} placeholder="Jane Smith"/><Field label="Email" value={form.email} onChange={v=>setForm({...form,email:v})} placeholder="jane@example.com" type="email"/></div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:14}}>
        <Field label="Phone" value={form.phone} onChange={v=>setForm({...form,phone:v})} placeholder="+1 555 000 0000"/>
        <Field label="Company" value={form.company} onChange={v=>setForm({...form,company:v})} placeholder="Company name"/>
        <div style={{marginBottom:14}}><Lbl>Status Tag</Lbl><select value={form.tag} onChange={e=>setForm({...form,tag:e.target.value})} className="inp" style={{cursor:"pointer"}}><option value="active" style={{background:"#040d1e"}}>Active</option><option value="vip" style={{background:"#040d1e"}}>VIP</option><option value="cold" style={{background:"#040d1e"}}>Cold Lead</option></select></div>
      </div>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}><Btn v="muted" onClick={()=>setShowAdd(false)}>Cancel</Btn><Btn v="cyan" onClick={addClient}><Ic id="check" size={13} color="#030a14"/>Save Client</Btn></div>
    </div>}
    <div className="fu fu1" onClick={()=>fileRef.current?.click()} onDragOver={e=>{e.preventDefault();setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);const f=e.dataTransfer.files[0];if(f)handleFile(f);}} style={{borderRadius:16,border:`2px dashed ${dragging?"rgba(0,212,255,0.5)":"rgba(0,160,255,0.17)"}`,background:dragging?"rgba(0,160,255,0.06)":"rgba(0,160,255,0.02)",padding:"26px 20px",textAlign:"center",cursor:"pointer",marginBottom:13,transition:"all .2s"}}>
      <Ic id="upload" size={28} color={dragging?"#00d4ff":"rgba(100,160,210,0.3)"} style={{margin:"0 auto 9px",display:"block",transition:"color .2s"}}/>
      <div style={{fontWeight:700,color:"#cce4ff",fontSize:14,marginBottom:3}}>Drop your CSV file here</div>
      <div style={{fontSize:12,color:"rgba(100,160,210,0.5)"}}>or <span style={{color:"#00d4ff",fontWeight:600}}>click to browse</span></div>
      <div style={{marginTop:8,fontSize:9,color:"rgba(100,160,210,0.35)",background:"rgba(0,160,255,0.05)",border:"1px solid rgba(0,160,255,0.1)",display:"inline-block",padding:"4px 12px",borderRadius:6,fontFamily:"'Space Mono',monospace"}}>Name, Email, Phone, Company, Tag</div>
    </div>
    <div className="gc fu fu2" style={{overflow:"hidden"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,padding:"12px 18px",borderBottom:"1px solid rgba(0,160,255,0.08)"}}>
        <Ic id="users" size={14} color="rgba(100,160,210,0.45)"/>
        <span style={{fontSize:11,color:"rgba(100,160,210,0.5)"}}><strong style={{color:"#00d4ff",fontFamily:"'Orbitron',monospace",fontWeight:700}}>{clients.length}</strong> clients</span>
        <div style={{display:"flex",alignItems:"center",gap:8,background:"rgba(0,160,255,0.04)",border:"1px solid rgba(0,160,255,0.1)",borderRadius:9,padding:"6px 12px",marginLeft:"auto"}}><Ic id="search" size={13} color="rgba(100,160,210,0.4)"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, email, company..." style={{background:"none",border:"none",outline:"none",color:"#cce4ff",fontSize:12,width:220,fontFamily:"'DM Sans',sans-serif"}}/></div>
        <button onClick={()=>{setClients([]);toast("Cleared","ok");}} style={{display:"flex",alignItems:"center",gap:5,background:"rgba(255,60,90,0.06)",border:"1px solid rgba(255,60,90,0.2)",borderRadius:9,color:"#ff5070",cursor:"pointer",padding:"6px 12px",fontSize:11,fontWeight:600,fontFamily:"'DM Sans',sans-serif",transition:"all .2s"}} onMouseOver={e=>e.currentTarget.style.background="rgba(255,60,90,0.13)"} onMouseOut={e=>e.currentTarget.style.background="rgba(255,60,90,0.06)"}><Ic id="trash" size={13} color="#ff5070"/>Clear All</button>
      </div>
      <table style={{width:"100%",borderCollapse:"collapse"}}>
        <thead><tr style={{background:"rgba(0,160,255,0.03)",borderBottom:"1px solid rgba(0,160,255,0.08)"}}>{["Name","Email","Phone","Company","Status","Added",""].map(h=><th key={h} style={{padding:"10px 16px",textAlign:"left",fontSize:8.5,fontWeight:700,letterSpacing:"2px",textTransform:"uppercase",color:"rgba(100,160,210,0.45)",fontFamily:"'Orbitron',monospace"}}>{h}</th>)}</tr></thead>
        <tbody>{filtered.length===0?<tr><td colSpan={7} style={{textAlign:"center",padding:"44px",fontSize:13,color:"rgba(100,160,210,0.45)"}}>{clients.length===0?"No clients — import a CSV or add manually.":"No results found."}</td></tr>:filtered.map(c=><tr key={c.id} className="tr-hover" style={{borderBottom:"1px solid rgba(0,160,255,0.04)"}}>
          <td style={{padding:"12px 16px",fontSize:13,fontWeight:700,color:"#cce4ff"}}>{c.name}</td>
          <td style={{padding:"12px 16px",fontSize:12,color:"#00d4ff"}}>{c.email}</td>
          <td style={{padding:"12px 16px",fontSize:11.5,color:"rgba(100,160,210,0.5)",fontFamily:"'Space Mono',monospace"}}>{c.phone||"—"}</td>
          <td style={{padding:"12px 16px",fontSize:12,color:"rgba(140,190,230,0.7)"}}>{c.company||"—"}</td>
          <td style={{padding:"12px 16px"}}><span className={`tag-${c.tag}`} style={{fontSize:8.5,fontWeight:800,textTransform:"uppercase",letterSpacing:"0.8px",padding:"3px 10px",borderRadius:20,fontFamily:"'Orbitron',monospace"}}>{c.tag}</span></td>
          <td style={{padding:"12px 16px",fontSize:11,color:"rgba(100,160,210,0.4)",fontFamily:"'Space Mono',monospace"}}>{new Date(c.addedAt).toLocaleDateString()}</td>
          <td style={{padding:"12px 16px"}}><button onClick={()=>{setClients(clients.filter(x=>x.id!==c.id));toast("Removed","ok");}} style={{width:28,height:28,borderRadius:7,background:"rgba(255,60,90,0.04)",border:"1px solid rgba(255,60,90,0.1)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .15s"}} onMouseOver={e=>e.currentTarget.style.background="rgba(255,60,90,0.14)"} onMouseOut={e=>e.currentTarget.style.background="rgba(255,60,90,0.04)"}><Ic id="trash" size={12} color="#ff5070"/></button></td>
        </tr>)}</tbody>
      </table>
    </div>
  </div>;
}

// ── Analytics ──
function AnalyticsPage({campaigns,clients}) {
  const list=Object.values(campaigns),sent=list.filter(c=>c.status==="sent"),totalSent=sent.reduce((a,c)=>a+(c.sentTo||0),0),avgOpen=sent.length>0?Math.round(sent.reduce((a,c)=>a+(c.openRate||28),0)/sent.length):0,avgClick=sent.length>0?Math.round(sent.reduce((a,c)=>a+(c.clickRate||8),0)/sent.length):0,top=list.filter(c=>c.openRate).sort((a,b)=>(b.openRate||0)-(a.openRate||0)).slice(0,5);
  return <div style={{padding:"28px 22px",maxWidth:1280,margin:"0 auto",position:"relative",zIndex:1}}>
    <div className="fu" style={{marginBottom:22}}><div style={{fontSize:9,letterSpacing:"3px",color:"rgba(100,160,210,0.45)",marginBottom:5,fontFamily:"'Orbitron',monospace",fontWeight:700}}>PERFORMANCE METRICS</div><h1 style={{fontFamily:"'Orbitron',monospace",fontSize:22,fontWeight:800,color:"#e8f4ff",letterSpacing:"0.5px"}}>ANALYTICS <span className="neon">OVERVIEW</span></h1></div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:13,marginBottom:18}}>
      <StatCard label="Campaigns Sent" value={sent.length} change={8} icon="send" color="#00d4ff" delay={0}/>
      <StatCard label="Total Delivered" value={totalSent.toLocaleString()} change={23} icon="mail" color="#00ffcc" delay={0.05}/>
      <StatCard label="Avg. Open Rate" value={`${avgOpen}%`} change={5} icon="eye" color="#00f087" delay={0.1}/>
      <StatCard label="Avg. Click Rate" value={`${avgClick}%`} change={3} icon="zap" color="#ffaa3c" delay={0.15}/>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 2fr",gap:13,marginBottom:13}}>
      <div className="gc fu fu2" style={{padding:22}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:18}}><Ic id="barChart" size={14} color="#00d4ff"/><span style={{fontFamily:"'Orbitron',monospace",fontSize:10,fontWeight:700,color:"#e8f4ff",letterSpacing:"1px"}}>CAMPAIGN STATUS</span></div>
        {list.length===0?<div style={{textAlign:"center",padding:"22px 0",color:"rgba(100,160,210,0.4)",fontSize:12}}>No campaigns yet.</div>:[{label:"Sent",n:sent.length,color:"#00f087"},{label:"Draft",n:list.filter(c=>c.status==="draft").length,color:"rgba(100,160,210,0.4)"},{label:"Scheduled",n:list.filter(c=>c.status==="scheduled").length,color:"#ffaa3c"}].map(s=><div key={s.label} style={{marginBottom:14}}><div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:6}}><span style={{color:"rgba(140,190,230,0.7)",fontWeight:500}}>{s.label}</span><span style={{fontWeight:800,color:"#e8f4ff",fontFamily:"'Orbitron',monospace"}}>{s.n}</span></div><div style={{height:5,background:"rgba(0,160,255,0.08)",borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",background:s.color,borderRadius:3,width:list.length>0?`${(s.n/list.length)*100}%`:"0%",transition:"width 0.8s cubic-bezier(.16,1,.3,1)"}}/></div></div>)}
      </div>
      <div className="gc fu fu2" style={{padding:22,overflow:"hidden"}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:18}}><Ic id="trendUp" size={14} color="#00d4ff"/><span style={{fontFamily:"'Orbitron',monospace",fontSize:10,fontWeight:700,color:"#e8f4ff",letterSpacing:"1px"}}>TOP PERFORMING CAMPAIGNS</span></div>
        {top.length===0?<div style={{textAlign:"center",padding:"28px 0"}}><Ic id="analytics" size={34} color="rgba(100,160,210,0.14)" style={{margin:"0 auto 10px",display:"block"}}/><div style={{fontSize:12,color:"rgba(100,160,210,0.4)"}}>Send campaigns to see performance data.</div></div>
        :<table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr>{["Campaign","Date","Recipients","Open Rate","Click Rate"].map(h=><th key={h} style={{textAlign:"left",fontSize:8.5,fontWeight:700,letterSpacing:"1.5px",textTransform:"uppercase",color:"rgba(100,160,210,0.45)",paddingBottom:10,borderBottom:"1px solid rgba(0,160,255,0.08)",fontFamily:"'Orbitron',monospace"}}>{h}</th>)}</tr></thead>
          <tbody>{top.map(c=><tr key={c.id} className="tr-hover" style={{borderBottom:"1px solid rgba(0,160,255,0.05)"}}>
            <td style={{padding:"10px 0",fontSize:11,fontWeight:600,color:"#cce4ff",maxWidth:180,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.subject}</td>
            <td style={{padding:"10px 8px",fontSize:10,color:"rgba(100,160,210,0.45)",fontFamily:"'Space Mono',monospace"}}>{c.date}</td>
            <td style={{padding:"10px 8px",fontSize:12,color:"rgba(140,190,230,0.7)"}}>{c.sentTo||"—"}</td>
            <td style={{padding:"10px 8px"}}><div style={{display:"flex",alignItems:"center",gap:8}}><div style={{height:4,width:52,background:"rgba(0,160,255,0.08)",borderRadius:2,overflow:"hidden"}}><div style={{height:"100%",background:"#00f087",borderRadius:2,width:`${c.openRate||0}%`}}/></div><span style={{fontSize:11,fontWeight:800,color:"#00f087",fontFamily:"'Orbitron',monospace"}}>{c.openRate||0}%</span></div></td>
            <td style={{padding:"10px 8px"}}><div style={{display:"flex",alignItems:"center",gap:8}}><div style={{height:4,width:52,background:"rgba(0,160,255,0.08)",borderRadius:2,overflow:"hidden"}}><div style={{height:"100%",background:"#00d4ff",borderRadius:2,width:`${c.clickRate||0}%`}}/></div><span style={{fontSize:11,fontWeight:800,color:"#00d4ff",fontFamily:"'Orbitron',monospace"}}>{c.clickRate||0}%</span></div></td>
          </tr>)}</tbody>
        </table>}
      </div>
    </div>
    <div className="gc fu fu3" style={{padding:22}}>
      <div style={{display:"flex",alignItems:"flex-start",gap:16}}>
        <div style={{width:44,height:44,borderRadius:12,background:"rgba(0,212,255,0.09)",border:"1px solid rgba(0,212,255,0.2)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic id="sparkle" size={20} color="#00d4ff"/></div>
        <div style={{flex:1}}>
          <div style={{fontFamily:"'Orbitron',monospace",fontWeight:700,color:"#e8f4ff",fontSize:12,marginBottom:12,letterSpacing:"0.5px"}}>AI PERFORMANCE RECOMMENDATIONS</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:9}}>
            {[{t:"Send on Tue/Thu for 20–30% higher open rates.",i:"calendar"},{t:"Holiday-themed subjects see 2× more clicks.",i:"sparkle"},{t:"Personalized names boost opens by 26%.",i:"clients"},{t:"Keep subject lines under 50 chars for mobile.",i:"mail"}].map((tip,i)=><div key={i} style={{display:"flex",gap:8,padding:"10px 11px",borderRadius:10,background:"rgba(0,160,255,0.04)",border:"1px solid rgba(0,160,255,0.09)"}}><Ic id={tip.i} size={13} color="#00d4ff" style={{flexShrink:0,marginTop:1}}/><p style={{fontSize:11,color:"rgba(140,190,230,0.65)",lineHeight:1.6}}>{tip.t}</p></div>)}
          </div>
        </div>
      </div>
    </div>
  </div>;
}

// ── Templates ──
const TMPL=[{id:"holiday",name:"Holiday Spectacular",cat:"Holiday",color:"#ff5070",emoji:"🎄",desc:"Christmas, New Year & seasonal campaigns"},{id:"wedding",name:"Wedding Elegance",cat:"Events",color:"#9b72ff",emoji:"💍",desc:"Elegant sculptures for wedding receptions"},{id:"corp",name:"Corporate Prestige",cat:"Corporate",color:"#00d4ff",emoji:"🏢",desc:"Professional galas & corporate events"},{id:"promo",name:"Flash Promotion",cat:"Sales",color:"#ffaa3c",emoji:"⚡",desc:"Limited-time offers & seasonal discounts"},{id:"show",name:"Portfolio Showcase",cat:"Brand",color:"#00f087",emoji:"✨",desc:"Show off your latest ice sculpture designs"},{id:"anniv",name:"Anniversary Special",cat:"Events",color:"#00ffcc",emoji:"🥂",desc:"Celebrate milestones with custom centrepieces"}];

function TemplatesPage({setTab,toast}) {
  return <div style={{padding:"28px 22px",maxWidth:1280,margin:"0 auto",position:"relative",zIndex:1}}>
    <div className="fu" style={{marginBottom:24}}>
      <div style={{fontSize:9,letterSpacing:"3px",color:"rgba(100,160,210,0.45)",marginBottom:5,fontFamily:"'Orbitron',monospace",fontWeight:700}}>CAMPAIGN FRAMEWORKS</div>
      <div style={{display:"flex",alignItems:"center",gap:12}}><h1 style={{fontFamily:"'Orbitron',monospace",fontSize:22,fontWeight:800,color:"#e8f4ff",letterSpacing:"0.5px"}}>EMAIL <span className="neon">TEMPLATES</span></h1><div style={{fontSize:8,fontWeight:800,background:"linear-gradient(135deg,#00d4ff,#009dcc)",color:"#030a14",padding:"3px 9px",borderRadius:5,letterSpacing:"2px",fontFamily:"'Orbitron',monospace"}}>AI READY</div></div>
      <p style={{fontSize:12,color:"rgba(100,160,210,0.45)",marginTop:4}}>Pre-built frameworks — click Use Template then pick any calendar day</p>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:13,marginBottom:16}}>
      {TMPL.map((t,i)=><div key={t.id} className="gc lift fu" style={{overflow:"hidden",cursor:"pointer",animationDelay:`${i*0.05}s`}}>
        <div style={{height:3,background:t.color,boxShadow:`0 0 12px ${t.color}55`}}/>
        <div style={{padding:20}}>
          <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:13}}>
            <span style={{fontSize:32}}>{t.emoji}</span>
            <span style={{fontSize:8.5,fontWeight:800,textTransform:"uppercase",letterSpacing:"1.5px",padding:"3px 9px",borderRadius:20,background:`${t.color}14`,color:t.color,border:`1px solid ${t.color}30`,fontFamily:"'Orbitron',monospace"}}>{t.cat}</span>
          </div>
          <div style={{fontFamily:"'Orbitron',monospace",fontWeight:700,color:"#e8f4ff",fontSize:13,marginBottom:5}}>{t.name}</div>
          <p style={{fontSize:11,color:"rgba(100,160,210,0.5)",lineHeight:1.65,marginBottom:15}}>{t.desc}</p>
          <div style={{background:"rgba(2,6,14,0.7)",borderRadius:10,padding:10,marginBottom:15,border:"1px solid rgba(0,160,255,0.08)"}}>
            <div style={{display:"flex",gap:6,alignItems:"center",marginBottom:7}}><div style={{height:4,background:"rgba(255,255,255,0.1)",borderRadius:2,width:52}}/><div style={{height:4,background:"rgba(255,255,255,0.04)",borderRadius:2,flex:1}}/></div>
            <div style={{height:26,borderRadius:7,marginBottom:7,background:`linear-gradient(135deg,${t.color}18,${t.color}06)`,border:`1px solid ${t.color}18`}}/>
            <div style={{height:3,background:"rgba(255,255,255,0.06)",borderRadius:2,marginBottom:4}}/><div style={{height:3,background:"rgba(255,255,255,0.04)",borderRadius:2,width:"78%",marginBottom:4}}/><div style={{height:3,background:"rgba(255,255,255,0.03)",borderRadius:2,width:"62%",marginBottom:9}}/>
            <div style={{height:16,borderRadius:5,width:68,margin:"0 auto",background:t.color,opacity:0.55,boxShadow:`0 0 10px ${t.color}40`}}/>
          </div>
          <div style={{display:"flex",gap:7}}>
            <button style={{flex:1,height:32,borderRadius:8,border:"1px solid rgba(0,160,255,0.18)",background:"transparent",color:"rgba(140,190,230,0.7)",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",transition:"all .2s"}} onMouseOver={e=>e.currentTarget.style.borderColor="rgba(0,212,255,0.38)"} onMouseOut={e=>e.currentTarget.style.borderColor="rgba(0,160,255,0.18)"}>Preview</button>
            <button onClick={()=>{setTab("calendar");toast(`"${t.name}" selected — click a day!`,"ai");}} style={{flex:1,height:32,borderRadius:8,border:"none",background:"linear-gradient(135deg,#00d4ff,#0072c6)",color:"#030a14",fontSize:11,fontWeight:800,cursor:"pointer",fontFamily:"'Orbitron',monospace",display:"flex",alignItems:"center",justifyContent:"center",gap:5}}><Ic id="sparkle" size={11} color="#030a14"/>USE</button>
          </div>
        </div>
      </div>)}
    </div>
    <div className="gc fu fu3" style={{padding:22}}>
      <div style={{display:"flex",alignItems:"center",gap:16}}>
        <div style={{width:44,height:44,borderRadius:12,background:"rgba(0,212,255,0.09)",border:"1px solid rgba(0,212,255,0.2)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic id="cpu" size={20} color="#00d4ff"/></div>
        <div><div style={{fontFamily:"'Orbitron',monospace",fontWeight:700,color:"#e8f4ff",fontSize:12,marginBottom:4,letterSpacing:"0.5px"}}>ALL TEMPLATES ARE AI-ENHANCED</div><p style={{fontSize:12,color:"rgba(100,160,210,0.5)",lineHeight:1.65,maxWidth:700}}>When you pick a template and click any calendar day, AI generates fully customized copy, HTML email and image prompts specific to your business, the holiday, and your campaign goal.</p></div>
        <div style={{marginLeft:"auto",fontSize:8,fontWeight:800,background:"linear-gradient(135deg,#00d4ff,#009dcc)",color:"#030a14",padding:"4px 11px",borderRadius:5,letterSpacing:"2px",flexShrink:0,fontFamily:"'Orbitron',monospace"}}>AI POWERED</div>
      </div>
    </div>
  </div>;
}

// ── App Root ──
export default function App() {
  const [tab,setTab]=useState("dashboard"),[campaigns,setCampaigns]=useState({}),[clients,setClients]=useState(CLIENTS),[modal,setModal]=useState(null),[toasts,setToasts]=useState([]);
  
  // Load from localStorage on mount
  useEffect(() => {
    const savedCampaigns = localStorage.getItem("cynx_campaigns");
    const savedClients = localStorage.getItem("cynx_clients");
    if (savedCampaigns) setCampaigns(JSON.parse(savedCampaigns));
    if (savedClients) setClients(JSON.parse(savedClients));
  }, []);

  // Save to localStorage whenever campaigns or clients change
  useEffect(() => {
    localStorage.setItem("cynx_campaigns", JSON.stringify(campaigns));
    localStorage.setItem("cynx_clients", JSON.stringify(clients));
  }, [campaigns, clients]);

  const toast=useCallback((message,type="ok")=>setToasts(p=>[...p,{message,type,id:Date.now()+Math.random()}]),[]);
  const removeToast=useCallback(id=>setToasts(p=>p.filter(t=>t.id!==id)),[]);
  const saveCampaign=campaign=>{if(!modal)return;const key=`${modal.year}-${modal.month}-${modal.day}`;setCampaigns(p=>({...p,[key]:campaign}));};
  const deleteCampaign=id=>{setCampaigns(p=>{const n={...p};const k=Object.keys(n).find(k=>n[k].id===id);if(k)delete n[k];return n;});toast("Campaign deleted","ok");};
  const getExisting=()=>modal?campaigns[`${modal.year}-${modal.month}-${modal.day}`]:undefined;
  return <>
    <style dangerouslySetInnerHTML={{__html:CSS}}/>
    <div className="app-root">
      <div className="scan-wrap" aria-hidden="true"><div className="scan-line"/></div>
      <TopNav tab={tab} setTab={setTab}/>
      <main style={{position:"relative",zIndex:1}}>
        {tab==="dashboard"&&<Dashboard campaigns={campaigns} clients={clients} setTab={setTab}/>}
        {tab==="calendar"&&<CalendarPage campaigns={campaigns} onOpenDay={(d,m,y)=>setModal({day:d,month:m,year:y})}/>}
        {tab==="campaigns"&&<CampaignsPage campaigns={campaigns} deleteCampaign={deleteCampaign} toast={toast}/>}
        {tab==="clients"&&<ClientsPage clients={clients} setClients={setClients} toast={toast}/>}
        {tab==="analytics"&&<AnalyticsPage campaigns={campaigns} clients={clients}/>}
        {tab==="templates"&&<TemplatesPage setTab={setTab} toast={toast}/>}
      </main>
      {modal&&<CampaignModal day={modal.day} month={modal.month} year={modal.year} clients={clients} existing={getExisting()} onSave={saveCampaign} onClose={()=>setModal(null)} toast={toast}/>}
      <div style={{position:"fixed",bottom:24,right:24,zIndex:9999,display:"flex",flexDirection:"column",gap:8,pointerEvents:"none"}}>
        {toasts.map(t=><div key={t.id} style={{pointerEvents:"auto"}}><Toast message={t.message} type={t.type} onClose={()=>removeToast(t.id)}/></div>)}
      </div>
    </div>
  </>;
}
