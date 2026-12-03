import React from "react";
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ChartCard } from "./chartUtils";
import { formatBRL } from "@/components/utils/formatters";

export default function AccountsBar({ rows }) {
  return (
    <ChartCard
      title="Saldo por conta"
      subtitle="Posição atual de cada conta financeira das filiais selecionadas"
    >
      {rows.length === 0 ? (
        <div className="h-56 flex items-center justify-center text-sm text-slate-400">
          Nenhuma conta cadastrada.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={54} tickLine={false} />
              <YAxis tickFormatter={(v) => `${Math.round(v / 1000)}k`} tick={{ fontSize: 11 }} width={54} tickLine={false} />
              <Tooltip
                formatter={(value) => formatBRL(value)}
                contentStyle={{ borderRadius: 8, borderColor: "#e2e8f0", fontSize: 12 }}
              />
              <Bar dataKey="saldo" radius={[4, 4, 0, 0]} maxBarSize={56}>
                {rows.map((row) => (
                  <Cell key={row.name} fill={row.saldo >= 0 ? "#10b981" : "#ef4444"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
}