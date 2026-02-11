import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { i18n, setLanguage } from '@/i18n';
import { supportedLanguages, type SupportedLanguage } from '@/i18n/resources';

export function useAppLanguage() {
  const { t } = useTranslation('common');

  const language = (i18n.language ?? 'en') as SupportedLanguage;

  const options = useMemo(
    () =>
      supportedLanguages.map((lng) => ({
        value: lng,
        label: lng === 'en' ? t('language.english') : t('language.spanish'),
      })),
    [t]
  );

  const changeLanguage = useCallback(async (lng: SupportedLanguage) => {
    await setLanguage(lng);
  }, []);

  return { language, options, changeLanguage };
}
