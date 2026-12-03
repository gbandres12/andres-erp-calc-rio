import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronRight } from "lucide-react";
import { formatBRL } from "@/components/utils/formatters";

export default function CategoryTable({ title, subtitle, rows, total, accent = "text-slate-800", emptyText, onSelect }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        {subtitle && <p className="text-xs text-slate-500 print-hint">{subtitle}</p>}
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">{emptyText}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-slate-500 text-xs uppercase tracking-wide">
                  <th className="py-2 pr-2">Categoria</th>
                  <th className="py-2 px-2 text-right">Total no ano</th>
                  <th className="py-2 px-2 text-right">% do total</th>
                  <th className="py-2 px-2 text-right">Média/mês</th>
                  <th className="py-2 pl-2 text-center">Lanç.</th>
                  <th className="w-6"></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const pct = total > 0 ? (row.total / total) * 100 : 0;
                  return (
                    <tr
                      key={row.category}
                      onClick={() => onSelect?.(row.category)}
                      className="border-b last:border-0 hover:bg-slate-50 cursor-pointer"
                    >
                      <td className="py-2 pr-2 font-medium text-slate-800">{row.category}</td>
                      <td className={`py-2 px-2 text-right font-semibold whitespace-nowrap ${accent}`}>{formatBRL(row.total)}</td>
                      <td className="py-2 px-2 text-right text-slate-500 whitespace-nowrap">{pct.toFixed(1)}%</td>
                      <td className="py-2 px-2 text-right text-slate-500 whitespace-nowrap">{formatBRL(row.total / 12)}</td>
                      <td className="py-2 pl-2 text-center text-slate-400">{row.count}</td>
                      <td className="text-slate-300"><ChevronRight className="w-4 h-4" /></td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 font-bold bg-slate-50">
                  <td className="py-2 pr-2">TOTAL</td>
                  <td className={`py-2 px-2 text-right whitespace-nowrap ${accent}`}>{formatBRL(total)}</td>
                  <td className="py-2 px-2 text-right">100%</td>
                  <td className="py-2 px-2 text-right whitespace-nowrap">{formatBRL(total / 12)}</td>
                  <td className="py-2 pl-2 text-center">{rows.reduce((sum, row) => sum + row.count, 0)}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}