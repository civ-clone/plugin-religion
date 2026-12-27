import { t } from 'i18next';

/**
 * Religions' names, given by their classes', as a list in `language`: "Islam and Taoism". An i18next formatter,
 *  `{{action.removes, religionNames}}`; the text it goes in escapes it or not, as any other's.
 */
export const religionNames = (
  religions: unknown,
  language: string | undefined
): string =>
  new Intl.ListFormat(language, { type: 'conjunction' }).format(
    (Array.isArray(religions) ? religions : [])
      .filter((religion): religion is string => typeof religion === 'string')
      .map((religion) =>
        t(`Religion.name.${religion}`, {
          defaultValue: religion,
          interpolation: { escapeValue: false },
          ns: 'default',
        })
      )
  );

export default religionNames;
