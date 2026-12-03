import React from "react";
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { ChartCard, ChartTooltip, formatCompact, COLORS } from "./chartUtils";

export default function CashFlowResultChart({ data }) {
  return (
    <ChartCard
      title="Fluxo de caixa e resultado acumulado"
      subtitle="Entradas e saídas mês a mês com a curva do resultado no ano"
    >
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="mes" tick={{ fontSize: 12 }} tickLine={false} />
            <YAxis tickFormatter={formatCompact} tick={{ fontSize: 11 }} width={60} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" tickFormatter={formatCompact} tick={{ fontSize: 11 }} width={60} tickLine={false} />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="receitas" name="Entradas" fill={COLORS.income} radius={[4, 4, 0, 0]} maxBarSize={24} />
            <Bar dataKey="despesas" name="Saídas" fill={COLORS.expense} radius={[4, 4, 0, 0]} maxBarSize={24} />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="acumulado"
              name="Resultado acumulado"
              stroke={COLORS.result}
              strokeWidth={2.5}
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}