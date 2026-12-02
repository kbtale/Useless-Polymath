import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { decodeMorse } from './cryptography/morse_code/logic';
import { MorseTool } from './cryptography/morse_code/MorseTool';
import { getDoomsday } from './chronometry/doomsday/logic';
import { getMonthFromOrdinal, getOrdinalDate } from './chronometry/ordinal/logic';
import { BitwisePractice } from './logic/bitwise/BitwisePractice';
import { Rule72Practice } from './logic/rule_72/Rule72Practice';
import { ELEMENTS } from './science/periodic_table/logic';
import { PeriodicTableTool } from './science/periodic_table/PeriodicTableTool';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: string | { defaultValue?: string }) =>
      typeof opts === 'string' ? opts : opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

describe('Module regression tests', () => {
  afterEach(() => {
    cleanup();
  });
  it('allows typing dashes in MorseTool and returns empty string for empty decodeMorse', () => {
    expect(decodeMorse('')).toBe('');
    expect(decodeMorse('.-   -...')).toBe('AB');

    render(<MorseTool />);
    const morseInput = screen.getByPlaceholderText('... --- ...');
    fireEvent.change(morseInput, { target: { value: '... --- ...' } });
    expect((morseInput as HTMLInputElement).value).toBe('... --- ...');
  });

  it('includes all 118 elements and places Actinium at column 3 in f-block', () => {
    expect(ELEMENTS.length).toBe(118);
    expect(ELEMENTS.find((e) => e.symbol === 'Og')?.number).toBe(118);

    const { container } = render(<PeriodicTableTool />);
    const acButton = container.querySelector('button[aria-label="Ac, atomic number 89"]');
    expect(acButton).not.toBeNull();
    expect((acButton as HTMLElement).style.gridColumn).toBe('3');
  });

  it('clamps ordinal date and month bounds safely', () => {
    expect(getMonthFromOrdinal(400, 2025)).toEqual({ month: 12, day: 31 });
    expect(getOrdinalDate(99, 2, 2025).ordinal).toBe(59);
  });

  it('handles negative years in getDoomsday without NaN or negative weekday', () => {
    const day = getDoomsday(-44);
    expect(day).toBeGreaterThanOrEqual(0);
    expect(day).toBeLessThanOrEqual(6);
  });

  it('provides a Next button after incorrect answer in BitwisePractice and Rule72Practice', () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    try {
      const { unmount } = render(<BitwisePractice />);
      const checkBtn = screen.getByRole('button', { name: 'check' });
      fireEvent.click(checkBtn);
      expect(screen.getByRole('button', { name: 'next' })).toBeTruthy();
      unmount();

      render(<Rule72Practice />);
      const input = screen.getByPlaceholderText('?');
      fireEvent.change(input, { target: { value: '999' } });
      fireEvent.click(screen.getByRole('button', { name: 'CHECK' }));
      expect(screen.getByRole('button', { name: 'next' })).toBeTruthy();
    } finally {
      randomSpy.mockRestore();
    }
  });
});
