import React from "react";
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ChartCard, formatCompact } from "./chartUtils";
import { formatBRL } from "@/components/utils/formatters";

function WaterfallTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload.find((p) => p.dataKey === "value");
  if (!item) return null;
  const row = item.payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg text-xs">
      <p className="font-bold text-slate-800">{row.name}</p>
      <p className={`font-semibold tabular-nums ${row.delta < 0 ? "text-rose-600" : "text-emerald-600"}`}>
        {formatBRL(row.delta)}
      </p>
    </div>
  );
}

export default function WaterfallChart({ steps }) {
  return (
    <ChartCard
      title="Cascata do resultado"
      subtitle="Das entradas, passando pelas maiores saídas, até o resultado do ano"
    >
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={steps} margin={{ top: 8, right: 8, left: 0, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10 }}
              interval={0}
              angle={-25}
              textAnchor="end"
              height={60}
              tickLine={false}
            />
            <YAxis tickFormatter={formatCompact} tick={{ fontSize: 11 }} width={60} tickLine={false} />
            <Tooltip content={<WaterfallTooltip />} />
            <Bar dataKey="base" stackId="w" fill="transparent" isAnimationActive={false} />
            <Bar dataKey="value" stackId="w" radius={[4, 4, 0, 0]} maxBarSize={44}>
              {steps.map((step, index) => (
                <Cell key={index} fill={step.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}