"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ExerciseProgression } from "@/lib/supabase/insights";
import { axisTick, tooltipProps } from "./chart-theme";

export function ProgressionChart({ data, unit }: { data: ExerciseProgression[]; unit: string }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 8, right: 20, left: -16, bottom: 0 }} accessibilityLayer>
        <defs>
          <linearGradient id="progressionFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.25} />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--chart-grid-2)" />
        <XAxis dataKey="sessionDate" tick={axisTick} axisLine={false} tickLine={false} tickMargin={8} minTickGap={24} />
        <YAxis
          tick={axisTick}
          axisLine={false}
          tickLine={false}
          domain={[(min: number) => Math.floor((min * 0.95) / 10) * 10, (max: number) => Math.ceil((max * 1.02) / 10) * 10]}
        />
        <Tooltip
          {...tooltipProps}
          formatter={(value, _name, item) => [
            `${value} ${unit} (top set ${item.payload.maxWeight} ${unit})`,
            "Est. 1RM",
          ]}
        />
        <Area
          type="monotone"
          dataKey="e1rm"
          stroke="var(--chart-1)"
          strokeWidth={2}
          fill="url(#progressionFill)"
          dot={{ r: 3, fill: "var(--chart-1)", strokeWidth: 0 }}
          activeDot={{ r: 5 }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
