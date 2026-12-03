import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { ChartCard, ChartTooltip, formatCompact, COLORS } from "./chartUtils";

export default function BranchComparisonChart({ rows }) {
  const height = Math.max(260, rows.length * 62);
  return (
    <ChartCard
      title="Comparativo entre filiais"
      subtitle="Entradas, saídas e resultado por empresa no período"
    >
      {rows.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-sm text-slate-400">
          Sem lançamentos no período.
        </div>
      ) : (
        <div className="w-full" style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tickFormatter={formatCompact} tick={{ fontSize: 11 }} tickLine={false} />
              <YAxis type="category" dataKey="name" width={104} tick={{ fontSize: 11 }} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="receitas" name="Entradas" fill={COLORS.income} radius={[0, 4, 4, 0]} maxBarSize={12} />
              <Bar dataKey="despesas" name="Saídas" fill={COLORS.expense} radius={[0, 4, 4, 0]} maxBarSize={12} />
              <Bar dataKey="resultado" name="Resultado" fill={COLORS.result} radius={[0, 4, 4, 0]} maxBarSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
}