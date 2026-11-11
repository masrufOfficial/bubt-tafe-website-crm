"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Activity, Eye, Users, RefreshCw, Globe, TrendingUp } from "lucide-react";

export interface DailyVisitPoint {
  date: string;
  label: string;
  visits: number;
  uniqueVisitors: number;
  ieltsVisits: number;
}

export interface VisitorAnalyticsData {
  totalVisits: number;
  uniqueVisitors: number;
  ieltsVisits: number;
  todayVisits: number;
  todayUniqueVisitors: number;
  dailySeries: DailyVisitPoint[];
  topPages: Array<{ path: string; count: number }>;
}

interface VisitorAnalyticsCardProps {
  accent?: "navy" | "crimson";
  title?: string;
  subtitle?: string;
  onAnalyticsLoaded?: (data: VisitorAnalyticsData) => void;
}

export default function VisitorAnalyticsCard({
  accent = "navy",
  title = "Website Visitor Traffic",
  subtitle = "Live PostgreSQL visitor analytics across public & IELTS portals",
  onAnalyticsLoaded,
}: VisitorAnalyticsCardProps) {
  const [days, setDays] = useState<7 | 14 | 30>(14);
  const [data, setData] = useState<VisitorAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const fetchAnalytics = useCallback(async (selectedDays: 7 | 14 | 30) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics?days=${selectedDays}&_t=${Date.now()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        const parsed: VisitorAnalyticsData = {
          totalVisits: Number(json.totalVisits || 0),
          uniqueVisitors: Number(json.uniqueVisitors || 0),
          ieltsVisits: Number(json.ieltsVisits || 0),
          todayVisits: Number(json.todayVisits || 0),
          todayUniqueVisitors: Number(json.todayUniqueVisitors || 0),
          dailySeries: Array.isArray(json.dailySeries) ? json.dailySeries : [],
          topPages: Array.isArray(json.topPages) ? json.topPages : [],
        };
        setData(parsed);
        if (onAnalyticsLoaded) onAnalyticsLoaded(parsed);
      }
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
    }
  }, [onAnalyticsLoaded]);

  useEffect(() => {
    void fetchAnalytics(days);
  }, [days, fetchAnalytics]);

  const series = data?.dailySeries || [];
  const maxVal = Math.max(4, ...series.map((d) => Math.max(d.visits, d.uniqueVisitors)));
  const yTicks = [maxVal, Math.round(maxVal * 0.66), Math.round(maxVal * 0.33), 0];

  const primaryStroke = accent === "crimson" ? "#df5647" : "#0b2860";
  const primaryBar = accent === "crimson" ? "from-[#df5647] to-[#e76c5e]" : "from-[#0b2860] to-[#1d4ed8]";
  const badgeBg = accent === "crimson" ? "bg-red-50 text-[#df5647] border-red-200" : "bg-sky-50 text-[#0b2860] border-sky-200";

  // Build smooth SVG polyline/area coordinates across viewBox 700x200
  const chartW = 700;
  const chartH = 190;
  const padX = 20;
  const padY = 18;
  const usableW = chartW - padX * 2;
  const usableH = chartH - padY * 2;

  const points = series.map((pt, idx) => {
    const x = series.length <= 1 ? chartW / 2 : padX + (idx / (series.length - 1)) * usableW;
    const y = padY + usableH - (pt.visits / maxVal) * usableH;
    const yUnique = padY + usableH - (pt.uniqueVisitors / maxVal) * usableH;
    return { x, y, yUnique, ...pt };
  });

  const linePath =
    points.length > 0
      ? points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")
      : "";
  const areaPath =
    points.length > 0
      ? `${linePath} L${points[points.length - 1].x.toFixed(1)},${(padY + usableH).toFixed(1)} L${points[0].x.toFixed(1)},${(padY + usableH).toFixed(1)} Z`
      : "";
  const uniqueLinePath =
    points.length > 0
      ? points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.yUnique.toFixed(1)}`).join(" ")
      : "";

  const activePoint = hoveredIdx !== null && points[hoveredIdx] ? points[hoveredIdx] : points[points.length - 1] || null;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 ${badgeBg}`}>
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-extrabold text-base sm:text-lg text-slate-900">{title}</h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Tracking
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold">
            {([7, 14, 30] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  days === d ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {d}D
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void fetchAnalytics(days)}
            title="Refresh visitor analytics"
            className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            <span>Total Page Visits</span>
            <Eye className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono mt-1">
            {(data?.totalVisits ?? 0).toLocaleString()}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">All-time recorded views</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            <span>Unique Visitors</span>
            <Users className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-[#0b2860] font-mono mt-1">
            {(data?.uniqueVisitors ?? 0).toLocaleString()}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Distinct browser sessions</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100">
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
            <span>Today&apos;s Visits</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-800 font-mono mt-1">
            {(data?.todayVisits ?? 0).toLocaleString()}
          </div>
          <div className="text-[10px] text-emerald-700/80 mt-0.5">
            {(data?.todayUniqueVisitors ?? 0).toLocaleString()} unique today
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100">
          <div className="flex items-center justify-between text-[11px] font-bold text-amber-800 uppercase tracking-wider">
            <span>IELTS Portal Views</span>
            <Globe className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-amber-900 font-mono mt-1">
            {(data?.ieltsVisits ?? 0).toLocaleString()}
          </div>
          <div className="text-[10px] text-amber-700/80 mt-0.5">Mock test &amp; portal pages</div>
        </div>
      </div>

      {/* Main Chart Canvas */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: primaryStroke }} />
              Total Visits
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Unique Visitors
            </span>
          </div>

          {activePoint && (
            <div className="px-3 py-1 rounded-xl bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 shadow-2xs">
              <span className="font-bold text-slate-900">{activePoint.label}</span> &bull;{" "}
              <span className="font-mono text-[#0b2860]">{activePoint.visits}</span> visits &bull;{" "}
              <span className="font-mono text-emerald-700">{activePoint.uniqueVisitors}</span> unique &bull;{" "}
              <span className="font-mono text-[#df5647]">{activePoint.ieltsVisits}</span> IELTS
            </div>
          )}
        </div>

        {/* SVG Line + Bar Hybrid Chart */}
        <div className="relative flex gap-2 items-stretch">
          <div className="flex flex-col justify-between text-[10px] font-mono text-slate-400 py-3 pr-1 select-none shrink-0 text-right w-8">
            {yTicks.map((t, idx) => (
              <span key={idx}>{t}</span>
            ))}
          </div>

          <div className="flex-1 min-w-0">
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-44 sm:h-52 overflow-visible">
              <defs>
                <linearGradient id={`visitFill-${accent}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={primaryStroke} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={primaryStroke} stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines */}
              {[0, 0.33, 0.66, 1].map((ratio, i) => {
                const gy = padY + ratio * usableH;
                return (
                  <line
                    key={i}
                    x1={padX}
                    x2={chartW - padX}
                    y1={gy}
                    y2={gy}
                    stroke="#e2e8f0"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Area + Lines */}
              {areaPath && <path d={areaPath} fill={`url(#visitFill-${accent})`} />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke={primaryStroke}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {uniqueLinePath && (
                <path
                  d={uniqueLinePath}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.2"
                  strokeDasharray="5 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Data Points + Hover Hit Zones */}
              {points.map((pt, idx) => {
                const barW = Math.max(8, usableW / Math.max(points.length, 1) - 4);
                const isHovered = hoveredIdx === idx;
                return (
                  <g
                    key={pt.date}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    {isHovered && (
                      <line
                        x1={pt.x}
                        x2={pt.x}
                        y1={padY}
                        y2={padY + usableH}
                        stroke="#94a3b8"
                        strokeWidth="1"
                        strokeDasharray="2 2"
                      />
                    )}
                    <rect
                      x={pt.x - barW / 2}
                      y={padY}
                      width={barW}
                      height={usableH}
                      fill="transparent"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 5.5 : 3.5}
                      fill={primaryStroke}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.yUnique}
                      r={isHovered ? 4.5 : 2.8}
                      fill="#10b981"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}
            </svg>

            {/* X-Axis Labels */}
            <div className="flex items-center justify-between px-2 pt-1 text-[10px] font-mono text-slate-400">
              {series.length > 0 && (
                <>
                  <span>{series[0]?.label}</span>
                  {series.length > 4 && <span>{series[Math.floor(series.length / 2)]?.label}</span>}
                  <span>{series[series.length - 1]?.label}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mini Bar Breakdown + Top Visited Routes */}
        {data && data.topPages.length > 0 && (
          <div className="pt-2 border-t border-slate-200/70 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] mr-1">Top Routes:</span>
            {data.topPages.map((pg) => (
              <span
                key={pg.path}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-slate-700 font-medium"
              >
                <span className="font-mono text-slate-800">{pg.path}</span>
                <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-bold bg-gradient-to-r ${primaryBar} text-white`}>
                  {pg.count}
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

