import { useTranslation } from 'react-i18next';
import { useFormat, useValueLabel } from '../utils/format';
import { movementColor } from '../utils/movement';

interface Props {
  tipos: { name: string; count: number }[];
  value: string | null;
  onChange: (tipo: string | null) => void;
}

export function MovementFilter({ tipos, value, onChange }: Props) {
  const { t } = useTranslation();
  const { num } = useFormat();
  const tv = useValueLabel();
  const total = tipos.reduce((s, x) => s + x.count, 0);

  const options: { key: string | null; label: string; count: number; color?: string }[] = [
    { key: null, label: t('filter.all'), count: total },
    ...tipos.map(x => ({ key: x.name, label: tv(x.name), count: x.count, color: movementColor(x.name) })),
  ];

  return (
    <div className="sticky top-14 sm:top-16 z-40 bg-slate-100/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-[0.65rem] sm:text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {t('filter.label')}
        </span>
        <div role="group" aria-label={t('filter.label')} className="flex flex-wrap gap-1.5">
          {options.map(o => {
            const active = o.key === value;
            return (
              <button
                key={o.key ?? 'all'}
                type="button"
                aria-pressed={active}
                onClick={() => onChange(o.key)}
                className={[
                  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold transition-colors cursor-pointer',
                  active
                    ? 'bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-800 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500',
                ].join(' ')}
              >
                {o.color && <span className="block w-2 h-2 rounded-full" style={{ backgroundColor: o.color }} />}
                {o.label}
                <span className={active ? 'opacity-70' : 'text-slate-400 dark:text-slate-500'}>{num(o.count)}</span>
              </button>
            );
          })}
        </div>
        <span className="hidden lg:inline text-[0.65rem] text-slate-400 dark:text-slate-500">{t('filter.hint')}</span>
      </div>
    </div>
  );
}
