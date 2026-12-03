import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowDownToLine, ArrowUpFromLine, Wallet, Percent, Clock, TrendingUp, AlertTriangle, Gauge } from "lucide-react";
import { formatBRL } from "@/components/utils/formatters";

const MAIN = [
  { key: "receitas", label: "Entradas do ano", icon: ArrowDownToLine, gradient: "from-emerald-500 to-emerald-600" },
  { key: "despesas", label: "Saídas do ano", icon: ArrowUpFromLine, gradient: "from-rose-500 to-rose-600" },
  { key: "resultado", label: "Resultado", icon: Wallet, gradient: "from-violet-500 to-violet-700" },
  { key: "margem", label: "Margem líquida", icon: Percent, gradient: "from-sky-500 to-sky-700", percent: true }
];

export default function DashboardKpis({ totals, extras }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {MAIN.map(({ key, label, icon: Icon, gradient, percent }) => {
          const value = totals[key] || 0;
          return (
            <Card key={key} className={`border-0 text-white shadow-lg bg-gradient-to-br ${gradient}`}>
              <CardContent className="pt-5 pb-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-white/80">{label}</p>
                    <p className="text-2xl font-bold mt-2 tabular-nums">
                      {percent ? `${value.toFixed(1)}%` : formatBRL(value)}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardContent className="py-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 gap-y-4">
            <div className="px-2 lg:px-4 flex items-start gap-3">
              <Clock className="w-5 h-5 text-emerald-600 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500 font-medium">A receber</p>
                <p className="text-base font-bold text-slate-900 tabular-nums">{formatBRL(extras.aReceber)}</p>
              </div>
            </div>
            <div className="px-2 lg:px-4 flex items-start gap-3 pt-3 lg:pt-0">
              <TrendingUp className="w-5 h-5 text-rose-600 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500 font-medium">A pagar</p>
                <p className="text-base font-bold text-slate-900 tabular-nums">{formatBRL(extras.aPagar)}</p>
              </div>
            </div>
            <div className="px-2 lg:px-4 flex items-start gap-3 pt-3 lg:pt-0">
              <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500 font-medium">Em atraso</p>
                <p className="text-base font-bold text-slate-900 tabular-nums">{formatBRL(extras.atrasado)}</p>
              </div>
            </div>
            <div className="px-2 lg:px-4 flex items-start gap-3 pt-3 lg:pt-0">
              <Gauge className="w-5 h-5 text-violet-600 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500 font-medium">Saldo em contas</p>
                <p className="text-base font-bold text-slate-900 tabular-nums">{formatBRL(extras.saldo)}</p>
                <p className="text-xs text-slate-500">
                  {extras.runway > 0 ? `Fôlego de ${extras.runway.toFixed(1)} meses` : "Sem saídas no período"}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}