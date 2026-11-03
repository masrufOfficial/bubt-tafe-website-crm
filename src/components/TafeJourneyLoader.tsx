"use client";

import React, { useState, useEffect } from "react";

export interface TafeJourneyLoaderProps {
  fullScreen?: boolean;
  duration?: number;
  onFinish?: () => void;
  className?: string;
  message?: string;
  subMessage?: string;
}

/**
 * ====================================================================
 * COMPACT ANIMATED BUBT GATE (No Text, Pure Architectural Vector)
 * Matches the user's uploaded image:
 * - Stepped emerald green cornices and fluted columns
 * - Terracotta arched towers and grand center arch
 * - Horizontal emerald cross-beam (NO text)
 * - Open decorative metal gate leaves
 * - Subtle, elegant architectural floating & shimmer animation
 * ====================================================================
 */
function CompactBubtGate() {
  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <svg
        width="170"
        height="126"
        viewBox="0 0 380 280"
        fill="none"
        className="overflow-visible filter drop-shadow-sm"
      >
        <defs>
          {/* Subtle light shimmer sweep */}
          <linearGradient id="gateShimmerSweep" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            <animate attributeName="x1" from="-150%" to="200%" dur="3s" repeatCount="indefinite" />
            <animate attributeName="x2" from="-50%" to="300%" dur="3s" repeatCount="indefinite" />
          </linearGradient>

          {/* Central Portal Warm Light Glow */}
          <radialGradient id="portalWarmGlow" cx="50%" cy="60%" r="50%">
            <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#FDE68A" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft Dynamic Ground Shadow (Expands & contracts in sync) */}
        <ellipse
          cx="190"
          cy="268"
          rx="175"
          ry="4"
          fill="#E2E8F0"
          className="animate-gate-shadow"
        />

        {/* Floating Architecture Group */}
        <g className="animate-gate-float">
          {/* ======================= 1. LEFT TOWER ======================= */}
          <g id="left-tower">
            {/* Dark Green Base Pedestal */}
            <rect x="35" y="174" width="66" height="92" fill="#005238" />
            <rect x="33" y="171" width="70" height="3.5" fill="#027552" />
            <line x1="35" y1="266" x2="101" y2="266" stroke="#003D28" strokeWidth="1" />

            {/* Terracotta Main Wall */}
            <rect x="42" y="86" width="52" height="88" fill="#D97736" />

            {/* Outer Arched Niche */}
            <path
              d="M48 171 L48 122 C48 102, 88 102, 88 122 L88 171 Z"
              fill="#B45309"
            />
            {/* Inner Arched Opening */}
            <path
              d="M52 171 L52 125 C52 110, 84 110, 84 125 L84 171 Z"
              fill="#FFFFFF"
            />

            {/* Fluted Emerald Green Columns */}
            {/* Left Column */}
            <rect x="34" y="82" width="12" height="90" fill="#00825B" />
            <line x1="37" y1="82" x2="37" y2="172" stroke="#005A3E" strokeWidth="1" />
            <line x1="40" y1="82" x2="40" y2="172" stroke="#029E6F" strokeWidth="1" />
            <line x1="43" y1="82" x2="43" y2="172" stroke="#005A3E" strokeWidth="0.8" />
            <rect x="32" y="79" width="16" height="3.5" fill="#02A574" />
            <rect x="32" y="169" width="16" height="3" fill="#005A3E" />

            {/* Right Column */}
            <rect x="90" y="82" width="12" height="90" fill="#00825B" />
            <line x1="93" y1="82" x2="93" y2="172" stroke="#005A3E" strokeWidth="1" />
            <line x1="96" y1="82" x2="96" y2="172" stroke="#029E6F" strokeWidth="1" />
            <line x1="99" y1="82" x2="99" y2="172" stroke="#005A3E" strokeWidth="0.8" />
            <rect x="88" y="79" width="16" height="3.5" fill="#02A574" />
            <rect x="88" y="169" width="16" height="3" fill="#005A3E" />

            {/* Stepped Emerald Green Cornice */}
            <rect x="26" y="72" width="84" height="8" fill="#006646" />
            <rect x="20" y="64" width="96" height="8" fill="#005238" />
            <rect x="14" y="55" width="108" height="9" fill="#007A54" />
          </g>

          {/* ======================= 2. RIGHT TOWER ======================= */}
          <g id="right-tower">
            {/* Dark Green Base Pedestal */}
            <rect x="279" y="174" width="66" height="92" fill="#005238" />
            <rect x="277" y="171" width="70" height="3.5" fill="#027552" />
            <line x1="279" y1="266" x2="345" y2="266" stroke="#003D28" strokeWidth="1" />

            {/* Terracotta Main Wall */}
            <rect x="286" y="86" width="52" height="88" fill="#D97736" />

            {/* Outer Arched Niche */}
            <path
              d="M292 171 L292 122 C292 102, 332 102, 332 122 L332 171 Z"
              fill="#B45309"
            />
            {/* Inner Arched Opening */}
            <path
              d="M296 171 L296 125 C296 110, 328 110, 328 125 L328 171 Z"
              fill="#FFFFFF"
            />

            {/* Fluted Emerald Green Columns */}
            {/* Left Column */}
            <rect x="278" y="82" width="12" height="90" fill="#00825B" />
            <line x1="281" y1="82" x2="281" y2="172" stroke="#005A3E" strokeWidth="1" />
            <line x1="284" y1="82" x2="284" y2="172" stroke="#029E6F" strokeWidth="1" />
            <line x1="287" y1="82" x2="287" y2="172" stroke="#005A3E" strokeWidth="0.8" />
            <rect x="276" y="79" width="16" height="3.5" fill="#02A574" />
            <rect x="276" y="169" width="16" height="3" fill="#005A3E" />

            {/* Right Column */}
            <rect x="334" y="82" width="12" height="90" fill="#00825B" />
            <line x1="337" y1="82" x2="337" y2="172" stroke="#005A3E" strokeWidth="1" />
            <line x1="340" y1="82" x2="340" y2="172" stroke="#029E6F" strokeWidth="1" />
            <line x1="343" y1="82" x2="343" y2="172" stroke="#005A3E" strokeWidth="0.8" />
            <rect x="332" y="79" width="16" height="3.5" fill="#02A574" />
            <rect x="332" y="169" width="16" height="3" fill="#005A3E" />

            {/* Stepped Emerald Green Cornice */}
            <rect x="270" y="72" width="84" height="8" fill="#006646" />
            <rect x="264" y="64" width="96" height="8" fill="#005238" />
            <rect x="258" y="55" width="108" height="9" fill="#007A54" />
          </g>

          {/* ======================= 3. CENTER GRAND ARCH ======================= */}
          <g id="center-grand-arch">
            {/* Upper Terracotta Arch Facade */}
            <path
              d="M98 50 L98 171 L132 171 L132 136 C132 86, 248 86, 248 136 L248 171 L282 171 L282 50 Z"
              fill="#D97736"
            />

            {/* Deep Shadow Archway Molding */}
            <path
              d="M124 171 L124 132 C124 78, 256 78, 256 132 L256 171 L248 171 L248 134 C248 88, 132 88, 132 134 L132 171 Z"
              fill="#B45309"
            />

            {/* Grand Arch Central Opening with Subtle Warm Glow */}
            <path
              d="M132 171 L132 134 C132 88, 248 88, 248 134 L248 171 Z"
              fill="url(#portalWarmGlow)"
              className="animate-pulse"
            />

            {/* Stepped Emerald Green Crown Pediment */}
            <rect x="94" y="38" width="192" height="12" fill="#006646" />
            <rect x="84" y="27" width="212" height="12" fill="#005238" />
            <rect x="72" y="16" width="236" height="12" fill="#007A54" />

            {/* Horizontal Emerald Green Center Cross-Beam (NO TEXT) */}
            <rect x="98" y="167" width="184" height="22" fill="#00825B" />
            <rect x="98" y="167" width="184" height="2.5" fill="#02A574" />
            <rect x="98" y="186.5" width="184" height="2.5" fill="#005238" />

            {/* ======================= 4. OPEN METAL SECURITY GATE ======================= */}
            {/* Left Gate Wing */}
            <g id="metal-gate-left">
              <rect x="132" y="189" width="54" height="77" fill="#1E293B" opacity="0.08" />
              <rect x="132" y="189" width="54" height="77" stroke="#475569" strokeWidth="1.5" fill="none" />
              {[138, 144, 150, 156, 162, 168, 174, 180].map((bx) => (
                <line key={bx} x1={bx} y1="189" x2={bx} y2="266" stroke="#64748B" strokeWidth="1.2" />
              ))}
              <path d="M138 248 Q158 215 178 248" stroke="#94A3B8" strokeWidth="1.5" fill="none" />
              <path d="M142 248 Q158 222 174 248" stroke="#94A3B8" strokeWidth="1.2" fill="none" />
            </g>

            {/* Right Gate Wing (Open) */}
            <g id="metal-gate-right">
              <rect x="224" y="189" width="24" height="77" fill="#1E293B" opacity="0.08" />
              <rect x="224" y="189" width="24" height="77" stroke="#475569" strokeWidth="1.5" fill="none" />
              {[229, 235, 241].map((bx) => (
                <line key={bx} x1={bx} y1="189" x2={bx} y2="266" stroke="#64748B" strokeWidth="1.2" />
              ))}
            </g>
          </g>

          {/* Shimmer Light Sweep Overlay */}
          <rect
            x="14"
            y="16"
            width="352"
            height="250"
            fill="url(#gateShimmerSweep)"
            pointerEvents="none"
          />
        </g>
      </svg>
    </div>
  );
}

