import clsx from 'clsx';
import type React from 'react';
import styles from './CoreBaseInput.module.scss';

export interface CoreBaseInputProps extends Omit<React.ComponentProps<'input'>, 'onChange'> {
  value: string;
  onChangeValue: (val: string) => void;
  allowedChars?: RegExp;
  transformToUpper?: boolean;
  maxLength?: number;
  onEnter?: () => void;
}

const isAllowedValue = (val: string, allowedChars: RegExp): boolean => {
  if (val === '') return true;
  const source = allowedChars.source;
  const isAnchored = source.startsWith('^') && source.endsWith('$');
  if (isAnchored) {
    return allowedChars.test(val);
  }
  return Array.from(val).every((ch) => allowedChars.test(ch));
};

export const CoreBaseInput: React.FC<CoreBaseInputProps> = ({
  value,
  onChangeValue,
  allowedChars,
  transformToUpper,
  maxLength,
  onEnter,
  onKeyDown,
  className,
  ...props
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;

    if (transformToUpper) {
      val = val.toUpperCase();
    }

    if (allowedChars && !isAllowedValue(val, allowedChars)) {
      return;
    }

    if (maxLength && val.length > maxLength) {
      return;
    }

    onChangeValue(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (!e.defaultPrevented && e.key === 'Enter' && onEnter) {
      onEnter();
    }
  };

  return (
    <input
      type="text"
      className={clsx(styles.coreBaseInput, className)}
      value={value}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      maxLength={maxLength}
      {...props}
    />
  );
};
