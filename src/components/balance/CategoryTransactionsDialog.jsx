import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Check, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { formatBRL, formatDate } from "@/components/utils/formatters";

export default function CategoryTransactionsDialog({ open, onClose, title, items, categories, companyNames, onChanged }) {
  const [drafts, setDrafts] = useState({});
  const [saving, setSaving] = useState(null);

  const total = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  const saveCategory = async (item) => {
    const value = String(drafts[item.id] ?? item.category ?? "").trim();
    if (!value || value === item.category) return;
    setSaving(item.id);
    await base44.entities.Transaction.update(item.id, { category: value });
    setSaving(null);
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[item.id];
      return next;
    });
    toast.success("Categoria atualizada");
    onChanged?.();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {items.length} lançamento(s) • total {formatBRL(total)} — ajuste a categoria diretamente na lista
          </DialogDescription>
        </DialogHeader>

        <datalist id="balance-categories">
          {categories.map((cat) => <option key={cat} value={cat} />)}
        </datalist>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500 text-xs uppercase tracking-wide">
                <th className="py-2 pr-2">Data</th>
                <th className="py-2 px-2">Descrição</th>
                <th className="py-2 px-2">Filial</th>
                <th className="py-2 px-2 text-right">Valor</th>
                <th className="py-2 pl-2">Categoria</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b last:border-0">
                  <td className="py-2 pr-2 text-slate-600 whitespace-nowrap">{formatDate(item.due_date)}</td>
                  <td className="py-2 px-2 text-slate-800">{item.description}</td>
                  <td className="py-2 px-2 text-slate-500">{companyNames[item.company_id] || "—"}</td>
                  <td className="py-2 px-2 text-right font-medium text-slate-800 whitespace-nowrap">
                    {formatBRL(item.amount)}
                  </td>
                  <td className="py-2 pl-2">
                    <div className="flex items-center gap-1">
                      <Input
                        list="balance-categories"
                        value={drafts[item.id] ?? item.category ?? ""}
                        onChange={(e) => setDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))}
                        onKeyDown={(e) => { if (e.key === "Enter") saveCategory(item); }}
                        className="h-8 text-sm w-44"
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                        disabled={saving === item.id}
                        onClick={() => saveCategory(item)}
                      >
                        {saving === item.id
                          ? <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                          : <Check className="w-4 h-4 text-green-600" />}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  );
}