export default function TafeJourneyLoader({
  fullScreen = false,
  duration = 2200,
  className = "",
}: TafeJourneyLoaderProps) {
  const [progress, setProgress] = useState(0);

  // Smooth monotonic filling loop that continuously advances from 0% to 100%
  useEffect(() => {
    const step = 100 / (Math.max(duration, 1000) / 25);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 0;
        return Math.min(100, prev + step);
      });
    }, 25);

    return () => clearInterval(interval);
  }, [duration]);

  const content = (
    <div
      className={`flex flex-col items-center justify-center select-none bg-white p-2 ${className}`}
    >
      {/* =========================================================
          1. COMPACT ANIMATED BUBT GATE (No Text)
          ========================================================= */}
      <CompactBubtGate />

      {/* =========================================================
          2. HIGH-VISIBILITY DYNAMIC ANIMATED LOADING BAR
          ========================================================= */}
      <div className="w-56 sm:w-64 mt-6">
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/90 shadow-inner relative">
          {/* Active Filling Progress Bar with Flowing Liquid Gradient */}
          <div
            className="h-full rounded-full animate-loading-flow relative"
            style={{
              width: `${Math.max(progress, 6)}%`,
              backgroundImage:
                "linear-gradient(90deg, #005035 0%, #00825B 25%, #1E3A8A 50%, #00825B 75%, #005035 100%)",
              boxShadow: "0 0 10px rgba(0, 130, 91, 0.7), 0 0 4px rgba(30, 58, 138, 0.6)",
              transition: "width 40ms linear",
            }}
          >
            {/* High-speed sweeping light gleam across the filling bar */}
            <div
              className="absolute inset-0 w-full h-full animate-loading-sweep"
              style={{
                backgroundImage:
                  "linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.8) 50%, transparent 100%)",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );

  if (!fullScreen) {
    return content;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
      {content}
    </div>
  );
}
