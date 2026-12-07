import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Printer, BarChart3, Loader2 } from "lucide-react";
import { formatBRL } from "@/components/utils/formatters";
import AnnualMonthlySummary from "@/components/report/AnnualMonthlySummary";
import BranchMonthMatrix from "@/components/report/BranchMonthMatrix";
import MonthlyBalanceChart from "@/components/balance/MonthlyBalanceChart";
import BranchBalanceTable from "@/components/balance/BranchBalanceTable";
import CategoryTable from "@/components/balance/CategoryTable";

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = [0, 1, 2, 3, 4].map((offset) => CURRENT_YEAR - offset);
const SEM_CATEGORIA = "Sem categoria";

async function fetchYearTransactions(year) {
  const query = { due_date: { $gte: `${year}-01-01`, $lte: `${year}-12-31` } };
  const rows = [];
  let cursor;
  for (let page = 0; page < 40; page += 1) {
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

const emptyBranch = (company_id, name) => ({
  company_id,
  name,
  receitas: 0,
  despesas: 0,
  monthsReceitas: Array(12).fill(0),
  monthsDespesas: Array(12).fill(0)
});

export default function AnnualConsolidatedReport() {
  const [year, setYear] = useState(String(CURRENT_YEAR));

  const { data: companies = [] } = useQuery({
    queryKey: ["annual-report-companies"],
    queryFn: () => base44.entities.Company.filter({ is_active: true }),
    initialData: []
  });

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["annual-consolidated-report", year],
    queryFn: () => fetchYearTransactions(year),
    initialData: []
  });

  const computed = useMemo(() => {
    const months = MONTHS.map((mes) => ({ mes, receitas: 0, despesas: 0, resultado: 0, acumulado: 0 }));
    const branchMap = {};
    companies.forEach((company) => { branchMap[company.id] = emptyBranch(company.id, company.name); });

    const catMap = { receita: {}, despesa: {} };
    let receitas = 0;
    let despesas = 0;
    let aReceber = 0;
    let aPagar = 0;

    transactions.forEach((t) => {
      const value = Number(t.amount) || 0;
      const isIn = t.type === "receita";
      const monthIndex = Number(String(t.due_date || "").slice(5, 7)) - 1;
      const inYear = monthIndex >= 0 && monthIndex < 12;

      if (isIn) receitas += value;
      else despesas += value;

      if (t.status !== "pago") {
        if (isIn) aReceber += value;
        else aPagar += value;
      }

      if (inYear) {
        if (isIn) months[monthIndex].receitas += value;
        else months[monthIndex].despesas += value;
      }

      const branchId = t.company_id || "sem-filial";
      if (!branchMap[branchId]) branchMap[branchId] = emptyBranch(branchId, "Filial não identificada");
      const branch = branchMap[branchId];
      if (isIn) branch.receitas += value;
      else branch.despesas += value;
      if (inYear) {
        if (isIn) branch.monthsReceitas[monthIndex] += value;
        else branch.monthsDespesas[monthIndex] += value;
      }

      const category = String(t.category || "").trim() || SEM_CATEGORIA;
      const bucket = catMap[isIn ? "receita" : "despesa"];
      if (!bucket[category]) bucket[category] = { category, total: 0, count: 0 };
      bucket[category].total += value;
      bucket[category].count += 1;
    });

    let running = 0;
    months.forEach((month) => {
      month.resultado = month.receitas - month.despesas;
      running += month.resultado;
      month.acumulado = running;
    });

    const branchRows = Object.values(branchMap).map((row) => ({
      ...row,
      resultado: row.receitas - row.despesas,
      total: row.receitas
    }));

    const byReceitas = [...branchRows].sort((a, b) => b.receitas - a.receitas);
    const toRows = (bucket) => Object.values(bucket).sort((a, b) => b.total - a.total);
    const resultado = receitas - despesas;

    return {
      months,
      branchRows: byReceitas,
      faturamentoRows: byReceitas.map((row) => ({ company_id: row.company_id, name: row.name, months: row.monthsReceitas, total: row.receitas })),
      despesaRows: byReceitas.map((row) => ({ company_id: row.company_id, name: row.name, months: row.monthsDespesas, total: row.despesas })),
      incomeCategories: toRows(catMap.receita),
      expenseCategories: toRows(catMap.despesa),
      totals: {
        receitas,
        despesas,
        resultado,
        margem: receitas ? (resultado / receitas) * 100 : 0,
        aReceber,
        aPagar
      }
    };
  }, [transactions, companies]);

  const activeBranches = computed.branchRows.filter((row) => row.receitas || row.despesas).length;
  const emittedAt = new Date().toLocaleString("pt-BR");

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-5 print:p-0 print:max-w-none print:space-y-3">
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-violet-900 p-6 text-white shadow-xl print:bg-white print:text-slate-900 print:shadow-none print:border-b-2 print:border-slate-900 print:rounded-none print:p-0 print:pb-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-violet-300 print:text-slate-600">
              Prestação de contas • Encerramento
            </p>
            <h1 className="text-3xl font-bold mt-1 flex items-center gap-2">
              <BarChart3 className="w-7 h-7 print:hidden" />
              Relatório Anual Consolidado {year}
            </h1>
            <p className="text-sm text-slate-300 mt-1 print:text-slate-700">
              Todas as filiais — faturamento, despesa operacional e resultado mês a mês
            </p>
            <p className="text-xs text-slate-400 mt-2 print:text-slate-600">
              Emitido em {emittedAt} • {activeBranches} filial(is) com movimentação no exercício
            </p>
          </div>
          <div className="flex flex-wrap gap-3 items-end no-print">
            <div className="space-y-1">
              <Label className="text-xs text-slate-300">Ano</Label>
              <Select value={year} onValueChange={setYear}>
                <SelectTrigger className="w-28 bg-white/10 border-white/25 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {YEARS.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer className="w-4 h-4 mr-2" />
              Imprimir / Salvar PDF
            </Button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Consolidando todas as filiais...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Faturamento</p>
                <p className="text-xl font-bold text-green-600 mt-1 break-words">{formatBRL(computed.totals.receitas)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Despesa operacional</p>
                <p className="text-xl font-bold text-red-600 mt-1 break-words">{formatBRL(computed.totals.despesas)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Resultado do exercício</p>
                <p className={`text-xl font-bold mt-1 break-words ${computed.totals.resultado >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {formatBRL(computed.totals.resultado)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Margem</p>
                <p className="text-xl font-bold text-violet-600 mt-1">{computed.totals.margem.toFixed(1)}%</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  A receber {formatBRL(computed.totals.aReceber)} • A pagar {formatBRL(computed.totals.aPagar)}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 print:bg-white print:p-3">
            <p className="font-semibold text-slate-900 mb-1">Resumo do exercício</p>
            <p>
              No exercício de {year}, o faturamento consolidado foi de{" "}
              <strong>{formatBRL(computed.totals.receitas)}</strong>, com despesas operacionais de{" "}
              <strong>{formatBRL(computed.totals.despesas)}</strong>, resultando em{" "}
              <strong>{formatBRL(computed.totals.resultado)}</strong> ({computed.totals.margem.toFixed(1)}% de margem).
              Os valores consideram os lançamentos por data de vencimento de todas as filiais.
            </p>
          </div>

          <AnnualMonthlySummary months={computed.months} totals={computed.totals} />

          <MonthlyBalanceChart data={computed.months} />

          <BranchMonthMatrix
            title="Faturamento por filial e mês"
            subtitle="Receitas de todas as filiais, mês a mês"
            rows={computed.faturamentoRows}
            grandTotal={computed.totals.receitas}
            accent="text-green-600"
          />

          <BranchMonthMatrix
            title="Despesa operacional por filial e mês"
            subtitle="Saídas de todas as filiais, mês a mês"
            rows={computed.despesaRows}
            grandTotal={computed.totals.despesas}
            accent="text-red-600"
          />

          <BranchBalanceTable rows={computed.branchRows} />

          <div className="grid xl:grid-cols-2 gap-4 print-grid">
            <CategoryTable
              title="Faturamento por categoria"
              subtitle="Receitas do ano agrupadas por categoria"
              rows={computed.incomeCategories}
              total={computed.totals.receitas}
              accent="text-green-600"
              emptyText="Nenhuma receita lançada no ano."
            />
            <CategoryTable
              title="Despesa operacional por categoria"
              subtitle="Saídas do ano agrupadas por categoria"
              rows={computed.expenseCategories}
              total={computed.totals.despesas}
              accent="text-red-600"
              emptyText="Nenhuma despesa lançada no ano."
            />
          </div>

          <div className="border-t border-slate-300 pt-3 text-xs text-slate-500 flex flex-wrap justify-between gap-2">
            <span>Andres ERP Calcário — relatório gerado em {emittedAt}</span>
            <span>Documento de encerramento e prestação de contas do exercício {year}</span>
          </div>
        </>
      )}

      <style>{`
        @media print {
          .no-print { display: none !important; }
          @page { size: A4 landscape; margin: 8mm; }
          html, body { background: #fff !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          thead { display: table-header-group; }
          tr { break-inside: avoid; }
          .print-grid { display: grid !important; grid-template-columns: 1fr 1fr !important; gap: 6mm !important; }
          .print-chart { height: 170px !important; }
          .print-hint { display: none !important; }
          table { font-size: 9.5px !important; }
          th, td { padding: 2.5px 3px !important; }
        }
      `}</style>
    </div>
  );
}