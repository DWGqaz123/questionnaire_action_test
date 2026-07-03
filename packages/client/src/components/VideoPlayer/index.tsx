import React, { memo } from 'react';
import styles from './index.module.less';

interface VideoPlayerProps {
  src: string;
  label: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ src, label }) => {
  return (
    <div className={styles['video-player']}>
      <div className={styles['video-label']}>{label}</div>
      <video
        src={src}
        controls
        preload="metadata"
        playsInline
        controlsList="nodownload"
      />
    </div>
  );
};

export default memo(VideoPlayer);
