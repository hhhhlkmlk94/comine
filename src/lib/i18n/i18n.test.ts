import { describe, it, expect } from 'vitest';
import { locales, getLocale, setLocale, translate } from './index';
import en from './locales/en.json';
import zh from './locales/zh.json';
import ru from './locales/ru.json';

function flattenKeys(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flattenKeys(v as Record<string, unknown>, key));
    } else if (typeof v === 'string') {
      out[key] = v;
    }
  }
  return out;
}

describe('i18n zh-CN localization', () => {
  it('defaults to Simplified Chinese and lists zh first', () => {
    expect(locales[0]).toEqual({
      code: 'zh',
      name: 'Simplified Chinese',
      nativeName: '简体中文',
    });
    expect(getLocale()).toBe('zh');
    expect(translate('nav.downloads')).toBe('下载列表');
  });

  it('can switch between zh, en, and ru', () => {
    setLocale('en');
    expect(translate('nav.downloads')).toBe('Downloads');
    setLocale('ru');
    expect(translate('nav.downloads')).toBe('Загрузки');
    setLocale('zh');
    expect(translate('nav.downloads')).toBe('下载列表');
  });

  it('keeps all translation keys and placeholders aligned with en.json', () => {
    const enFlat = flattenKeys(en);
    const zhFlat = flattenKeys(zh);
    const ruFlat = flattenKeys(ru);

    expect(Object.keys(zhFlat).sort()).toEqual(Object.keys(enFlat).sort());
    expect(Object.keys(ruFlat).sort()).toEqual(Object.keys(enFlat).sort());

    const placeholderRegex = /\{\{?\w+\}?\}/g;
    for (const [key, enVal] of Object.entries(enFlat)) {
      const enTokens = (enVal.match(placeholderRegex) ?? []).sort();
      const zhTokens = (zhFlat[key].match(placeholderRegex) ?? []).sort();
      expect(zhTokens, `Placeholder mismatch for ${key}`).toEqual(enTokens);
    }
  });
});
