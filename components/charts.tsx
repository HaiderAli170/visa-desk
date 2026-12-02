"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

/** Brand palette used by every chart, so they read as one system. */
export const CHART = {
  lagoon: "#789476",
  lagoonLight: "#a4b8a0",
  lagoonPale: "#dfe6da",
  ink: "#272a24",
  inkMid: "#787e70",
  grid: "#e7e9e2",
  axis: "#9a9f8f",
  sun: "#c69567",
  coral: "#cc7258",
  emerald: "#6e9268",
};

const EASE = "ease-out" as const;

/** Recharts measures the DOM, so render charts after mount to avoid SSR size warnings. */
function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

function TooltipBox({ active, payload, label, unit }: { active?: boolean; payload?: { value: number; name?: string; color?: string }[]; label?: string; unit?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <motion.div initial={{ opacity: 0, y: 6, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="rounded-xl bg-ink-900 px-3 py-2 text-xs text-white shadow-xl">
      {label && <p className="mb-0.5 text-[10px] text-ink-300">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="font-semibold">
          {p.value}
          {unit ? ` ${unit}` : ""}
        </p>
      ))}
    </motion.div>
  );
}

export function ChecksAreaChart({ data, unit }: { data: { h: string; v: number }[]; unit: string }) {
  const mounted = useMounted();
  if (!mounted) return <div className="h-72" />;
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 6, left: -8, bottom: 0 }}>
          <defs>
            <linearGradient id="checksFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART.lagoon} stopOpacity={0.35} />
              <stop offset="100%" stopColor={CHART.lagoon} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="checksStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={CHART.lagoonLight} />
              <stop offset="100%" stopColor={CHART.lagoon} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={CHART.grid} strokeDasharray="4 6" vertical={false} />
          <XAxis dataKey="h" tickLine={false} axisLine={false} tick={{ fill: CHART.axis, fontSize: 10 }} interval={5} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: CHART.axis, fontSize: 10 }} width={40} />
          <Tooltip content={<TooltipBox unit={unit} />} cursor={{ stroke: CHART.lagoon, strokeWidth: 1, strokeDasharray: "4 4" }} />
          <Area
            type="monotone"
            dataKey="v"
            stroke="url(#checksStroke)"
            strokeWidth={2.5}
            fill="url(#checksFill)"
            animationDuration={1400}
            animationEasing={EASE}
            activeDot={{ r: 5, fill: "white", stroke: CHART.lagoon, strokeWidth: 2.5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeeklyBarChart({ data, highlight }: { data: { d: string; v: number }[]; highlight: string }) {
  const mounted = useMounted();
  const [hover, setHover] = useState<number | null>(null);
  if (!mounted) return <div className="h-36" />;
  return (
    <div className="h-36">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 6, right: 0, left: 0, bottom: 0 }} onMouseLeave={() => setHover(null)}>
          <defs>
            <linearGradient id="barHi" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART.lagoonLight} />
              <stop offset="100%" stopColor="#5d785c" />
            </linearGradient>
          </defs>
          <XAxis dataKey="d" tickLine={false} axisLine={false} tick={{ fill: CHART.axis, fontSize: 10 }} />
          <Tooltip content={<TooltipBox />} cursor={false} />
          <Bar dataKey="v" radius={[8, 8, 8, 8]} animationDuration={1100} animationEasing={EASE} onMouseEnter={(_, i) => setHover(i)}>
            {data.map((d, i) => (
              <Cell key={d.d} fill={d.d === highlight || hover === i ? "url(#barHi)" : CHART.grid} style={{ transition: "fill 300ms ease" }} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutChart({ data, center, sub }: { data: { name: string; value: number; color: string }[]; center: string | number; sub: string }) {
  const mounted = useMounted();
  if (!mounted) return <div className="h-44" />;
  return (
    <div className="relative h-44">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip content={<TooltipBox />} />
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="92%" paddingAngle={3} cornerRadius={6} stroke="none" animationDuration={1100} animationEasing={EASE}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <motion.span key={String(center)} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-2xl font-semibold text-ink-900">
          {center}
        </motion.span>
        <span className="text-[10px] text-ink-400">{sub}</span>
      </div>
    </div>
  );
}

export function Sparkline({ data, color = CHART.lagoon, id }: { data: number[]; color?: string; id: string }) {
  const mounted = useMounted();
  if (!mounted) return <div className="h-10" />;
  const rows = data.map((v, i) => ({ i, v }));
  return (
    <div className="h-10">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`sp-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={`url(#sp-${id})`} animationDuration={1600} animationEasing={EASE} dot={false} isAnimationActive />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SlotsAreaChart({ data, label }: { data: { d: string; v: number }[]; label: string }) {
  const mounted = useMounted();
  if (!mounted) return <div className="h-40" />;
  return (
    <div className="h-40">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 0, left: -14, bottom: 0 }}>
          <defs>
            <linearGradient id="slotBar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART.lagoonLight} />
              <stop offset="100%" stopColor={CHART.lagoon} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={CHART.grid} strokeDasharray="4 6" vertical={false} />
          <XAxis dataKey="d" tickLine={false} axisLine={false} tick={{ fill: CHART.axis, fontSize: 10 }} interval={4} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: CHART.axis, fontSize: 10 }} allowDecimals={false} />
          <Tooltip content={<TooltipBox unit={label} />} cursor={{ fill: "rgb(120 148 118 / 0.06)", radius: 6 }} />
          <Bar dataKey="v" fill="url(#slotBar)" radius={[6, 6, 2, 2]} animationDuration={900} animationEasing={EASE} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
