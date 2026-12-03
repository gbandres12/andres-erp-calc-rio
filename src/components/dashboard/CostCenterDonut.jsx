import React from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { ChartCard, COLORS } from "./chartUtils";
import { formatBRL } from "@/components/utils/formatters";

function DonutTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0];
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg text-xs">
      <p className="font-bold text-slate-800">{row.name}</p>
      <p className="font-semibold text-slate-900 tabular-nums">{formatBRL(row.value)}</p>
    </div>
  );
}

export default function CostCenterDonut({ rows }) {
  return (
    <ChartCard
      title="Saídas por centro de custo"
      subtitle="Onde as despesas estão concentradas dentro da operação"
    >
      {rows.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-sm text-slate-400">
          Nenhuma saída lançada no período.
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="h-64 w-full sm:w-1/2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={rows}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="55%"
                  outerRadius="88%"
                  paddingAngle={2}
                >
                  {rows.map((row, index) => (
                    <Cell key={row.name} fill={COLORS.palette[index % COLORS.palette.length]} />
                  ))}
                </Pie>
                <Tooltip content={<DonutTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="w-full sm:w-1/2 space-y-1.5 max-h-64 overflow-auto pr-1">
            {rows.map((row, index) => (
              <div key={row.name} className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                    style={{ background: COLORS.palette[index % COLORS.palette.length] }}
                  />
                  <span className="truncate text-slate-600">{row.name}</span>
                </span>
                <span className="font-semibold text-slate-900 tabular-nums flex-shrink-0">
                  {formatBRL(row.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </ChartCard>
  );
}