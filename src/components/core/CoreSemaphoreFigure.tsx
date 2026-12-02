import clsx from 'clsx';
import type React from 'react';
import styles from './CoreSemaphoreFigure.module.scss';

interface CoreSemaphoreFigureProps {
  leftAngle: number;
  rightAngle: number;
  size?: number;
  className?: string;
  label?: string;
}

export const CoreSemaphoreFigure: React.FC<CoreSemaphoreFigureProps> = ({
  leftAngle,
  rightAngle,
  size = 200,
  className,
  label = 'Semaphore signal figure',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={clsx('semaphore-figure', className)}
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      <circle cx="100" cy="40" r="15" fill="currentColor" opacity={0.85} />
      <line x1="100" y1="55" x2="100" y2="120" stroke="currentColor" strokeWidth="4" />
      <line x1="100" y1="120" x2="80" y2="180" stroke="currentColor" strokeWidth="4" />
      <line x1="100" y1="120" x2="120" y2="180" stroke="currentColor" strokeWidth="4" />

      <g
        data-arm="left"
        className={styles.armGroup}
        style={{ transform: `rotate(${leftAngle}deg)` }}
      >
        <line x1="100" y1="70" x2="100" y2="10" stroke="currentColor" strokeWidth="4" />
        <circle cx="100" cy="10" r="5" fill="currentColor" />
      </g>

      <g
        data-arm="right"
        className={styles.armGroup}
        style={{ transform: `rotate(${rightAngle}deg)` }}
      >
        <line x1="100" y1="70" x2="100" y2="10" stroke="currentColor" strokeWidth="4" />
        <circle cx="100" cy="10" r="5" fill="currentColor" />
      </g>
    </svg>
  );
};
