import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import './i18n';
import App from './App';

describe('App', () => {
  it('renders without crashing and shows the sample data ribbon', async () => {
    render(<App />);
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/sample data/i);
    expect(
      await screen.findByText(
        /khulasa pharmacy disclosure directory/i,
        {},
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  });
});
