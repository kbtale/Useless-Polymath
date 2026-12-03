import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { storageService } from '@/services/storage';
import { InteractiveGuide } from './InteractiveGuide';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: string | { defaultValue?: string; current?: number; total?: number }) => {
      if (typeof opts === 'string') return opts;
      if (opts?.defaultValue) return opts.defaultValue;
      return key;
    },
    i18n: { language: 'en' },
  }),
}));

const SAMPLE_GUIDE = `## The Concept
Learn the basics first.

## Reference Table
| Input | Output |
| :--- | :--- |
| A | 1 |

## Practice Tip
Keep it simple.`;

describe('InteractiveGuide', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('defaults to interactive mode on first open and full text on subsequent opens', () => {
    const { unmount } = render(<InteractiveGuide moduleId="binary" content={SAMPLE_GUIDE} />);

    const interactiveTab = screen.getByRole('tab', { name: 'Interactive' });
    const fullTextTab = screen.getByRole('tab', { name: 'Full Text' });
    expect(interactiveTab.getAttribute('aria-selected')).toBe('true');
    expect(fullTextTab.getAttribute('aria-selected')).toBe('false');

    fireEvent.click(fullTextTab);
    expect(fullTextTab.getAttribute('aria-selected')).toBe('true');
    expect(storageService.hasSeenGuide('binary')).toBe(true);
    unmount();

    const { unmount: unmountSecond } = render(
      <InteractiveGuide moduleId="binary" content={SAMPLE_GUIDE} />,
    );
    expect(screen.getByRole('tab', { name: 'Full Text' }).getAttribute('aria-selected')).toBe(
      'true',
    );
    unmountSecond();

    render(<InteractiveGuide moduleId="morse_code" content={SAMPLE_GUIDE} />);
    expect(screen.getByRole('tab', { name: 'Interactive' }).getAttribute('aria-selected')).toBe(
      'true',
    );
  });

  it('requires answering checkpoints to continue and offers Start Practice on completion', () => {
    const onStartPractice = vi.fn();
    render(
      <InteractiveGuide
        moduleId="binary"
        content={SAMPLE_GUIDE}
        onStartPractice={onStartPractice}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    const continueBtn = screen.getByRole('button', { name: 'Continue' });
    expect((continueBtn as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: /16/ }));
    expect((continueBtn as HTMLButtonElement).disabled).toBe(false);

    fireEvent.click(continueBtn);
    expect(screen.getByRole('button', { name: 'Quiz Me on This Table' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    const finishBtn = screen.getByRole('button', { name: 'Finish' });
    expect((finishBtn as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: /B\s*10/ }));
    expect((finishBtn as HTMLButtonElement).disabled).toBe(false);

    fireEvent.click(finishBtn);
    expect(screen.getByText('Walkthrough Complete')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Start Practice' }));
    expect(onStartPractice).toHaveBeenCalledTimes(1);
  });
});
