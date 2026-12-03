import React from "react";
import { Treemap, ResponsiveContainer, Tooltip } from "recharts";
import { ChartCard, COLORS } from "./chartUtils";
import { formatBRL } from "@/components/utils/formatters";

function TreemapCell(props) {
  const { x, y, width, height, index, payload } = props;
  const name = payload?.name || "";
  const value = payload?.size || 0;
  const color = COLORS.palette[index % COLORS.palette.length];
  const label = name.length > 22 ? `${name.slice(0, 21)}…` : name;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} style={{ fill: color, stroke: "#fff", strokeWidth: 2 }} />
      {width > 110 && height > 46 && (
        <>
          <text x={x + 10} y={y + 24} fill="#fff" fontSize={12} fontWeight={700}>
            {label}
          </text>
          <text x={x + 10} y={y + 42} fill="#fff" fontSize={11} opacity={0.9}>
            {formatBRL(value)}
          </text>
        </>
      )}
    </g>
  );
}

function TreemapTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg text-xs">
      <p className="font-bold text-slate-800">{row.name}</p>
      <p className="font-semibold text-slate-900 tabular-nums">{formatBRL(row.size)}</p>
    </div>
  );
}

export default function ExpenseTreemap({ data }) {
  const rows = data.map((row) => ({ name: row.category, size: row.total }));
  return (
    <ChartCard
      title="Mapa de despesas"
      subtitle="Onde o dinheiro está sendo consumido, por categoria"
    >
      {rows.length === 0 ? (
        <div className="h-72 flex items-center justify-center text-sm text-slate-400">
          Nenhuma saída lançada no período.
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <Treemap
              data={rows}
              dataKey="size"
              aspectRatio={4 / 3}
              stroke="#fff"
              content={<TreemapCell />}
              isAnimationActive={false}
            >
              <Tooltip content={<TreemapTooltip />} />
            </Treemap>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
}