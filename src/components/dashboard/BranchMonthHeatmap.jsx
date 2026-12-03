import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { formatBRL } from "@/components/utils/formatters";

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

function cellStyle(value, max) {
  if (!value) return { backgroundColor: "rgba(148, 163, 184, 0.10)" };
  const intensity = Math.min(1, Math.abs(value) / (max || 1));
  const alpha = 0.14 + intensity * 0.72;
  return {
    backgroundColor: value >= 0 ? `rgba(16, 185, 129, ${alpha})` : `rgba(239, 68, 68, ${alpha})`
  };
}

export default function BranchMonthHeatmap({ rows }) {
  const max = Math.max(...rows.flatMap((row) => row.months.map((value) => Math.abs(value))), 1);

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardContent className="pt-5 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Mapa de resultado por filial</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Cada célula é o resultado do mês: verde positivo, vermelho negativo
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="w-4 h-3 rounded-sm" style={{ backgroundColor: "rgba(239, 68, 68, 0.7)" }} />
            Negativo
            <span className="w-4 h-3 rounded-sm ml-2" style={{ backgroundColor: "rgba(16, 185, 129, 0.7)" }} />
            Positivo
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="h-32 flex items-center justify-center text-sm text-slate-400">
            Nenhum lançamento no período.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-1 min-w-[720px]">
              <thead>
                <tr>
                  <th className="text-left text-xs font-semibold text-slate-500 pb-1">Filial</th>
                  {MONTHS.map((mes) => (
                    <th key={mes} className="text-center text-[11px] font-semibold text-slate-500 w-8">{mes}</th>
                  ))}
                  <th className="text-right text-xs font-semibold text-slate-500 pl-2">Ano</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.company_id}>
                    <td className="text-xs font-medium text-slate-700 whitespace-nowrap pr-2">{row.name}</td>
                    {row.months.map((value, index) => (
                      <td
                        key={`${row.company_id}-${MONTHS[index]}`}
                        title={`${row.name} · ${MONTHS[index]}: ${formatBRL(value)}`}
                        className="h-8 rounded text-center text-[10px] font-semibold text-slate-800"
                        style={cellStyle(value, max)}
                      >
                        {value ? Math.round(value / 1000) : ""}
                      </td>
                    ))}
                    <td className="text-right text-xs font-bold tabular-nums pl-2 whitespace-nowrap">
                      <span className={row.resultado >= 0 ? "text-emerald-600" : "text-red-600"}>
                        {formatBRL(row.resultado)}
                      </span>
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className="text-xs font-bold text-slate-900 uppercase pt-2">Total</td>
                  {MONTHS.map((mes, index) => {
                    const total = rows.reduce((sum, row) => sum + row.months[index], 0);
                    return (
                      <td key={mes} className="text-center text-[10px] font-bold text-slate-700 pt-2 tabular-nums">
                        {total ? Math.round(total / 1000) : ""}
                      </td>
                    );
                  })}
                  <td className="text-right text-xs font-bold text-slate-900 tabular-nums pl-2 pt-2">
                    {formatBRL(rows.reduce((sum, row) => sum + row.resultado, 0))}
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="text-[11px] text-slate-400 mt-1">Valores das células em milhares de reais (R$ mil).</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}