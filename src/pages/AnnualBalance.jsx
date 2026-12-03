import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Printer, PieChart, Loader2 } from "lucide-react";
import BalanceKpis from "@/components/balance/BalanceKpis";
import MonthlyBalanceChart from "@/components/balance/MonthlyBalanceChart";
import CategoryTable from "@/components/balance/CategoryTable";
import BranchBalanceTable from "@/components/balance/BranchBalanceTable";
import CategoryTransactionsDialog from "@/components/balance/CategoryTransactionsDialog";

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = [0, 1, 2, 3, 4].map((offset) => CURRENT_YEAR - offset);
const SEM_CATEGORIA = "Sem categoria";

async function fetchYearTransactions(year, companyId) {
  const query = { due_date: { $gte: `${year}-01-01`, $lte: `${year}-12-31` } };
  if (companyId) query.company_id = companyId;
  const rows = [];
  let cursor;
  for (let page = 0; page < 20; page += 1) {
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

export default function AnnualBalance() {
  const [year, setYear] = useState(String(CURRENT_YEAR));
  const [branch, setBranch] = useState("all");
  const [detail, setDetail] = useState(null);

  const { data: companies = [] } = useQuery({
    queryKey: ["companies-balance"],
    queryFn: () => base44.entities.Company.filter({ is_active: true }),
    initialData: []
  });

  const { data: transactions = [], isLoading, refetch } = useQuery({
    queryKey: ["annual-balance", year, branch],
    queryFn: () => fetchYearTransactions(year, branch === "all" ? null : branch),
    initialData: []
  });

  const companyNames = useMemo(
    () => Object.fromEntries(companies.map((c) => [c.id, c.name])),
    [companies]
  );

  const computed = useMemo(() => {
    const months = MONTHS.map((mes) => ({ mes, receitas: 0, despesas: 0, resultado: 0 }));
    const catMap = { receita: {}, despesa: {} };
    const branchMap = {};
    let receitas = 0;
    let despesas = 0;

    transactions.forEach((t) => {
      const value = Number(t.amount) || 0;
      const isReceita = t.type === "receita";
      if (isReceita) receitas += value;
      else despesas += value;

      const monthIndex = Number(String(t.due_date || "").slice(5, 7)) - 1;
      if (monthIndex >= 0 && monthIndex < 12) {
        if (isReceita) months[monthIndex].receitas += value;
        else months[monthIndex].despesas += value;
      }

      const category = String(t.category || "").trim() || SEM_CATEGORIA;
      const bucket = catMap[isReceita ? "receita" : "despesa"];
      if (!bucket[category]) bucket[category] = { category, total: 0, count: 0 };
      bucket[category].total += value;
      bucket[category].count += 1;

      const branchId = t.company_id || "sem-filial";
      if (!branchMap[branchId]) branchMap[branchId] = { company_id: branchId, receitas: 0, despesas: 0 };
      if (isReceita) branchMap[branchId].receitas += value;
      else branchMap[branchId].despesas += value;
    });

    months.forEach((m) => { m.resultado = m.receitas - m.despesas; });

    const toRows = (bucket) => Object.values(bucket).sort((a, b) => b.total - a.total);
    const branchRows = Object.values(branchMap)
      .map((row) => ({ ...row, name: companyNames[row.company_id] || "Filial não identificada" }))
      .sort((a, b) => b.despesas - a.despesas);

    const categories = Array.from(new Set(
      transactions.map((t) => String(t.category || "").trim()).filter(Boolean)
    )).sort();

    return {
      months,
      expenseRows: toRows(catMap.despesa),
      incomeRows: toRows(catMap.receita),
      branchRows,
      categories,
      totals: { receitas, despesas, resultado: receitas - despesas }
    };
  }, [transactions, companyNames]);

  const detailItems = useMemo(() => {
    if (!detail) return [];
    return transactions
      .filter((t) => t.type === detail.type)
      .filter((t) => (String(t.category || "").trim() || SEM_CATEGORIA) === detail.category);
  }, [detail, transactions]);

  const branchLabel = branch === "all" ? "Todas as filiais" : (companyNames[branch] || "Filial");

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 print:p-0 print:max-w-none print:space-y-4">
      {/* Cabeçalho exclusivo da impressão */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-2">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Balancete Anual {year}</h2>
            <p className="text-sm text-slate-700">{branchLabel}</p>
          </div>
          <p className="text-xs text-slate-500">
            Emitido em {new Date().toLocaleString("pt-BR")}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-between items-start gap-3 no-print">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
            <PieChart className="w-8 h-8 text-violet-600" />
            Balancete Anual
          </h1>
          <p className="text-slate-500 mt-1">
            {branchLabel} • {year} — entradas, saídas por categoria e resultado do ano
          </p>
        </div>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-2" />
          Imprimir
        </Button>
      </div>

      <Card className="no-print">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="space-y-1">
              <Label className="text-xs">Ano</Label>
              <Select value={year} onValueChange={setYear}>
                <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {YEARS.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Filial</Label>
              <Select value={branch} onValueChange={setBranch}>
                <SelectTrigger className="w-64"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as filiais</SelectItem>
                  {companies.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex items-center justify-center h-64 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Carregando lançamentos do ano...
        </div>
      ) : (
        <>
          <BalanceKpis totals={computed.totals} />

          <MonthlyBalanceChart data={computed.months} />

          <div className="grid xl:grid-cols-2 gap-4 print-grid">
            <CategoryTable
              title="Balancete de saídas"
              subtitle="Clique em uma categoria para ver e reclassificar os lançamentos"
              rows={computed.expenseRows}
              total={computed.totals.despesas}
              accent="text-red-600"
              emptyText="Nenhuma saída lançada no ano."
              onSelect={(category) => setDetail({ type: "despesa", category })}
            />
            <CategoryTable
              title="Balancete de entradas"
              subtitle="Receitas do ano agrupadas por categoria"
              rows={computed.incomeRows}
              total={computed.totals.receitas}
              accent="text-green-600"
              emptyText="Nenhuma entrada lançada no ano."
              onSelect={(category) => setDetail({ type: "receita", category })}
            />
          </div>

          <BranchBalanceTable rows={computed.branchRows} />
        </>
      )}

      <CategoryTransactionsDialog
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail ? `${detail.type === "despesa" ? "Saídas" : "Entradas"} — ${detail.category}` : ""}
        items={detailItems}
        categories={computed.categories}
        companyNames={companyNames}
        onChanged={() => refetch()}
      />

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
          table { font-size: 10px !important; }
          th, td { padding: 3px 4px !important; }
        }
      `}</style>
    </div>
  );
}