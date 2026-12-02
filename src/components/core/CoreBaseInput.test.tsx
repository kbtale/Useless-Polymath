import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CoreBaseInput } from './CoreBaseInput';

describe('CoreBaseInput', () => {
  it('blocks invalid characters even when allowedChars is an unanchored character class', () => {
    const onChangeValue = vi.fn();
    render(
      <CoreBaseInput
        aria-label="Digits"
        value="1"
        onChangeValue={onChangeValue}
        allowedChars={/[0-9]/}
      />,
    );
    const input = screen.getByLabelText('Digits');
    fireEvent.change(input, { target: { value: '1abc' } });
    expect(onChangeValue).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: '12' } });
    expect(onChangeValue).toHaveBeenCalledWith('12');
  });

  it('calls both onEnter and custom onKeyDown without clobbering onEnter', () => {
    const onEnter = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <CoreBaseInput
        aria-label="Test"
        value="abc"
        onChangeValue={vi.fn()}
        onEnter={onEnter}
        onKeyDown={onKeyDown}
      />,
    );
    fireEvent.keyDown(screen.getByLabelText('Test'), { key: 'Enter' });
    expect(onEnter).toHaveBeenCalledTimes(1);
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });
});
