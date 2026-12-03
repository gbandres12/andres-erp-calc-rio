import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2 } from "lucide-react";
import { formatBRL } from "@/components/utils/formatters";

export default function BranchBalanceTable({ rows }) {
  const totals = rows.reduce(
    (acc, row) => ({
      receitas: acc.receitas + row.receitas,
      despesas: acc.despesas + row.despesas
    }),
    { receitas: 0, despesas: 0 }
  );

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Building2 className="w-4 h-4 text-violet-600" />
          Balanço por filial
        </CardTitle>
        <p className="text-xs text-slate-500 print-hint">Comparativo do ano entre todas as filiais</p>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">Nenhum lançamento no ano selecionado.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-slate-500 text-xs uppercase tracking-wide">
                  <th className="py-2 pr-2">Filial</th>
                  <th className="py-2 px-2 text-right">Entradas</th>
                  <th className="py-2 px-2 text-right">Saídas</th>
                  <th className="py-2 px-2 text-right">Resultado</th>
                  <th className="py-2 pl-2 text-right">Margem</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const resultado = row.receitas - row.despesas;
                  const margem = row.receitas > 0 ? (resultado / row.receitas) * 100 : 0;
                  return (
                    <tr key={row.company_id} className="border-b last:border-0 hover:bg-slate-50">
                      <td className="py-2 pr-2 font-medium text-slate-800">{row.name}</td>
                      <td className="py-2 px-3 text-right text-green-600 font-medium whitespace-nowrap">{formatBRL(row.receitas)}</td>
                      <td className="py-2 px-3 text-right text-red-600 font-medium whitespace-nowrap">{formatBRL(row.despesas)}</td>
                      <td className={`py-2 px-3 text-right font-bold whitespace-nowrap ${resultado >= 0 ? "text-green-600" : "text-red-600"}`}>
                        {formatBRL(resultado)}
                      </td>
                      <td className="py-2 pl-2 text-right text-slate-500">{margem.toFixed(1)}%</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 font-bold bg-slate-50">
                  <td className="py-2 pr-2">TOTAL</td>
                  <td className="py-2 px-2 text-right text-green-600">{formatBRL(totals.receitas)}</td>
                  <td className="py-2 px-2 text-right text-red-600">{formatBRL(totals.despesas)}</td>
                  <td className={`py-2 px-2 text-right ${totals.receitas - totals.despesas >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {formatBRL(totals.receitas - totals.despesas)}
                  </td>
                  <td className="py-2 pl-2 text-right">
                    {totals.receitas > 0 ? (((totals.receitas - totals.despesas) / totals.receitas) * 100).toFixed(1) : "0.0"}%
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}