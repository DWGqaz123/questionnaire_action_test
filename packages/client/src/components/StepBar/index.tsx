import React, { memo } from 'react';
import styles from './index.module.less';

interface StepBarProps {
  current: number;
  total: number;
  votedGroups: number[];
}

const StepBar: React.FC<StepBarProps> = ({ current, total, votedGroups }) => {
  return (
    <div className={styles['step-bar']}>
      {Array.from({ length: total }, (_, i) => {
        const step = i + 1;
        const isDone = votedGroups.includes(step);
        const isActive = step === current;
        return (
          <React.Fragment key={step}>
            {i > 0 && (
              <div className={`${styles['step-line']} ${votedGroups.includes(step - 1) ? styles['done'] : ''}`} />
            )}
            <div className={styles['step-item']}>
              <div
                className={`${styles['step-dot']} ${isActive ? styles['active'] : ''} ${isDone ? styles['done'] : ''}`}
              >
                {isDone ? '✓' : step}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default memo(StepBar);
