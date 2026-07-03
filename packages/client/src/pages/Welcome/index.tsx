import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import useVoteStore from '../../store/voteStore';
import styles from './index.module.less';

const Welcome: React.FC = () => {
  const navigate = useNavigate();
  const { init, allDone, currentGroup } = useVoteStore();

  useEffect(() => {
    init();
  }, [init]);

  const handleStart = () => {
    if (allDone) {
      navigate('/thankyou');
    } else {
      navigate(`/vote/${currentGroup}`);
    }
  };

  return (
    <div className={styles['welcome-page']}>
      <h1 className={styles['welcome-title']}>视频对比投票</h1>
      <p className={styles['welcome-desc']}>
        欢迎参与本次视频质量调研！
        <br />
        您将观看 3 组视频（每组 2 个），
        <br />
        观看后请选出您认为更好的一个。
        <br />
        每组视频约 1 分钟，总共约 6 分钟。
      </p>
      <button
        className={`${styles['welcome-btn']} ${allDone ? styles['disabled'] : ''}`}
        onClick={handleStart}
      >
        {allDone ? '您已完成投票' : '开始投票'}
      </button>
    </div>
  );
};

export default Welcome;
