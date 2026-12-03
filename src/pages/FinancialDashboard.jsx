import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Loader2, Sparkles } from "lucide-react";
import DashboardKpis from "@/components/dashboard/DashboardKpis";
import CashFlowResultChart from "@/components/dashboard/CashFlowResultChart";
import WaterfallChart from "@/components/dashboard/WaterfallChart";
import ExpenseTreemap from "@/components/dashboard/ExpenseTreemap";
import BranchComparisonChart from "@/components/dashboard/BranchComparisonChart";
import CostCenterDonut from "@/components/dashboard/CostCenterDonut";
import AgingChart from "@/components/dashboard/AgingChart";
import BranchMonthHeatmap from "@/components/dashboard/BranchMonthHeatmap";
import AccountsBar from "@/components/dashboard/AccountsBar";
import { COLORS } from "@/components/dashboard/chartUtils";

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = [0, 1, 2, 3, 4].map((offset) => CURRENT_YEAR - offset);
const SEM_CATEGORIA = "Sem categoria";
const SEM_CC = "Sem centro de custo";
const AGING = ["A vencer", "1 a 30 dias", "31 a 60 dias", "61 a 90 dias", "Acima de 90 dias"];

async function fetchTransactions(year, companyId) {
  const query = { due_date: { $gte: `${year}-01-01`, $lte: `${year}-12-31` } };
  if (companyId) query.company_id = companyId;
  const rows = [];
  let cursor;
  for (let page = 0; page < 30; page += 1) {
    const result = await base44.entities.Transaction.filter(query, {
      sort: "due_date",
      limit: 500,
      ...(cursor ? { cursor } : {})
    });
    rows.push(...(result.items || []));
    if (!result.has_more || !result.next_cursor) break;
    cursor = result.next_cursor;
  }
  return rows;
}

