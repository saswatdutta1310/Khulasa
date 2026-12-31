import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import '@/i18n';
import { SampleDataRibbon } from './SampleDataRibbon';

describe('SampleDataRibbon', () => {
  it('renders a status region with sample data notice', () => {
    render(<SampleDataRibbon />);
    expect(screen.getByRole('status')).toHaveTextContent(/sample data/i);
  });
});
