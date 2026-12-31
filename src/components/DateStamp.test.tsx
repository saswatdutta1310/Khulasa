import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '@/i18n';
import { DateStamp } from './DateStamp';

const mockUseReducedMotion = vi.fn(() => false);

vi.mock('motion/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('motion/react')>();
  return {
    ...actual,
    useReducedMotion: () => mockUseReducedMotion(),
  };
});

describe('DateStamp', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
    mockUseReducedMotion.mockReturnValue(false);
  });

  it('renders current, due, and overdue statuses with distinct register colors', () => {
    const { rerender } = render(<DateStamp daysAgo={2} date="2026-12-29" />);
    let stamp = screen.getByRole('img', {
      name: /last updated 2026-12-29 \(current\)/i,
    });
    expect(stamp).toHaveAttribute('data-status', 'current');
    expect(stamp).toHaveClass('border-primary', 'text-primary');
    expect(stamp).toHaveAttribute('data-reduced-motion', 'false');
    expect(screen.getByText('2026-12-29')).toBeInTheDocument();

    rerender(<DateStamp daysAgo={9} date="2026-12-22" />);
    stamp = screen.getByRole('img', {
      name: /last updated 2026-12-22 \(due\)/i,
    });
    expect(stamp).toHaveAttribute('data-status', 'due');
    expect(stamp).toHaveClass(
      'border-due',
      'text-due-foreground',
      'dark:text-due',
    );

    rerender(<DateStamp daysAgo={14} date="2026-12-17" />);
    stamp = screen.getByRole('img', {
      name: /last updated 2026-12-17 \(overdue\)/i,
    });
    expect(stamp).toHaveAttribute('data-status', 'overdue');
    expect(stamp).toHaveClass('border-overdue', 'text-overdue');
  });

  it('disables the press-in animation when reduced motion is set', () => {
    mockUseReducedMotion.mockReturnValue(true);

    render(<DateStamp daysAgo={1} date="2026-12-30" />);
    const stamp = screen.getByRole('img');
    expect(stamp).toHaveAttribute('data-reduced-motion', 'true');
  });
});
