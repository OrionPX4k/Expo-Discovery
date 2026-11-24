import { resolveThemeName } from './theme';

describe('resolveThemeName', () => {
  it('respecte un choix explicite, quoi que dise le téléphone', () => {
    expect(resolveThemeName('light', 'dark', true)).toBe('light');
    expect(resolveThemeName('dark', 'light', false)).toBe('dark');
  });

  it('en mode « système », suit le téléphone', () => {
    expect(resolveThemeName('system', 'light', false)).toBe('light');
    expect(resolveThemeName('system', 'dark', false)).toBe('dark');
    expect(resolveThemeName('system', 'unspecified', false)).toBe('dark');
  });

  it('en mode « système », le contraste renforcé passe avant clair/sombre', () => {
    expect(resolveThemeName('system', 'light', true)).toBe('contrast');
  });
});
