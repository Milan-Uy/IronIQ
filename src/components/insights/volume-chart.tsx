"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { WeeklyVolume } from "@/lib/supabase/insights";
import { formatVolume, plural } from "@/lib/format";
import { axisTick, tooltipProps } from "./chart-theme";

export function VolumeChart({ data, unit, height = 220 }: { data: WeeklyVolume[]; unit: string; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 0, left: -16, bottom: 0 }} accessibilityLayer>
        <CartesianGrid vertical={false} stroke="var(--chart-grid-2)" />
        <XAxis dataKey="week" tick={axisTick} axisLine={false} tickLine={false} tickMargin={8} />
        <YAxis tick={axisTick} axisLine={false} tickLine={false} tickFormatter={formatVolume} />
        <Tooltip
          {...tooltipProps}
          cursor={{ fill: "var(--muted)", fillOpacity: 0.6 }}
          labelFormatter={(week) => `Week from ${week}`}
          formatter={(value, _name, item) => [
            `${Number(value).toLocaleString()} ${unit} · ${plural(item.payload.sessions, "workout")}`,
            "Volume",
          ]}
        />
        <Bar dataKey="volume" radius={[4, 4, 0, 0]} maxBarSize={44} isAnimationActive={false}>
          {data.map((w, i) => (
            // The current week is the one being compared, so it carries the full colour.
            <Cell key={w.week} fill="var(--chart-1)" fillOpacity={i === data.length - 1 ? 1 : 0.45} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
