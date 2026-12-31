import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import { ScheduleBadge } from './ScheduleBadge';

describe('ScheduleBadge', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('uses red schedule styling for H, H1, and X', () => {
    const { rerender } = render(<ScheduleBadge schedule="H" />);
    expect(screen.getByText('Rx · H')).toHaveClass('bg-schedule');

    rerender(<ScheduleBadge schedule="H1" />);
    expect(screen.getByText('Rx · H1')).toHaveClass('bg-schedule');

    rerender(<ScheduleBadge schedule="X" />);
    expect(screen.getByText('Rx · X')).toHaveClass('bg-schedule');
  });

  it('uses neutral outline styling for OTC', () => {
    render(<ScheduleBadge schedule="OTC" />);
    const badge = screen.getByText('OTC');
    expect(badge).not.toHaveClass('bg-schedule');
    expect(badge).toHaveClass('border');
    expect(badge).toHaveClass('text-foreground');
  });

  it('renders description when showDescription is true', () => {
    render(<ScheduleBadge schedule="H1" showDescription />);
    expect(
      screen.getByText(/schedule h1 — restricted register/i),
    ).toBeInTheDocument();
  });
});
