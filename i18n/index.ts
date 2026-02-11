import * as Localization from 'expo-localization';
import * as SecureStore from 'expo-secure-store';
import i18nextModule, { type i18n as I18nInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { defaultLanguage, resources, supportedLanguages, type SupportedLanguage } from './resources';

const LANGUAGE_KEY = 'app_language';

export const i18n: I18nInstance = i18nextModule as unknown as I18nInstance;

function normalizeLanguageTag(tag: string): SupportedLanguage {
  // Accept things like "en-US" or "es-DO".
  const lower = tag.toLowerCase();
  const parts = lower.split('-');
  const base = parts[0];

  // Prefer an exact supported tag if present.
  const exact = supportedLanguages.find((lng) => lng.toLowerCase() === lower);
  if (exact) return exact;

  // Map any Spanish variant to es-DO.
  if (base === 'es') return 'es-DO';
  if (base === 'en') return 'en';

  return defaultLanguage;
}

export async function getStoredLanguage(): Promise<SupportedLanguage | null> {
  try {
    const stored = await SecureStore.getItemAsync(LANGUAGE_KEY);
    if (!stored) return null;
    return normalizeLanguageTag(stored);
  } catch {
    return null;
  }
}

export function getDeviceLanguage(): SupportedLanguage {
  const localeTag = Localization.getLocales()?.[0]?.languageTag;
  if (!localeTag) return defaultLanguage;
  return normalizeLanguageTag(localeTag);
}

export async function initI18n(): Promise<void> {
  if (i18n.isInitialized) return;

  const stored = await getStoredLanguage();
  const device = getDeviceLanguage();
  const lng = stored ?? device;

  await i18n
    .use(initReactI18next)
    .init({
      resources,
      lng,
      fallbackLng: defaultLanguage,
      supportedLngs: [...supportedLanguages],
      // React Native: do not escape.
      interpolation: { escapeValue: false },
      compatibilityJSON: 'v4',
      returnNull: false,
    });
}

export async function setLanguage(language: SupportedLanguage): Promise<void> {
  await SecureStore.setItemAsync(LANGUAGE_KEY, language);
  await i18n.changeLanguage(language);
}

// Kick off initialization early (RootLayout also awaits this during startup).
void initI18n();
