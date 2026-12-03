import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { formatBRL } from "@/components/utils/formatters";

export const COLORS = {
  income: "#10b981",
  expense: "#ef4444",
  result: "#7c3aed",
  neutral: "#6366f1",
  palette: ["#7c3aed", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6", "#f97316", "#64748b", "#ec4899"]
};

export function formatCompact(value) {
  const v = Number(value) || 0;
  const abs = Math.abs(v);
  if (abs >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
  if (abs >= 1000) return `${(v / 1000).toFixed(0)}k`;
  return v.toFixed(0);
}

export function ChartCard({ title, subtitle, action, children, className = "" }) {
  return (
    <Card className={`border-slate-200 shadow-sm ${className}`}>
      <CardContent className="pt-5 pb-4">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

export function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const rows = payload.filter((p) => p.dataKey !== "base" && p.value !== undefined && p.value !== null);
  if (!rows.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg text-xs">
      <p className="font-bold text-slate-800 mb-1">{label}</p>
      {rows.map((p) => (
        <p key={p.dataKey} className="flex items-center justify-between gap-4 text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color || p.fill }} />
            {p.name}
          </span>
          <span className="font-semibold text-slate-900 tabular-nums">{formatBRL(p.value)}</span>
        </p>
      ))}
    </div>
  );
}