import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

/** Formatação numérica conforme o idioma da interface: vírgula em português, ponto em inglês. */
export function useFormat() {
  const { i18n } = useTranslation();
  const locale = i18n.language.startsWith('pt') ? 'pt-BR' : 'en-US';

  return useMemo(() => {
    const num = (n: number, digits = 0) =>
      n.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
    return {
      locale,
      num,
      pct: (n: number, digits = 1) => `${num(n, digits)}%`,
    };
  }, [locale]);
}

/** Traduz o nome de uma classe da planilha (sempre em português) para o idioma da interface. */
export function useValueLabel() {
  const { i18n } = useTranslation();
  const isPt = i18n.language.startsWith('pt');
  return useCallback(
    (name: string) => (isPt ? name : VALUES_EN[name] ?? name),
    [isPt]
  );
}

const VALUES_EN: Record<string, string> = {
  'Fácies Gramado': 'Gramado Facies',
  'Fácies Caxias': 'Caxias Facies',
  'Fácies Várzea do Cedro': 'Várzea do Cedro Facies',

  'Neossolo Regolítico húmico léptico ou típico': 'Regolithic Neosol (humic, leptic or typic)',
  'Argissolo Vermelho alumínico / Latossolo Vermelho aluminoférrico':
    'Aluminic Red Argisol / Alumino-ferric Red Latosol',

  Xisto: 'Schist',
  Basalto: 'Basalt',

  'Mata nativa': 'Native forest',
  'Mata com até 50% antrópico': 'Forest with up to 50% human use',
  'Mata com até 30% antrópico': 'Forest with up to 30% human use',
  'Uso agrícola misto': 'Mixed agricultural use',
  Água: 'Water',
  Silvicultura: 'Forestry',

  'Deslizamento planar': 'Planar slide',
  'Deslizamento rotacional': 'Rotational slide',
  'Fluxo de detritos': 'Debris flow',
};
