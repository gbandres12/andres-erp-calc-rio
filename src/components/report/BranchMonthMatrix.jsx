import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2 } from "lucide-react";

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

const formatNumber = (value) =>
  new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(Number(value) || 0);

export default function BranchMonthMatrix({ title, subtitle, rows, grandTotal, accent = "text-slate-800" }) {
  const grandMonths = Array(12).fill(0);
  rows.forEach((row) => row.months.forEach((value, index) => { grandMonths[index] += value; }));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Building2 className="w-4 h-4 text-violet-600" />
          {title}
        </CardTitle>
        <p className="text-xs text-slate-500 print-hint">{subtitle} — valores em R$</p>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">Nenhuma movimentação no ano selecionado.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-slate-500 text-xs uppercase tracking-wide">
                  <th className="py-2 pr-2 text-left sticky left-0 bg-white">Filial</th>
                  {MONTHS.map((month) => (
                    <th key={month} className="py-2 px-1.5 text-right whitespace-nowrap">{month}</th>
                  ))}
                  <th className="py-2 pl-2 text-right whitespace-nowrap">Total</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.company_id} className="border-b last:border-0">
                    <td className="py-2 pr-2 font-medium text-slate-800 whitespace-nowrap sticky left-0 bg-white">{row.name}</td>
                    {row.months.map((value, index) => (
                      <td key={index} className="py-2 px-1.5 text-right text-slate-600 whitespace-nowrap">
                        {value ? formatNumber(value) : "—"}
                      </td>
                    ))}
                    <td className={`py-2 pl-2 text-right font-semibold whitespace-nowrap ${accent}`}>{formatNumber(row.total)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 font-bold bg-slate-50">
                  <td className="py-2 pr-2 whitespace-nowrap sticky left-0 bg-slate-50">TOTAL</td>
                  {grandMonths.map((value, index) => (
                    <td key={index} className="py-2 px-1.5 text-right whitespace-nowrap">{value ? formatNumber(value) : "—"}</td>
                  ))}
                  <td className={`py-2 pl-2 text-right whitespace-nowrap ${accent}`}>{formatNumber(grandTotal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}