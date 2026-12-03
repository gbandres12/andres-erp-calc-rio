import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Scale, Percent } from "lucide-react";
import { formatBRL } from "@/components/utils/formatters";

export default function BalanceKpis({ totals }) {
  const margem = totals.receitas > 0 ? (totals.resultado / totals.receitas) * 100 : 0;
  return (
    <div className="grid md:grid-cols-4 gap-4">
      <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
        <CardContent className="pt-5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-green-100">Entradas no ano</span>
            <TrendingUp className="w-5 h-5 text-green-200" />
          </div>
          <div className="text-2xl font-bold">{formatBRL(totals.receitas)}</div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white border-0">
        <CardContent className="pt-5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-red-100">Saídas no ano</span>
            <TrendingDown className="w-5 h-5 text-red-200" />
          </div>
          <div className="text-2xl font-bold">{formatBRL(totals.despesas)}</div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-violet-600 to-violet-700 text-white border-0">
        <CardContent className="pt-5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-violet-100">Resultado</span>
            <Scale className="w-5 h-5 text-violet-200" />
          </div>
          <div className="text-2xl font-bold">{formatBRL(totals.resultado)}</div>
        </CardContent>
      </Card>

      <Card className="bg-white border-slate-200 shadow-sm">
        <CardContent className="pt-5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-slate-600">Margem</span>
            <Percent className="w-5 h-5 text-slate-400" />
          </div>
          <div className={`text-2xl font-bold ${margem >= 0 ? "text-green-600" : "text-red-600"}`}>
            {margem.toFixed(1)}%
          </div>
        </CardContent>
      </Card>
    </div>
  );
}