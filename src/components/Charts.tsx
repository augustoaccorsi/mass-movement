import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend, Sector, LabelList,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import type { CrossItem } from '../types/data';
import { useFormat, useValueLabel } from '../utils/format';


const COLORS = [
  '#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6',
  '#06b6d4','#d97706','#059669','#1d4ed8','#9333ea',
  '#0891b2','#b45309','#047857','#6d28d9','#b91c1c',
];

interface TooltipProps {
  active?: boolean;
  payload?: { name: string; value: number; payload: Record<string, unknown> }[];
  label?: string;
}

export function CustomTooltip({ active, payload, label }: TooltipProps) {
  const { t } = useTranslation();
  const { num } = useFormat();
  const tv = useValueLabel();
  if (!active || !payload?.length) return null;
  const name = tv(label ?? (payload[0]?.payload?.name as string) ?? payload[0]?.name);
  const value = payload[0]?.value;
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs shadow-lg max-w-50">
      <div className="font-semibold text-slate-800 dark:text-slate-100 mb-1 wrap-break-word">
        {name}
      </div>
      <div className="text-blue-500 dark:text-blue-400">
        {t('tooltip.occurrences')}: <strong>{typeof value === 'number' ? num(value) : value}</strong>
      </div>
    </div>
  );
}

interface BarData { name: string; count: number; pct: number; area?: number; }

interface HBarProps {
  data: BarData[];
  dataKey?: 'count' | 'pct' | 'area';
  label?: string;
  maxItems?: number;
  colorOffset?: number;
  /** Cor fixa por nome de classe (ex.: tipo de movimento); sem isso usa a paleta padrão */
  colorOf?: (name: string) => string;
}

export function HorizontalBarChart({ data, dataKey = 'count', label, maxItems = 10, colorOffset = 0, colorOf }: HBarProps) {
  const { num } = useFormat();
  const tv = useValueLabel();
  const slice = data.slice(0, maxItems).reverse();
  const height = Math.max(200, slice.length * 40);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={slice} layout="vertical" margin={{ top: 0, right: 44, left: 4, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v: number) => num(v)} />
        <YAxis
          type="category"
          dataKey="name"
          width={160}
          tick={{ fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v: string) => { const n = tv(v); return n.length > 30 ? n.slice(0, 29) + '…' : n; }}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
        <Bar dataKey={dataKey} name={label ?? dataKey} radius={[0, 4, 4, 0]}>
          {slice.map((d, i) => (
            <Cell key={i} fill={colorOf ? colorOf(d.name) : COLORS[(i + colorOffset) % COLORS.length]} />
          ))}
          <LabelList
            dataKey={dataKey}
            position="right"
            style={{ fontSize: 10, fill: 'var(--label-color, #64748b)' }}
            formatter={(v: number) => num(v)}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

interface PieData { name: string; count: number; pct: number; }

export function DonutChart({ data, maxItems = 8, colorOf }: { data: PieData[]; maxItems?: number; colorOf?: (name: string) => string }) {
  const { pct: fmtPct } = useFormat();
  const tv = useValueLabel();
  const slice = data.slice(0, maxItems);
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={slice} dataKey="count" nameKey="name"
          cx="50%" cy="50%" innerRadius={55} outerRadius={90}
          paddingAngle={2} stroke="none"
          activeShape={(props: unknown) => {
            const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props as {
              cx: number; cy: number; innerRadius: number; outerRadius: number;
              startAngle: number; endAngle: number; fill: string;
            };
            return <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius + 6} startAngle={startAngle} endAngle={endAngle} fill={fill} />;
          }}
          label={({ pct }: { pct: number }) => fmtPct(pct)}
          labelLine={false}
        >
          {slice.map((d, i) => <Cell key={i} fill={colorOf ? colorOf(d.name) : COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={(v: string) => { const n = tv(v); return n.length > 28 ? n.slice(0, 27) + '…' : n; }}
          wrapperStyle={{ fontSize: 10 }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

interface StackedBarProps {
  data: CrossItem[];
  keys: string[];
  label?: string;
}

export function StackedBarChart({ data, keys, label }: StackedBarProps) {
  const { num } = useFormat();
  const tv = useValueLabel();
  const height = Math.max(220, data.length * 44);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 4, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v: number) => num(v)} />
        <YAxis
          type="category"
          dataKey="name"
          width={160}
          tick={{ fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v: string) => { const n = tv(v); return n.length > 30 ? n.slice(0, 29) + '…' : n; }}
        />
        <Tooltip
          content={<CustomTooltip />}
          cursor={{ fill: 'rgba(148,163,184,0.08)' }}
        />
        <Legend
          formatter={(v: string) => { const n = tv(v); return n.length > 28 ? n.slice(0, 27) + '…' : n; }}
          wrapperStyle={{ fontSize: 10 }}
        />
        {keys.map((k, i) => (
          <Bar key={k} dataKey={k} name={label ? `${tv(k)}` : tv(k)} stackId="a"
            fill={COLORS[i % COLORS.length]}
            radius={i === keys.length - 1 ? [0, 4, 4, 0] : [0, 0, 0, 0]}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
