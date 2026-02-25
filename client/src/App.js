import React, { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import axios from "axios";

const API_BASE = "http://127.0.0.1:8000";

// ─── Global CSS ───────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700;9..144,900&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

  /* ──────────────────────────────────────────────────────────────────────────
     THEME (Professional Light Blue)
  ────────────────────────────────────────────────────────────────────────── */
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg:#eef6ff;
    --bg2:#e3f0ff;
    --white:#ffffff;

    --border:#cfe2f7;
    --border2:#b8d5f3;

    --ink:#0b1b2b;
    --ink2:#274058;
    --ink3:#5b748a;

    --accent:#1d5fd3;
    --accent-2:#14b8d4;
    --accent-lt:#e8f2ff;

    --blue:#1d5fd3;  --blue-lt:#e8f2ff;
    --green:#168a4a; --green-lt:#eafaf0;
    --amber:#b7791f; --amber-lt:#fef7e8;
    --red:#c42a2a;   --red-lt:#fdeaea;

    --r:18px; --r-sm:12px;

    --sh-sm:0 1px 3px rgba(9,30,66,0.10),0 1px 2px rgba(9,30,66,0.06);
    --sh:0 8px 24px rgba(9,30,66,0.14),0 2px 6px rgba(9,30,66,0.08);
    --sh-lg:0 18px 60px rgba(9,30,66,0.16),0 6px 18px rgba(9,30,66,0.10);

    --fd:'Fraunces',Georgia,serif;
    --fb:'Plus Jakarta Sans',system-ui,sans-serif;

    --ease: cubic-bezier(.2,.8,.2,1);
  }

  body {
    background:
      radial-gradient(900px 480px at 18% -10%, rgba(29,95,211,.14), transparent 55%),
      radial-gradient(900px 520px at 90% 115%, rgba(20,184,212,.12), transparent 55%),
      linear-gradient(180deg, var(--bg), #f7fbff 55%, var(--bg));
    font-family:var(--fb);
    color:var(--ink);
    -webkit-font-smoothing:antialiased;
  }

  ::-webkit-scrollbar{width:6px}
  ::-webkit-scrollbar-track{background:transparent}
  ::-webkit-scrollbar-thumb{background:rgba(11,27,43,.22);border-radius:4px}

  /* ──────────────────────────────────────────────────────────────────────────
     ANIMATIONS
  ────────────────────────────────────────────────────────────────────────── */
  @keyframes fadeUp   { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
  @keyframes scanMove { 0%{top:calc(50% - 72px);opacity:0} 8%{opacity:1} 92%{opacity:1} 100%{top:calc(50% + 72px);opacity:0} }
  @keyframes pulseRing{ 0%{transform:scale(1);opacity:.6} 100%{transform:scale(1.7);opacity:0} }
  @keyframes blink    { 0%,100%{opacity:1} 50%{opacity:.2} }
  @keyframes dotB     { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }
  @keyframes successPop{ 0%{transform:scale(.85);opacity:0} 60%{transform:scale(1.05)} 100%{transform:scale(1);opacity:1} }

  /* Smooth page transitions */
  .ft-page { animation: fadeIn .25s var(--ease) both; }
  .ft-page-enter { animation: fadeUp .35s var(--ease) both; }

  /* ──────────────────────────────────────────────────────────────────────────
     NAV
  ────────────────────────────────────────────────────────────────────────── */
  .ft-nav{
    position:sticky;top:0;z-index:100;
    background:rgba(238,246,255,0.72);
    backdrop-filter:blur(18px);
    border-bottom:1px solid rgba(184,213,243,.75);
    padding:0 48px;height:66px;
    display:flex;align-items:center;justify-content:space-between;
  }
  .ft-logo{display:flex;align-items:center;gap:10px;font-family:var(--fd);font-size:1.35rem;font-weight:900;color:var(--ink);letter-spacing:-.04em;text-decoration:none;}
  .ft-logo-badge{
    width:34px;height:34px;border-radius:11px;
    background:linear-gradient(135deg, var(--accent), var(--accent-2));
    display:flex;align-items:center;justify-content:center;
    font-size:16px;
    box-shadow:0 10px 22px rgba(29,95,211,.25);
  }
  .ft-logo span{color:var(--accent);}

  .ft-nav-links{
    display:flex;gap:6px;
    background:rgba(255,255,255,.55);
    border:1px solid rgba(184,213,243,.65);
    padding:4px;border-radius:12px;
  }
  .ft-nav-btn{
    padding:7px 14px;border-radius:10px;border:none;
    font-family:var(--fb);font-size:.83rem;font-weight:800;
    cursor:pointer;background:transparent;color:var(--ink2);
    transition:transform .15s var(--ease), background .15s var(--ease), color .15s var(--ease), box-shadow .2s var(--ease);
    outline: none;
  }
  .ft-nav-btn:hover{
    background:rgba(29,95,211,.08);
    color:var(--ink);
    transform: translateY(-1px);
  }
  .ft-nav-btn.active{
    background:linear-gradient(135deg, var(--accent), var(--accent-2));
    color:white;
    box-shadow:0 10px 18px rgba(29,95,211,.22);
  }
  .ft-nav-btn:focus-visible{ box-shadow:0 0 0 4px rgba(29,95,211,.18); }

  .ft-nav-pill{
    display:flex;align-items:center;gap:7px;
    padding:6px 13px;border-radius:100px;
    background:rgba(22,138,74,.10);
    border:1px solid rgba(22,138,74,.20);
    font-size:.75rem;font-weight:900;color:var(--green);
  }
  .ft-live-dot{width:7px;height:7px;border-radius:50%;background:var(--green);position:relative;}
  .ft-live-dot::after{content:'';position:absolute;inset:-3px;border-radius:50%;background:var(--green);opacity:.26;animation:pulseRing 1.6s ease-out infinite;}

  /* ──────────────────────────────────────────────────────────────────────────
     HERO (upgraded + continuous animation)
  ────────────────────────────────────────────────────────────────────────── */
  @property --hx {
    syntax: '<number>';
    inherits: true;
    initial-value: 0;
  }
  @property --hy {
    syntax: '<number>';
    inherits: true;
    initial-value: 0;
  }

  @keyframes heroFloat {
    0%   { transform: translate3d(0,0,0) scale(1); }
    50%  { transform: translate3d(0,-10px,0) scale(1.01); }
    100% { transform: translate3d(0,0,0) scale(1); }
  }

  @keyframes auroraShift {
    0%   { --hx: 0; --hy: 0; }
    50%  { --hx: 1; --hy: 1; }
    100% { --hx: 0; --hy: 0; }
  }

  @keyframes gridDrift {
    0% { transform: translate3d(0,0,0); opacity:.25; }
    50% { transform: translate3d(-18px,12px,0); opacity:.35; }
    100% { transform: translate3d(0,0,0); opacity:.25; }
  }

  @keyframes shineSweep {
    0%   { transform: translateX(-140%) rotate(18deg); opacity:0; }
    10%  { opacity:.55; }
    45%  { opacity:.55; }
    60%  { opacity:0; }
    100% { transform: translateX(140%) rotate(18deg); opacity:0; }
  }

  .ft-hero{
    background:rgba(255,255,255,.62);
    border-bottom:1px solid rgba(184,213,243,.75);
    padding:92px 48px 78px;
    text-align:center;
    position:relative;
    overflow:hidden;
    isolation:isolate;
  }

  /* Animated aurora background */
  .ft-hero::before{
    content:'';
    position:absolute;
    inset:-30%;
    background:
      radial-gradient(38% 32% at calc(30% + (var(--hx) * 10%)) calc(20% + (var(--hy) * 8%)), rgba(29,95,211,.22), transparent 62%),
      radial-gradient(36% 34% at calc(70% - (var(--hx) * 12%)) calc(55% + (var(--hy) * 10%)), rgba(20,184,212,.20), transparent 60%),
      radial-gradient(34% 30% at calc(55% + (var(--hx) * 8%)) calc(85% - (var(--hy) * 10%)), rgba(29,95,211,.14), transparent 62%),
      radial-gradient(28% 26% at 48% 40%, rgba(255,255,255,.72), transparent 62%);
    filter: blur(18px) saturate(1.05);
    transform: translate3d(0,0,0);
    animation: auroraShift 10s var(--ease) infinite;
    pointer-events:none;
    z-index:-2;
  }

  /* Subtle animated grid overlay */
  .ft-hero::after{
    content:'';
    position:absolute;
    inset:0;
    background-image:
      linear-gradient(to right, rgba(29,95,211,.08) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(29,95,211,.08) 1px, transparent 1px);
    background-size: 52px 52px;
    mask-image: radial-gradient(ellipse 55% 65% at 50% 35%, rgba(0,0,0,1), transparent 68%);
    animation: gridDrift 12s var(--ease) infinite;
    pointer-events:none;
    z-index:-1;
  }

  .ft-hero-inner{
    max-width: 980px;
    margin: 0 auto;
    position: relative;
    animation: heroFloat 7s var(--ease) infinite;
  }

  /* Glass "headline card" feel */
  .ft-hero-card{
    max-width: 860px;
    margin: 0 auto;
    padding: 22px 22px 10px;
    border-radius: 22px;
    border: 1px solid rgba(184,213,243,.75);
    background: rgba(255,255,255,.62);
    box-shadow: var(--sh);
    backdrop-filter: blur(12px);
    position: relative;
    overflow: hidden;
  }

  /* Shine animation across hero card */
  .ft-hero-card::before{
    content:'';
    position:absolute;
    top:-30%;
    left:-40%;
    width: 60%;
    height: 160%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent);
    filter: blur(2px);
    animation: shineSweep 7.5s var(--ease) infinite;
    pointer-events:none;
  }

  .ft-eyebrow{
    display:inline-flex;align-items:center;gap:7px;
    padding:6px 16px;border-radius:999px;
    background:rgba(29,95,211,.10);
    border:1px solid rgba(29,95,211,.18);
    font-size:.72rem;font-weight:900;color:var(--accent);
    letter-spacing:.10em;text-transform:uppercase;
    margin-bottom: 16px;
    animation:fadeUp .5s var(--ease) both;
  }

  .ft-hero h1{
    font-family:var(--fd);
    font-size:clamp(3.0rem,5.8vw,5.2rem);
    font-weight:900;
    line-height:1.03;
    letter-spacing:-.06em;
    color:var(--ink);
    margin-bottom:14px;
    animation:fadeUp .5s .07s var(--ease) both;
  }

  /* Animated gradient text */
  @keyframes gradientPan {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  .ft-hero h1 em{
    font-style:italic;
    background: linear-gradient(90deg, var(--accent), var(--accent-2), var(--accent), #6aa5ff);
    background-size: 220% 220%;
    animation: gradientPan 6s ease-in-out infinite;
    -webkit-background-clip:text;
    background-clip:text;
    color:transparent;
  }

  .ft-hero p{
    font-size:1.08rem;
    color:var(--ink3);
    max-width:600px;
    margin:0 auto 18px;
    line-height:1.78;
    font-weight: 700;
    animation:fadeUp .5s .14s var(--ease) both;
  }

  .ft-hero-ctaRow{
    display:flex;
    justify-content:center;
    gap:10px;
    margin: 18px 0 14px;
    flex-wrap:wrap;
    animation:fadeUp .5s .20s var(--ease) both;
  }
  .ft-hero-cta{
    border:none;
    border-radius: 12px;
    padding: 12px 16px;
    cursor:pointer;
    font-family: var(--fb);
    font-weight: 900;
    transition: transform .18s var(--ease), box-shadow .18s var(--ease), background .18s var(--ease);
  }
  .ft-hero-cta.primary{
    color: #fff;
    background: linear-gradient(135deg, var(--accent), var(--accent-2));
    box-shadow: 0 16px 36px rgba(29,95,211,.28);
  }
  .ft-hero-cta.secondary{
    color: var(--ink2);
    background: rgba(255,255,255,.70);
    border: 1px solid rgba(184,213,243,.90);
  }
  .ft-hero-cta:hover{
    transform: translateY(-2px);
    box-shadow: 0 18px 44px rgba(29,95,211,.22);
  }
  .ft-hero-cta:active{ transform: translateY(0); }

  .ft-pills{
    display:flex;
    justify-content:center;
    flex-wrap:wrap;
    gap:10px;
    margin-top: 10px;
    animation:fadeUp .5s .26s var(--ease) both;
  }
  .ft-pill{
    display:flex;align-items:center;gap:6px;
    padding:8px 14px;border-radius:999px;
    background:rgba(255,255,255,.72);
    border:1px solid rgba(184,213,243,.75);
    font-size:.79rem;font-weight:800;color:var(--ink2);
    box-shadow:0 10px 18px rgba(9,30,66,.06);
    transition: transform .18s var(--ease);
  }
  .ft-pill:hover{ transform: translateY(-2px); }

  /* Optional: reduce motion accessibility */
  @media (prefers-reduced-motion: reduce){
    .ft-hero::before, .ft-hero::after, .ft-hero-inner, .ft-hero-card::before, .ft-hero h1 em {
      animation: none !important;
    }
    .ft-page, .ft-page-enter { animation: none !important; }
  }

  /* ──────────────────────────────────────────────────────────────────────────
     SECTION WRAPPERS
  ────────────────────────────────────────────────────────────────────────── */
  .ft-section { padding:64px 48px 86px; background:transparent; }
  .ft-section-inner { max-width:1100px; margin:0 auto; }
  .ft-section-head { display:flex; align-items:flex-end; justify-content:space-between; gap:16px; margin-bottom:18px; }
  .ft-section-title { font-family:var(--fd); font-size:2.0rem; font-weight:900; letter-spacing:-.04em; color:var(--ink); }
  .ft-section-sub { color: var(--ink3); font-size: .92rem; font-weight: 700; }

  /* ──────────────────────────────────────────────────────────────────────────
     STATS
  ────────────────────────────────────────────────────────────────────────── */
  .ft-stats{
    display:grid;grid-template-columns:repeat(4,1fr);
    background:rgba(255,255,255,.55);
    border-bottom:1px solid rgba(184,213,243,.75);
    backdrop-filter:blur(10px);
  }
  .ft-stat{
    padding:30px 32px;
    border-right:1px solid rgba(184,213,243,.75);
    animation:fadeUp .5s var(--ease) both;
  }
  .ft-stat:last-child{border-right:none;}
  .ft-stat-n{font-family:var(--fd);font-size:2.35rem;font-weight:900;letter-spacing:-.05em;color:var(--ink);line-height:1;margin-bottom:5px;}
  .ft-stat-n span{color:var(--accent);}
  .ft-stat-l{font-size:.79rem;font-weight:700;color:var(--ink3);}

  /* ──────────────────────────────────────────────────────────────────────────
     CARDS / LAYOUT
  ────────────────────────────────────────────────────────────────────────── */
  .ft-grid{display:grid;grid-template-columns:420px 1fr;gap:24px;}
  .ft-right{display:flex;flex-direction:column;gap:20px;}

  .ft-card{
    background:rgba(255,255,255,.70);
    border:1px solid rgba(184,213,243,.78);
    border-radius:var(--r);
    overflow:hidden;
    box-shadow:var(--sh-sm);
    backdrop-filter:blur(12px);
    transition:box-shadow .25s var(--ease),border-color .25s var(--ease), transform .2s var(--ease);
  }
  .ft-card:hover{box-shadow:var(--sh);border-color:rgba(184,213,243,1);transform:translateY(-1px);}
  .ft-ch{padding:20px 24px 16px;border-bottom:1px solid rgba(184,213,243,.75);display:flex;align-items:center;gap:12px;}
  .ft-ci{
    width:42px;height:42px;border-radius:14px;
    display:flex;align-items:center;justify-content:center;
    font-size:18px;flex-shrink:0;
    box-shadow:0 14px 26px rgba(9,30,66,.10);
  }
  .ft-ci.or{background:rgba(29,95,211,.12);border:1px solid rgba(29,95,211,.18);}
  .ft-ci.bl{background:rgba(20,184,212,.12);border:1px solid rgba(20,184,212,.18);}
  .ft-ci.gr{background:rgba(22,138,74,.10);border:1px solid rgba(22,138,74,.18);}
  .ft-ci.am{background:rgba(183,121,31,.12);border:1px solid rgba(183,121,31,.18);}
  .ft-ct{font-family:var(--fd);font-size:1.02rem;font-weight:900;letter-spacing:-.02em;color:var(--ink);}
  .ft-cs{font-size:.77rem;color:var(--ink3);margin-top:2px;}
  .ft-cb{padding:22px 24px;}

  /* ──────────────────────────────────────────────────────────────────────────
     WEBCAM
  ────────────────────────────────────────────────────────────────────────── */
  .ft-cam{
    position:relative;border-radius:14px;overflow:hidden;
    background:#05070a;
    border:1px solid rgba(184,213,243,.80);
    aspect-ratio:4/3;margin-bottom:16px;
    box-shadow:inset 0 2px 10px rgba(0,0,0,0.22), 0 16px 32px rgba(9,30,66,.12);
  }
  .ft-corners{position:absolute;width:156px;height:156px;top:50%;left:50%;transform:translate(-50%,-50%);z-index:3;pointer-events:none;}
  .ft-scan{
    position:absolute;left:calc(50% - 72px);width:144px;height:2px;
    background:linear-gradient(90deg,transparent,rgba(20,184,212,.95),transparent);
    animation:scanMove 2.8s var(--ease) infinite;
    z-index:4;border-radius:2px;
  }
  .ft-cam-lbl{
    position:absolute;bottom:10px;left:50%;transform:translateX(-50%);
    background:rgba(11,27,43,.55);backdrop-filter:blur(8px);
    padding:5px 12px;border-radius:999px;
    font-size:.7rem;font-weight:800;color:rgba(255,255,255,.90);
    letter-spacing:.04em;z-index:5;white-space:nowrap;
    border:1px solid rgba(255,255,255,.12);
  }

  /* ──────────────────────────────────────────────────────────────────────────
     TOGGLE / FORMS / BUTTONS
  ────────────────────────────────────────────────────────────────────────── */
  .ft-toggle{
    display:flex;gap:0;
    background:rgba(255,255,255,.55);
    border-radius:12px;border:1px solid rgba(184,213,243,.78);
    padding:4px;margin-bottom:16px;
  }
  .ft-tb{
    flex:1;padding:9px 0;border:none;background:transparent;
    font-family:var(--fb);font-size:.82rem;font-weight:900;
    cursor:pointer;border-radius:10px;
    transition:all .2s var(--ease);
    color:var(--ink3);
  }
  .ft-tb:hover{ background: rgba(29,95,211,.06); }
  .ft-tb.on{
    background:linear-gradient(135deg, rgba(29,95,211,.14), rgba(20,184,212,.10));
    color:var(--ink);
    box-shadow:0 10px 20px rgba(9,30,66,.08);
    border:1px solid rgba(29,95,211,.14);
  }

  .ft-fg{margin-bottom:14px;}
  .ft-lbl{display:block;font-size:.7rem;font-weight:900;color:var(--ink3);letter-spacing:.07em;text-transform:uppercase;margin-bottom:6px;}
  .ft-inp,.ft-sel{
    width:100%;
    background:rgba(255,255,255,.55);
    border:1.5px solid rgba(184,213,243,.90);
    border-radius:var(--r-sm);
    padding:10px 13px;color:var(--ink);
    font-family:var(--fb);font-size:.9rem;font-weight:700;
    outline:none;
    transition:border-color .2s var(--ease),background .2s var(--ease),box-shadow .2s var(--ease), transform .05s var(--ease);
  }
  .ft-inp:focus,.ft-sel:focus{
    border-color:rgba(29,95,211,.85);
    background:rgba(255,255,255,.82);
    box-shadow:0 0 0 4px rgba(29,95,211,.14);
  }
  .ft-inp:active,.ft-sel:active{transform:translateY(1px);}
  .ft-inp::placeholder{color:var(--ink3);opacity:.55;}
  .ft-sel{
    cursor:pointer;appearance:none;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%235b748a' stroke-width='1.6' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
    background-repeat:no-repeat;background-position:right 13px center;padding-right:36px;
  }
  .ft-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;}

  .ft-btn{
    width:100%;
    padding:13px 20px;border:none;border-radius:12px;
    background:linear-gradient(135deg, var(--accent), var(--accent-2));
    color:white;font-family:var(--fd);font-size:1rem;font-weight:900;letter-spacing:-.02em;
    cursor:pointer;
    transition:transform .18s var(--ease), box-shadow .18s var(--ease), filter .18s var(--ease);
    display:flex;align-items:center;justify-content:center;gap:8px;
    box-shadow:0 14px 32px rgba(29,95,211,.28);
  }
  .ft-btn:hover:not(:disabled){
    transform:translateY(-1px);
    box-shadow:0 18px 40px rgba(29,95,211,.34);
    filter:saturate(1.03);
  }
  .ft-btn:active:not(:disabled){transform:translateY(0);}
  .ft-btn:disabled{
    background:linear-gradient(135deg, rgba(29,95,211,.35), rgba(20,184,212,.30));
    color:rgba(255,255,255,.75);cursor:not-allowed;
    box-shadow:none;transform:none;
  }
  .ft-btn2{
    width:100%;
    padding:11px 20px;
    border:1.5px solid rgba(184,213,243,.95);
    border-radius:12px;
    background:rgba(255,255,255,.72);
    color:var(--ink2);
    font-family:var(--fb);font-size:.87rem;font-weight:900;
    cursor:pointer;transition:all .2s var(--ease);margin-top:8px;
  }
  .ft-btn2:hover{
    border-color:rgba(29,95,211,.65);
    color:var(--accent);
    background:rgba(29,95,211,.08);
  }

  /* ── LOADING DOTS ── */
  .ft-dots{display:flex;gap:4px;align-items:center;}
  .ft-dot{width:5px;height:5px;border-radius:50%;background:currentColor;animation:dotB 1.2s ease infinite;}
  .ft-dot:nth-child(2){animation-delay:.15s;} .ft-dot:nth-child(3){animation-delay:.3s;}

  /* ──────────────────────────────────────────────────────────────────────────
     STATUS / RESULT
  ────────────────────────────────────────────────────────────────────────── */
  .ft-sc{
    padding:13px 16px;border-radius:12px;margin-bottom:13px;
    display:flex;align-items:flex-start;gap:10px;
    border:1.5px solid;animation:fadeIn .3s var(--ease);
  }
  .ft-sc.idle{background:rgba(255,255,255,.55);border-color:rgba(184,213,243,.85);}
  .ft-sc.ok{background:var(--green-lt);border-color:rgba(22,138,74,.25);}
  .ft-sc.err{background:var(--red-lt);border-color:rgba(196,42,42,.25);}
  .ft-sc.blink{background:var(--amber-lt);border-color:rgba(183,121,31,.25);}
  .ft-sc.info,.ft-sc.processing{background:var(--blue-lt);border-color:rgba(29,95,211,.20);}
  .ft-si{font-size:17px;flex-shrink:0;line-height:1.35;}
  .ft-st{font-size:.87rem;font-weight:800;line-height:1.45;}
  .ft-sc.idle .ft-st,.ft-sc.processing .ft-st{color:var(--ink3);}
  .ft-sc.ok .ft-st{color:var(--green);}
  .ft-sc.err .ft-st{color:var(--red);}
  .ft-sc.blink .ft-st{color:var(--amber);}
  .ft-sc.info .ft-st{color:var(--blue);}

  .ft-blink{
    padding:20px;background:var(--amber-lt);
    border:1.5px solid rgba(183,121,31,.25);
    border-radius:14px;text-align:center;margin-bottom:13px;
    animation:fadeUp .3s var(--ease);
  }
  .ft-blink-eye{font-size:38px;animation:blink 1.1s ease-in-out infinite;display:block;margin-bottom:8px;}
  .ft-blink-t{font-family:var(--fd);font-size:1rem;font-weight:900;color:var(--amber);letter-spacing:-.02em;margin-bottom:4px;}
  .ft-blink-s{font-size:.79rem;color:var(--ink3);font-weight:700;}

  .ft-result{
    background:rgba(255,255,255,.78);
    border:1.5px solid rgba(22,138,74,.20);
    border-radius:14px;overflow:hidden;
    animation:successPop .45s var(--ease);margin-bottom:13px;
    box-shadow:0 18px 40px rgba(9,30,66,.10);
  }
  .ft-rh{
    background:rgba(22,138,74,.10);
    padding:16px 18px;
    display:flex;align-items:center;gap:12px;
    border-bottom:1px solid rgba(22,138,74,.14);
  }
  .ft-ravi{
    width:48px;height:48px;border-radius:50%;
    background:linear-gradient(135deg, var(--accent), var(--accent-2));
    display:flex;align-items:center;justify-content:center;
    font-size:22px;flex-shrink:0;
    border:2px solid rgba(255,255,255,.9);
    box-shadow:0 10px 20px rgba(29,95,211,.20);
  }
  .ft-rname{font-family:var(--fd);font-size:1.1rem;font-weight:900;letter-spacing:-.02em;color:var(--ink);}
  .ft-rbadge{display:inline-flex;align-items:center;gap:5px;font-size:.71rem;font-weight:900;color:var(--green);margin-top:3px;}
  .ft-rb{padding:14px 18px;}
  .ft-rgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;}
  .ft-rf{
    background:rgba(255,255,255,.60);
    border:1px solid rgba(184,213,243,.85);
    border-radius:10px;padding:11px 13px;
  }
  .ft-rv{font-family:var(--fd);font-size:.94rem;font-weight:900;color:var(--ink);letter-spacing:-.02em;}
  .ft-rk{font-size:.67rem;font-weight:900;color:var(--ink3);text-transform:uppercase;letter-spacing:.06em;margin-top:2px;}

  /* ──────────────────────────────────────────────────────────────────────────
     TIPS
  ────────────────────────────────────────────────────────────────────────── */
  .ft-tips{list-style:none;}
  .ft-tip{display:flex;align-items:flex-start;gap:10px;padding:10px 0;border-bottom:1px solid rgba(184,213,243,.75);font-size:.82rem;color:var(--ink2);line-height:1.55;font-weight:700;}
  .ft-tip:last-child{border-bottom:none;padding-bottom:0;}
  .ft-tip-ic{
    width:28px;height:28px;border-radius:8px;
    background:rgba(29,95,211,.10);
    border:1px solid rgba(29,95,211,.16);
    display:flex;align-items:center;justify-content:center;
    font-size:14px;flex-shrink:0;margin-top:1px;
  }

  /* ──────────────────────────────────────────────────────────────────────────
     FOOTER
  ────────────────────────────────────────────────────────────────────────── */
  .ft-footer{
    background:linear-gradient(135deg, #061a33, #05243d);
    padding:34px 48px;
    display:flex;align-items:center;justify-content:space-between;
    font-size:.78rem;color:rgba(255,255,255,.55);
    border-top:1px solid rgba(255,255,255,.10);
  }
  .ft-footer-logo{font-family:var(--fd);font-size:1.12rem;font-weight:900;color:white;letter-spacing:-.03em;}
  .ft-footer-logo span{color:var(--accent-2);}

  /* ──────────────────────────────────────────────────────────────────────────
     RESPONSIVE
  ────────────────────────────────────────────────────────────────────────── */
  @media(max-width:900px){
    .ft-grid{grid-template-columns:1fr}
    .ft-stats{grid-template-columns:repeat(2,1fr)}
    .ft-nav,.ft-hero,.ft-section,.ft-footer{padding-left:20px;padding-right:20px}
  }
  @media(max-width:720px){
    .ft-nav-links{display:none;}
    .ft-hero-card{ padding: 18px 16px 6px; }
  }
  @media(max-width:540px){
    .ft-rgrid{grid-template-columns:1fr 1fr}
  }
`;

function injectCSS() {
  if (document.getElementById("ft-css")) return;
  const el = document.createElement("style");
  el.id = "ft-css";
  el.textContent = CSS;
  document.head.appendChild(el);
}

const ScanCorners = () => (
  <svg className="ft-corners" viewBox="0 0 156 156" fill="none">
    <path d="M8 42L8 8L42 8" stroke="rgba(20,184,212,0.95)" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M114 8L148 8L148 42" stroke="rgba(20,184,212,0.95)" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M8 114L8 148L42 148" stroke="rgba(20,184,212,0.95)" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M114 148L148 148L148 114" stroke="rgba(20,184,212,0.95)" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

function getStatusType(s) {
  if (!s || s === "Ready") return "idle";
  const l = s.toLowerCase();
  if (l.includes("processing") || l.includes("detecting")) return "processing";
  if (l.includes("✅") || l.includes("success") || l.includes("recorded") || l.includes("registered")) return "ok";
  if (l.includes("error") || l.includes("fail") || l.includes("not recognized") || l.includes("denied")) return "err";
  if (l.includes("blink")) return "blink";
  return "info";
}

function statusIcon(t) {
  return { idle: "○", ok: "✓", err: "✕", blink: "👁", info: "→", processing: "…" }[t] || "→";
}

function App() {
  injectCSS();

  // "Routing" (no react-router needed)
  const [activePage, setActivePage] = useState("dashboard"); // dashboard | recognition | reports | settings
  const [pageAnimKey, setPageAnimKey] = useState(0);

  useEffect(() => {
    setPageAnimKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activePage]);

  // ─── Existing logic/state ───────────────────────────────────────────────────
  const webcamRef = useRef(null);
  const [status, setStatus] = useState("Ready");
  const [detectedUser, setDetectedUser] = useState(null);
  const [registerMode, setRegisterMode] = useState(false);
  const [name, setName] = useState("");
  const [roll, setRoll] = useState("");
  const [dept, setDept] = useState("CSE");
  const [semester, setSemester] = useState(1);
  const [subject, setSubject] = useState("maths");
  const [blinkInProgress, setBlinkInProgress] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const getFormDataFromWebcam = async () => {
    const imageSrc = webcamRef.current.getScreenshot();
    const blob = await fetch(imageSrc).then((r) => r.blob());
    const fd = new FormData();
    fd.append("file", blob, "frame.jpg");
    return fd;
  };

  const handleError = (error) => {
    const msg = error?.response?.data?.detail || error?.response?.data?.message || error.message || "Server error";
    setStatus(`Error: ${msg}`);
    setBlinkInProgress(false);
  };

  const handleRegister = async (formData) => {
    const response = await axios.post(`${API_BASE}/register`, formData, {
      headers: { "Content-Type": "multipart/form-data", "X-User-Name": name, "X-User-Roll": roll, "X-User-Dept": dept },
    });
    const data = response.data;
    if (!data.registered) { setStatus(data.message || "Registration failed"); return; }
    setStatus("User registered successfully ✅");
    setRegisterMode(false);
    setName(""); setRoll("");
  };

  const startBlinkDetection = (userId) => {
    let attempts = 0;
    const maxAttempts = 25;
    const intervalId = setInterval(async () => {
      if (attempts >= maxAttempts) {
        clearInterval(intervalId);
        setBlinkInProgress(false);
        setStatus("Blink timeout. Try again.");
        return;
      }
      try {
        const formData = await getFormDataFromWebcam();
        const response = await axios.post(
          `${API_BASE}/blink_challenge?user_id=${userId}`, formData,
          { headers: { "Content-Type": "multipart/form-data", "X-Branch": dept, "X-Semester": semester, "X-Subject": subject } }
        );
        if (response.data.blinked) {
          clearInterval(intervalId);
          setBlinkInProgress(false);
          setStatus(response.data.message || "Attendance Recorded ✅");
        } else if (response.data.message) {
          clearInterval(intervalId);
          setBlinkInProgress(false);
          setStatus(response.data.message);
        }
      } catch (err) {
        clearInterval(intervalId);
        setBlinkInProgress(false);
        setStatus("Blink challenge failed.");
      }
      attempts++;
    }, 500);
  };

  const handleRecognition = async (formData) => {
    const response = await axios.post(`${API_BASE}/recognize`, formData, {
      headers: { "Content-Type": "multipart/form-data", "X-Branch": dept, "X-Semester": semester, "X-Subject": subject },
    });
    const data = response.data;
    if (!data.recognized) { setStatus(data.message || "Face not recognized"); return; }
    setDetectedUser(data.user);
    setStatus("Face recognized. Please blink 👁");
    setBlinkInProgress(true);
    startBlinkDetection(data.user.id);
  };

  const capture = async () => {
    setStatus("Processing...");
    setDetectedUser(null);
    setIsLoading(true);
    try {
      const formData = await getFormDataFromWebcam();
      if (registerMode) await handleRegister(formData);
      else await handleRecognition(formData);
    } catch (error) {
      handleError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const sType = getStatusType(status);

  const goRecognition = () => setActivePage("recognition");

  return (
    <div>
      {/* ── NAV ── */}
      <nav className="ft-nav">
        <div className="ft-logo" style={{ cursor: "pointer" }} onClick={() => setActivePage("dashboard")}>
          <div className="ft-logo-badge">🎯</div>
          Face<span>Track</span>
        </div>

        <div className="ft-nav-links">
          <button className={`ft-nav-btn ${activePage === "dashboard" ? "active" : ""}`} onClick={() => setActivePage("dashboard")}>
            Dashboard
          </button>
          <button className={`ft-nav-btn ${activePage === "recognition" ? "active" : ""}`} onClick={goRecognition}>
            Face Recognition
          </button>
          <button className={`ft-nav-btn ${activePage === "reports" ? "active" : ""}`} onClick={() => setActivePage("reports")}>
            Reports
          </button>
          <button className={`ft-nav-btn ${activePage === "settings" ? "active" : ""}`} onClick={() => setActivePage("settings")}>
            Settings
          </button>
        </div>

        <div className="ft-nav-pill">
          <div className="ft-live-dot" />
          System Active
        </div>
      </nav>

      {/* ── PAGE CONTENT ── */}
      <div key={pageAnimKey} className="ft-page ft-page-enter">
        {activePage === "dashboard" && (
          <>
            {/* HERO (Upgraded) */}
            <section className="ft-hero">
              <div className="ft-hero-inner">
                <div className="ft-hero-card">
                  <div className="ft-eyebrow">✦ AI-Powered Face Recognition</div>
                  <h1>
                    Smart Attendance,<br /><em>Zero Effort</em>
                  </h1>
                  <p>
                    Mark attendance in under 2 seconds using real-time facial recognition.
                    Secure, accurate, and completely contactless.
                  </p>

                  <div className="ft-hero-ctaRow">
                    <button className="ft-hero-cta primary" onClick={goRecognition}>
                      ⚡ Open Face Recognition
                    </button>
                    <button className="ft-hero-cta secondary" onClick={() => window.scrollTo({ top: 650, behavior: "smooth" })}>
                      Learn How It Works →
                    </button>
                  </div>

                  <div className="ft-pills">
                    {["🧠 FaceNet Deep Learning", "👁 Blink Anti-Spoofing", "⚡ 2-Second Recognition", "🔒 Secure & Private"].map(p => (
                      <div key={p} className="ft-pill">{p}</div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* STATS */}
            <div className="ft-stats">
              {[
                { n: "99", sup: ".4%", l: "Recognition Accuracy" },
                { n: "<2", sup: "s", l: "Avg. Detection Time" },
                { n: "500", sup: "+", l: "Students Supported" },
                { n: "0", sup: "", l: "Manual Entry Required" },
              ].map((s, i) => (
                <div key={i} className="ft-stat" style={{ animationDelay: `${i * 0.07}s` }}>
                  <div className="ft-stat-n">{s.n}<span>{s.sup}</span></div>
                  <div className="ft-stat-l">{s.l}</div>
                </div>
              ))}
            </div>

            {/* Quick CTA section (Dashboard) */}
            <section className="ft-section" style={{ paddingTop: 48 }}>
              <div className="ft-section-inner">
                <div className="ft-section-head">
                  <div>
                    <div className="ft-section-title">Get started</div>
                    <div className="ft-section-sub">Open the Face Recognition workspace to mark attendance or register students.</div>
                  </div>
                  <button className="ft-btn" style={{ width: 260 }} onClick={goRecognition}>
                    ⚡ Open Face Recognition
                  </button>
                </div>

                <div className="ft-card">
                  <div className="ft-ch">
                    <div className="ft-ci bl">🧭</div>
                    <div>
                      <div className="ft-ct">Professional workflow</div>
                      <div className="ft-cs">Guided steps, smoother transitions, and a clean UI</div>
                    </div>
                  </div>
                  <div className="ft-cb" style={{ color: "var(--ink2)", fontWeight: 700, lineHeight: 1.7 }}>
                    Use the <b>Face Recognition</b> tab in the navbar. You can switch between <b>Mark Attendance</b> and{" "}
                    <b>Register Student</b>, while the status panel streams results from the backend.
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {activePage === "recognition" && (
          <section className="ft-section">
            <div className="ft-section-inner">
              <div className="ft-section-head">
                <div>
                  <div className="ft-section-title">Face Recognition</div>
                  <div className="ft-section-sub">Mark attendance or register a student with liveness (blink) verification.</div>
                </div>
                <button
                  className="ft-btn2"
                  style={{ width: 220 }}
                  onClick={() => {
                    setStatus("Ready");
                    setDetectedUser(null);
                    setBlinkInProgress(false);
                  }}
                  disabled={isLoading || blinkInProgress}
                >
                  Reset Session
                </button>
              </div>

              <div className="ft-grid">
                {/* LEFT — Camera */}
                <div>
                  <div className="ft-card">
                    <div className="ft-ch">
                      <div className="ft-ci or">📷</div>
                      <div>
                        <div className="ft-ct">Live Scanner</div>
                        <div className="ft-cs">Keep face centered and well-lit</div>
                      </div>
                    </div>
                    <div className="ft-cb">
                      <div className="ft-cam">
                        <Webcam
                          audio={false}
                          ref={webcamRef}
                          screenshotFormat="image/jpeg"
                          videoConstraints={{ facingMode: "user" }}
                          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        />
                        <ScanCorners />
                        <div className="ft-scan" />
                        <div className="ft-cam-lbl">
                          {blinkInProgress ? "👁 Blink Detection Active" : registerMode ? "📸 Registration Mode" : "🔍 Recognition Mode"}
                        </div>
                      </div>

                      <div className="ft-toggle">
                        <button
                          className={`ft-tb${!registerMode ? " on" : ""}`}
                          onClick={() => { setRegisterMode(false); setDetectedUser(null); }}
                          disabled={blinkInProgress}
                        >
                          Mark Attendance
                        </button>
                        <button
                          className={`ft-tb${registerMode ? " on" : ""}`}
                          onClick={() => { setRegisterMode(true); setDetectedUser(null); }}
                          disabled={blinkInProgress}
                        >
                          Register Student
                        </button>
                      </div>

                      <button className="ft-btn" onClick={capture} disabled={blinkInProgress || isLoading}>
                        {isLoading ? (
                          <>
                            <span className="ft-dots"><span className="ft-dot" /><span className="ft-dot" /><span className="ft-dot" /></span>
                            Processing
                          </>
                        ) : blinkInProgress ? (
                          <>
                            <span style={{ animation: "blink 1s infinite", display: "inline-block" }}>👁</span>
                            Detecting Blink...
                          </>
                        ) : registerMode ? "✦ Register This Face" : "⚡ Mark Attendance"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* RIGHT */}
                <div className="ft-right">
                  {/* Registration form */}
                  {registerMode && (
                    <div className="ft-card" style={{ animation: "fadeUp .3s var(--ease)" }}>
                      <div className="ft-ch">
                        <div className="ft-ci bl">🎓</div>
                        <div>
                          <div className="ft-ct">Student Registration</div>
                          <div className="ft-cs">Enter details before capturing</div>
                        </div>
                      </div>
                      <div className="ft-cb">
                        <div className="ft-row">
                          <div className="ft-fg">
                            <label className="ft-lbl">Full Name</label>
                            <input className="ft-inp" type="text" placeholder="Arjun Sharma" value={name} onChange={e => setName(e.target.value)} />
                          </div>
                          <div className="ft-fg">
                            <label className="ft-lbl">Roll Number</label>
                            <input className="ft-inp" type="text" placeholder="CS2023042" value={roll} onChange={e => setRoll(e.target.value)} />
                          </div>
                        </div>
                        <div className="ft-fg">
                          <label className="ft-lbl">Department</label>
                          <select className="ft-sel" value={dept} onChange={e => setDept(e.target.value)}>
                            <option value="CSE">Computer Science (CSE)</option>
                            <option value="IT">Information Technology (IT)</option>
                            <option value="EEE">Electrical & Electronics (EEE)</option>
                            <option value="ECE">Electronics & Communication (ECE)</option>
                            <option value="MECH">Mechanical Engineering (MECH)</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Attendance form */}
                  {!registerMode && (
                    <div className="ft-card" style={{ animation: "fadeUp .3s var(--ease)" }}>
                      <div className="ft-ch">
                        <div className="ft-ci bl">📚</div>
                        <div>
                          <div className="ft-ct">Class Details</div>
                          <div className="ft-cs">Select branch, semester & subject</div>
                        </div>
                      </div>
                      <div className="ft-cb">
                        <div className="ft-row">
                          <div className="ft-fg">
                            <label className="ft-lbl">Department</label>
                            <select className="ft-sel" value={dept} onChange={e => setDept(e.target.value)}>
                              <option value="CSE">CSE</option>
                              <option value="IT">IT</option>
                              <option value="EEE">EEE</option>
                              <option value="ECE">ECE</option>
                              <option value="MECH">MECH</option>
                            </select>
                          </div>
                          <div className="ft-fg">
                            <label className="ft-lbl">Semester</label>
                            <select className="ft-sel" value={semester} onChange={e => setSemester(parseInt(e.target.value))}>
                              <option value={1}>Semester 1</option>
                              <option value={2}>Semester 2</option>
                            </select>
                          </div>
                        </div>
                        <div className="ft-fg">
                          <label className="ft-lbl">Subject</label>
                          {semester === 1 ? (
                            <select className="ft-sel" value={subject} onChange={e => setSubject(e.target.value)}>
                              <option value="maths">Mathematics</option>
                              <option value="physics">Physics</option>
                              <option value="chemistry">Chemistry</option>
                              <option value="c programming">C Programming</option>
                              <option value="os">Operating Systems</option>
                            </select>
                          ) : (
                            <select className="ft-sel" value={subject} onChange={e => setSubject(e.target.value)}>
                              <option value="dbms">Database Management (DBMS)</option>
                              <option value="web">Web Technologies</option>
                              <option value="oops">Object Oriented Programming</option>
                              <option value="python">Python Programming</option>
                              <option value="java">Java Programming</option>
                            </select>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Status */}
                  <div className="ft-card">
                    <div className="ft-ch">
                      <div className="ft-ci gr">📡</div>
                      <div>
                        <div className="ft-ct">Recognition Status</div>
                        <div className="ft-cs">Live output from the AI system</div>
                      </div>
                    </div>
                    <div className="ft-cb">
                      <div className={`ft-sc ${sType}`}>
                        <div className="ft-si">{statusIcon(sType)}</div>
                        <div className="ft-st">{status}</div>
                      </div>

                      {blinkInProgress && (
                        <div className="ft-blink">
                          <span className="ft-blink-eye">👁</span>
                          <div className="ft-blink-t">Blink to Confirm Identity</div>
                          <div className="ft-blink-s">Blink naturally — this prevents photo spoofing</div>
                        </div>
                      )}

                      {detectedUser && !blinkInProgress && (
                        <div className="ft-result">
                          <div className="ft-rh">
                            <div className="ft-ravi">😊</div>
                            <div>
                              <div className="ft-rname">{detectedUser.name}</div>
                              <div className="ft-rbadge">✓ Verified · {new Date().toLocaleTimeString()}</div>
                            </div>
                          </div>
                          <div className="ft-rb">
                            <div className="ft-rgrid">
                              <div className="ft-rf"><div className="ft-rv">{detectedUser.roll_number}</div><div className="ft-rk">Roll No.</div></div>
                              <div className="ft-rf"><div className="ft-rv">{detectedUser.department}</div><div className="ft-rk">Department</div></div>
                              <div className="ft-rf"><div className="ft-rv">#{detectedUser.id}</div><div className="ft-rk">Student ID</div></div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Tips */}
                  <div className="ft-card">
                    <div className="ft-ch">
                      <div className="ft-ci am">💡</div>
                      <div>
                        <div className="ft-ct">Tips for Best Results</div>
                        <div className="ft-cs">Follow these for accurate recognition</div>
                      </div>
                    </div>
                    <div className="ft-cb">
                      <ul className="ft-tips">
                        {[
                          ["🌤", "Ensure good, even lighting on your face — avoid strong backlighting."],
                          ["👀", "Look directly at the camera and keep your face within the scan frame."],
                          ["🚫", "Remove glasses or masks if recognition fails on the first attempt."],
                          ["👁", "Blink slowly and naturally when prompted — no need to exaggerate."],
                          ["📏", "Sit 40–70 cm from the screen for optimal face detection distance."],
                        ].map(([icon, text], i) => (
                          <li key={i} className="ft-tip">
                            <div className="ft-tip-ic">{icon}</div>
                            <span>{text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </section>
        )}

        {activePage === "reports" && (
          <section className="ft-section">
            <div className="ft-section-inner">
              <div className="ft-section-head">
                <div>
                  <div className="ft-section-title">Reports</div>
                  <div className="ft-section-sub">This section can show attendance analytics and export options.</div>
                </div>
              </div>

              <div className="ft-card">
                <div className="ft-ch">
                  <div className="ft-ci bl">📈</div>
                  <div>
                    <div className="ft-ct">Coming soon</div>
                    <div className="ft-cs">Hook this up to your backend reporting endpoints</div>
                  </div>
                </div>
                <div className="ft-cb" style={{ color: "var(--ink2)", fontWeight: 750, lineHeight: 1.8 }}>
                  You can add filters like Department, Semester, Subject and date range, then show charts/tables.
                </div>
              </div>
            </div>
          </section>
        )}

        {activePage === "settings" && (
          <section className="ft-section">
            <div className="ft-section-inner">
              <div className="ft-section-head">
                <div>
                  <div className="ft-section-title">Settings</div>
                  <div className="ft-section-sub">Configure system options and API base URL.</div>
                </div>
              </div>

              <div className="ft-card">
                <div className="ft-ch">
                  <div className="ft-ci am">⚙️</div>
                  <div>
                    <div className="ft-ct">Coming soon</div>
                    <div className="ft-cs">Add theme switcher, roles, and environment config</div>
                  </div>
                </div>
                <div className="ft-cb" style={{ color: "var(--ink2)", fontWeight: 750, lineHeight: 1.8 }}>
                  If you want, I can add a real routing setup using <b>react-router</b> + animated transitions.
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* ── FOOTER ── */}
      <footer className="ft-footer">
        <div className="ft-footer-logo">Face<span>Track</span></div>
        <div>AI-Powered Attendance · FaceNet + MediaPipe</div>
        <div>© {new Date().getFullYear()} FaceTrack</div>
      </footer>
    </div>
  );
}

export default App;