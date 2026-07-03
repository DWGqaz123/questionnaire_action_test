import React, { memo, useCallback } from 'react';
import styles from './index.module.less';

interface VoteButtonProps {
  label: string;
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
}

const VoteButton: React.FC<VoteButtonProps> = ({ label, selected, disabled, onClick }) => {
  const handleClick = useCallback(() => {
    if (!disabled) onClick();
  }, [disabled, onClick]);

  return (
    <button
      className={`${styles['vote-button']} ${selected ? styles['selected'] : ''}`}
      disabled={disabled}
      onClick={handleClick}
    >
      {label}
    </button>
  );
};

export default memo(VoteButton);
