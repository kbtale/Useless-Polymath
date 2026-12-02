import clsx from 'clsx';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { DATE_FORMAT_CHANGED_EVENT, type DateFormat, storageService } from '@/services/storage';
import styles from './CoreDateInput.module.scss';

export interface CoreDateInputProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  day: string;
  month: string;
  year: string;
  setDay: (val: string) => void;
  setMonth: (val: string) => void;
  setYear: (val: string) => void;
  showDay?: boolean;
  showMonth?: boolean;
  showYear?: boolean;
  format?: DateFormat;
  id?: string;
}

export const CoreDateInput: React.FC<CoreDateInputProps> = ({
  day,
  month,
  year,
  setDay,
  setMonth,
  setYear,
  showDay = true,
  showMonth = true,
  showYear = true,
  format: propFormat,
  className,
  id,
  ...props
}) => {
  const dateInputRef = useRef<HTMLInputElement>(null);
  const [dateFormat, setDateFormat] = useState<DateFormat>(
    () => propFormat || storageService.getDateFormat(),
  );

  useEffect(() => {
    if (propFormat) {
      setDateFormat(propFormat);
      return;
    }
    const handler = (e: Event) => {
      const customEvent = e as CustomEvent<DateFormat>;
      if (customEvent.detail) {
        setDateFormat(customEvent.detail);
      }
    };
    window.addEventListener(DATE_FORMAT_CHANGED_EVENT, handler);
    return () => window.removeEventListener(DATE_FORMAT_CHANGED_EVENT, handler);
  }, [propFormat]);

  const handleIconClick = () => {
    try {
      dateInputRef.current?.showPicker?.();
    } catch {
      dateInputRef.current?.focus();
    }
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateVal = e.target.value;
    if (dateVal) {
      const [y, m, d] = dateVal.split('-');
      if (showYear) setYear(y);
      if (showMonth) setMonth(m);
      if (showDay) setDay(d);
    }
  };

  const order: Array<'day' | 'month' | 'year'> =
    dateFormat === 'MDY'
      ? ['month', 'day', 'year']
      : dateFormat === 'YMD'
        ? ['year', 'month', 'day']
        : ['day', 'month', 'year'];

  const visibleFields = order.filter((field) => {
    if (field === 'day') return showDay;
    if (field === 'month') return showMonth;
    return showYear;
  });

  const firstField = visibleFields[0];

  const renderField = (field: 'day' | 'month' | 'year') => {
    const fieldId = field === firstField ? id : undefined;
    if (field === 'day') {
      return (
        <input
          key="day"
          id={fieldId}
          inputMode="numeric"
          className={styles.cellInput}
          aria-label="Day"
          placeholder="DD"
          value={day}
          onChange={(e) => setDay(e.target.value.replace(/\D/g, ''))}
          maxLength={2}
        />
      );
    }
    if (field === 'month') {
      return (
        <input
          key="month"
          id={fieldId}
          inputMode="numeric"
          className={styles.cellInput}
          aria-label="Month"
          placeholder="MM"
          value={month}
          onChange={(e) => setMonth(e.target.value.replace(/\D/g, ''))}
          maxLength={2}
        />
      );
    }
    return (
      <input
        key="year"
        id={fieldId}
        inputMode="numeric"
        className={clsx(styles.cellInput, styles.year)}
        aria-label="Year"
        placeholder="YYYY"
        value={year}
        onChange={(e) => setYear(e.target.value.replace(/\D/g, ''))}
        maxLength={4}
      />
    );
  };

  return (
    <div className={clsx(styles.coreDateInput, className)} {...props}>
      <div className={styles.innerGrid}>
        <button
          type="button"
          className={styles.cellIcon}
          onClick={handleIconClick}
          title="Pick a date"
          aria-label="Pick date from calendar picker"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <title>Pick a date</title>
            <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zm-7 5h5v5h-5z" />
          </svg>
        </button>

        <input
          type="date"
          ref={dateInputRef}
          aria-label="Calendar date picker"
          className={styles.hiddenDateInput}
          onChange={handleDateChange}
          tabIndex={-1}
        />

        {visibleFields.map(renderField)}
      </div>
    </div>
  );
};
