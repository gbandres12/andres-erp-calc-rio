import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatBRL } from "@/components/utils/formatters";

export default function AnnualMonthlySummary({ months, totals }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Movimentação mensal consolidada</CardTitle>
        <p className="text-xs text-slate-500 print-hint">Todas as filiais somadas, por mês de vencimento</p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500 text-xs uppercase tracking-wide">
                <th className="py-2 pr-2">Mês</th>
                <th className="py-2 px-2 text-right">Faturamento</th>
                <th className="py-2 px-2 text-right">Despesa operacional</th>
                <th className="py-2 px-2 text-right">Resultado</th>
                <th className="py-2 px-2 text-right">Margem</th>
                <th className="py-2 pl-2 text-right">Acumulado</th>
              </tr>
            </thead>
            <tbody>
              {months.map((row) => (
                <tr key={row.mes} className="border-b last:border-0">
                  <td className="py-2 pr-2 font-medium text-slate-800">{row.mes}</td>
                  <td className="py-2 px-2 text-right text-green-600 font-medium whitespace-nowrap">{formatBRL(row.receitas)}</td>
                  <td className="py-2 px-2 text-right text-red-600 font-medium whitespace-nowrap">{formatBRL(row.despesas)}</td>
                  <td className={`py-2 px-2 text-right font-semibold whitespace-nowrap ${row.resultado >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {formatBRL(row.resultado)}
                  </td>
                  <td className="py-2 px-2 text-right text-slate-500 whitespace-nowrap">
                    {row.receitas > 0 ? `${((row.resultado / row.receitas) * 100).toFixed(1)}%` : "—"}
                  </td>
                  <td className={`py-2 pl-2 text-right whitespace-nowrap ${row.acumulado >= 0 ? "text-slate-700" : "text-red-600"}`}>
                    {formatBRL(row.acumulado)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 font-bold bg-slate-50">
                <td className="py-2 pr-2">TOTAL</td>
                <td className="py-2 px-2 text-right text-green-600 whitespace-nowrap">{formatBRL(totals.receitas)}</td>
                <td className="py-2 px-2 text-right text-red-600 whitespace-nowrap">{formatBRL(totals.despesas)}</td>
                <td className={`py-2 px-2 text-right whitespace-nowrap ${totals.resultado >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {formatBRL(totals.resultado)}
                </td>
                <td className="py-2 px-2 text-right whitespace-nowrap">{totals.margem.toFixed(1)}%</td>
                <td className="py-2 pl-2 text-right whitespace-nowrap">{formatBRL(totals.resultado)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}