export default function FinancialDashboard() {
  const [year, setYear] = useState(String(CURRENT_YEAR));
  const [branch, setBranch] = useState("all");

  const { data: companies = [] } = useQuery({
    queryKey: ["dashboard-companies"],
    queryFn: () => base44.entities.Company.filter({ is_active: true }),
    initialData: []
  });

  const { data: accounts = [] } = useQuery({
    queryKey: ["dashboard-accounts"],
    queryFn: () => base44.entities.FinancialAccount.filter({ is_active: true }),
    initialData: []
  });

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["financial-dashboard", year, branch],
    queryFn: () => fetchTransactions(year, branch === "all" ? null : branch),
    initialData: []
  });

  const companyNames = useMemo(
    () => Object.fromEntries(companies.map((c) => [c.id, c.name])),
    [companies]
  );

  const data = useMemo(() => {
    const months = MONTHS.map((mes) => ({ mes, receitas: 0, despesas: 0, resultado: 0, acumulado: 0 }));
    const expenseMap = {};
    const ccMap = {};
    const branchMap = {};
    const aging = Object.fromEntries(AGING.map((key) => [key, 0]));
    let receitas = 0;
    let despesas = 0;
    let aReceber = 0;
    let aPagar = 0;
    let atrasado = 0;

    transactions.forEach((t) => {
      const value = Number(t.amount) || 0;
      const isIn = t.type === "receita";
      const status = t.status || "pendente";
      const due = String(t.due_date || "");
      const monthIndex = Number(due.slice(5, 7)) - 1;
      const inYear = monthIndex >= 0 && monthIndex < 12;

      if (isIn) receitas += value;
      else despesas += value;
      if (status === "atrasado") atrasado += value;

      if (isIn && status !== "pago") {
        aReceber += value;
        const dueDate = due ? new Date(`${due}T00:00:00`) : null;
        const late = dueDate ? Math.floor((Date.now() - dueDate.getTime()) / 86400000) : -1;
        if (late <= 0) aging["A vencer"] += value;
        else if (late <= 30) aging["1 a 30 dias"] += value;
        else if (late <= 60) aging["31 a 60 dias"] += value;
        else if (late <= 90) aging["61 a 90 dias"] += value;
        else aging["Acima de 90 dias"] += value;
      }
      if (!isIn && status !== "pago") aPagar += value;

      if (inYear) {
        if (isIn) months[monthIndex].receitas += value;
        else months[monthIndex].despesas += value;
      }

      if (!isIn) {
        const category = String(t.category || "").trim() || SEM_CATEGORIA;
        expenseMap[category] = (expenseMap[category] || 0) + value;
        const costCenter = String(t.cost_center || "").trim() || SEM_CC;
        ccMap[costCenter] = (ccMap[costCenter] || 0) + value;
      }

      const branchId = t.company_id || "sem-filial";
      if (!branchMap[branchId]) {
        branchMap[branchId] = {
          company_id: branchId,
          receitas: 0,
          despesas: 0,
          resultado: 0,
          months: Array(12).fill(0)
        };
      }
      const bucket = branchMap[branchId];
      if (isIn) bucket.receitas += value;
      else bucket.despesas += value;
      bucket.resultado = bucket.receitas - bucket.despesas;
      if (inYear) bucket.months[monthIndex] += isIn ? value : -value;
    });

    let running = 0;
    months.forEach((month) => {
      month.resultado = month.receitas - month.despesas;
      running += month.resultado;
      month.acumulado = running;
    });

    const expenseRows = Object.entries(expenseMap)
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total);

    const ccRows = Object.entries(ccMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);

    const branchRows = Object.values(branchMap)
      .map((row) => ({ ...row, name: companyNames[row.company_id] || "Filial não identificada" }))
      .sort((a, b) => b.resultado - a.resultado);

    const resultado = receitas - despesas;
    const top = expenseRows.slice(0, 5);
    const otherTotal = expenseRows.slice(5).reduce((sum, row) => sum + row.total, 0);
    let cumulative = receitas;
    const waterfall = [{ name: "Entradas", base: 0, value: receitas, delta: receitas, color: COLORS.income }];
    top.forEach((row) => {
      cumulative -= row.total;
      waterfall.push({
        name: row.category,
        base: Math.max(cumulative, 0),
        value: row.total,
        delta: -row.total,
        color: COLORS.expense
      });
    });
    if (otherTotal > 0) {
      cumulative -= otherTotal;
      waterfall.push({
        name: "Outras saídas",
        base: Math.max(cumulative, 0),
        value: otherTotal,
        delta: -otherTotal,
        color: "#f97316"
      });
    }
    waterfall.push({
      name: "Resultado",
      base: resultado < 0 ? resultado : 0,
      value: Math.abs(resultado),
      delta: resultado,
      color: resultado >= 0 ? COLORS.result : "#dc2626"
    });

    return {
      months,
      expenseRows,
      ccRows,
      branchRows,
      waterfall,
      agingRows: AGING.map((name) => ({ name, valor: aging[name] })),
      totals: {
        receitas,
        despesas,
        resultado,
        margem: receitas ? (resultado / receitas) * 100 : 0
      },
      extras: { aReceber, aPagar, atrasado }
    };
  }, [transactions, companyNames]);

  const accountsRows = useMemo(() => {
    const selected = branch === "all" ? accounts : accounts.filter((a) => a.company_id === branch);
    return selected
      .map((a) => ({ name: a.name, saldo: Number(a.current_balance) || 0 }))
      .sort((a, b) => b.saldo - a.saldo);
  }, [accounts, branch]);

  const saldoTotal = accountsRows.reduce((sum, row) => sum + row.saldo, 0);
  const runway = data.totals.despesas > 0 ? saldoTotal / (data.totals.despesas / 12) : 0;
  const branchLabel = branch === "all" ? "Todas as filiais" : (companyNames[branch] || "Filial");

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-5">
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-violet-900 p-6 text-white shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-violet-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Inteligência financeira
            </p>
            <h1 className="text-3xl font-bold mt-1">Dashboard Financeiro</h1>
            <p className="text-sm text-slate-300 mt-1">
              {branchLabel} • {year} — visão consolidada de todas as empresas
            </p>
          </div>
          <div className="flex flex-wrap gap-3 items-end">
            <div className="space-y-1">
              <Label className="text-xs text-slate-300">Ano</Label>
              <Select value={year} onValueChange={setYear}>
                <SelectTrigger className="w-28 bg-white/10 border-white/25 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {YEARS.map((y) => (
                    <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-300">Filial</Label>
              <Select value={branch} onValueChange={setBranch}>
                <SelectTrigger className="w-60 bg-white/10 border-white/25 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as filiais</SelectItem>
                  {companies.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Consolidando lançamentos das filiais...
        </div>
      ) : (
        <>
          <DashboardKpis
            totals={data.totals}
            extras={{
              aReceber: data.extras.aReceber,
              aPagar: data.extras.aPagar,
              atrasado: data.extras.atrasado,
              saldo: saldoTotal,
              runway
            }}
          />

          <CashFlowResultChart data={data.months} />

          <div className="grid xl:grid-cols-2 gap-5">
            <WaterfallChart steps={data.waterfall} />
            <ExpenseTreemap data={data.expenseRows} />
          </div>

          <div className="grid xl:grid-cols-2 gap-5">
            <BranchComparisonChart rows={data.branchRows} />
            <CostCenterDonut rows={data.ccRows} />
          </div>

          <div className="grid xl:grid-cols-2 gap-5">
            <AgingChart rows={data.agingRows} />
            <AccountsBar rows={accountsRows.slice(0, 10)} />
          </div>

          <BranchMonthHeatmap rows={data.branchRows} />
        </>
      )}
    </div>
  );
}