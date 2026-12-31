import { useTranslation } from 'react-i18next';
import type { CombinationItem } from '../types/data';
import { useFormat, useValueLabel } from '../utils/format';

interface Props {
  top: CombinationItem;
  totalRows: number;
}

export function TopCombinationCard({ top, totalRows }: Props) {
  const { t } = useTranslation();
  const { num, pct } = useFormat();
  const tv = useValueLabel();

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-800 dark:from-blue-700 dark:to-blue-900 rounded-xl p-5 shadow-md text-white mb-6">
      {/* background decoration */}
      <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/5" />
      <div className="absolute -right-2 -bottom-6 w-24 h-24 rounded-full bg-white/5" />

      <div className="relative">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-200">
            {t('highlight.label')}
          </span>
          <span className="text-xs font-bold bg-white/20 px-2 py-0.5 rounded-full">
            #{1}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {[top.unidade, top.solo, top.matOrigem, top.declividade, top.legenda, top.tipoMovimento]
            .filter((v): v is string => !!v)
            .map(tv)
            .map((v, i) => (
            <span key={i} className="inline-block px-2.5 py-1 rounded-lg bg-white/15 text-xs font-semibold">
              {v}
            </span>
          ))}
        </div>

        <div className="flex items-end gap-6">
          <div>
            <div className="text-4xl font-extrabold leading-none">
              {pct(top.pct)}
            </div>
            <div className="text-blue-200 text-xs mt-1">{t('highlight.ofTotal')}</div>
          </div>
          <div>
            <div className="text-2xl font-bold leading-none">
              {num(top.count)}
            </div>
            <div className="text-blue-200 text-xs mt-1">
              {t('highlight.of')} {num(totalRows)} {t('highlight.occurrences')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
