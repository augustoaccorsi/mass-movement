import { useTranslation } from 'react-i18next';

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        <p className="font-semibold text-slate-700 dark:text-slate-200">{t('footer.institution')}</p>
        <p>{t('footer.advisors')}</p>
        <p>{t('footer.source')}</p>
        <p>{t('footer.funding')}</p>
      </div>
    </footer>
  );
}
