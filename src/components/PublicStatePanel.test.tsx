import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '@/i18n';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PublicEmptyState, PublicLoadingState } from './PublicStatePanel';

describe('PublicStatePanel', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders loading state with accessible status role and Hindi translation', async () => {
    render(<PublicLoadingState />);
    expect(screen.getByRole('status')).toHaveTextContent(
      /loading disclosure register/i,
    );

    await i18n.changeLanguage('hi');
    expect(screen.getByRole('status')).toHaveTextContent(/लोड हो रहा है/);
  });

  it('renders empty state with optional action button', () => {
    const onClear = vi.fn();
    render(
      <PublicEmptyState
        message="No medicines match the current filters."
        action={
          <button type="button" onClick={onClear}>
            Clear filters
          </button>
        }
      />,
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      /no medicines match the current filters/i,
    );
    fireEvent.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('shows loading state inside PublicLayout when isLoading is true', () => {
    render(
      <MemoryRouter>
        <PublicLayout isLoading>
          <div>Loaded content</div>
        </PublicLayout>
      </MemoryRouter>,
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      /loading disclosure register/i,
    );
    expect(screen.queryByText('Loaded content')).not.toBeInTheDocument();
  });
});
