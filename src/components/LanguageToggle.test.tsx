import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import { LanguageToggle } from './LanguageToggle';

describe('LanguageToggle', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('highlights the active language and switches between EN and HI', () => {
    render(<LanguageToggle />);

    const enButton = screen.getByRole('button', { name: /english|अंग्रेज़ी/i });
    const hiButton = screen.getByRole('button', { name: /hindi|हिन्दी/i });

    expect(enButton).toHaveAttribute('aria-pressed', 'true');
    expect(hiButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(hiButton);

    expect(i18n.language).toBe('hi');
    expect(document.documentElement.lang).toBe('hi');
    expect(hiButton).toHaveAttribute('aria-pressed', 'true');
    expect(enButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(enButton);

    expect(i18n.language).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });
});
