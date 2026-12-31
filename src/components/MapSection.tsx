import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import type { FreqItem, RawRow } from '../types/data';
import { useFormat, useValueLabel } from '../utils/format';
import { movementColor } from '../utils/movement';

// Leaflet só é baixado quando a seção do mapa é renderizada
const MapView = lazy(() => import('./MapView'));

interface Props {
  rows: RawRow[];
  allRows: RawRow[];
  byTipo: FreqItem[];
}

export function MapSection({ rows, allRows, byTipo }: Props) {
  const { t } = useTranslation();
  const { num } = useFormat();
  const tv = useValueLabel();

  return (
    <div className="my-6 sm:my-8">
      <div className="flex items-center gap-2 mb-2">
        <span className="block w-1 h-5 rounded bg-blue-600 dark:bg-blue-400 shrink-0" />
        <h2 className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100">{t('map.title')}</h2>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{t('map.subtitle')}</p>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 sm:p-4 shadow-sm min-w-0">
        <Suspense
          fallback={
            <div className="h-[420px] sm:h-[520px] flex items-center justify-center text-xs text-slate-400">
              {t('map.loading')}
            </div>
          }
        >
          <MapView rows={rows} allRows={allRows} />
        </Suspense>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-slate-600 dark:text-slate-300">
          {byTipo.map(x => (
            <span key={x.name} className="inline-flex items-center gap-1.5">
              <span className="block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: movementColor(x.name) }} />
              {tv(x.name)}
            </span>
          ))}
          <span className="ml-auto text-slate-400 dark:text-slate-500">{t('map.count', { n: num(rows.length) })}</span>
        </div>
      </div>
    </div>
  );
}
