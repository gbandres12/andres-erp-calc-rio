import React from "react";
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ChartCard, ChartTooltip, formatCompact } from "./chartUtils";

const BUCKET_COLORS = ["#10b981", "#84cc16", "#f59e0b", "#f97316", "#ef4444"];

export default function AgingChart({ rows }) {
  return (
    <ChartCard
      title="Aging de recebíveis"
      subtitle="Quanto está a receber, por faixa de atraso"
    >
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} />
            <YAxis tickFormatter={formatCompact} tick={{ fontSize: 11 }} width={60} tickLine={false} />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="valor" name="Em aberto" radius={[4, 4, 0, 0]} maxBarSize={52}>
              {rows.map((row, index) => (
                <Cell key={row.name} fill={BUCKET_COLORS[index % BUCKET_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}