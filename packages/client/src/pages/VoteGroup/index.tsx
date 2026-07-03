import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useCallback } from 'react';
import useVoteStore from '../../store/voteStore';
import { getVideoUrl } from '../../utils/videoOrder';
import StepBar from '../../components/StepBar';
import VideoPlayer from '../../components/VideoPlayer';
import VoteButton from '../../components/VoteButton';
import styles from './index.module.less';

const VoteGroup: React.FC = () => {
  const { groupId: groupIdStr } = useParams<{ groupId: string }>();
  const groupId = Number(groupIdStr);
  const navigate = useNavigate();

  const {
    votes,
    votedGroups,
    isSubmitting,
    allDone,
    init,
    selectChoice,
    submitCurrentVote,
  } = useVoteStore();

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    if (allDone) {
      navigate('/thankyou', { replace: true });
    }
  }, [allDone, navigate]);

  const currentChoice = votes[groupId];
  const isAlreadyVoted = votedGroups.includes(groupId);

  const handleSelect = useCallback(
    (choice: 'A' | 'B') => {
      if (isAlreadyVoted) return;
      selectChoice(groupId, choice);
    },
    [isAlreadyVoted, groupId, selectChoice]
  );

  const handleSubmit = useCallback(async () => {
    const success = await submitCurrentVote(groupId);
    if (success) {
      const nextUnvoted = [1, 2, 3].find((g) => g > groupId && !votedGroups.includes(g));
      if (nextUnvoted) {
        navigate(`/vote/${nextUnvoted}`, { replace: true });
      } else {
        navigate('/thankyou', { replace: true });
      }
    }
  }, [groupId, submitCurrentVote, votedGroups, navigate]);

  return (
    <div className={styles['vote-page']}>
      <StepBar current={groupId} total={3} votedGroups={votedGroups} />

      <div className={styles['vote-header']}>
        <h2 className={styles['vote-title']}>第 {groupId} 组对比</h2>
        <p className={styles['vote-hint']}>请观看两个视频后，选出您认为更好的一个</p>
      </div>

      {isAlreadyVoted ? (
        <div className={styles['already-voted']}>本组已投票，正在跳转...</div>
      ) : (
        <>
          <div className={styles['video-container']}>
            <VideoPlayer
              src={getVideoUrl(groupId, 'A')}
              label="视频 A"
            />
            <VideoPlayer
              src={getVideoUrl(groupId, 'B')}
              label="视频 B"
            />
          </div>

          <div className={styles['vote-actions']}>
            <VoteButton
              label="选择视频 A"
              selected={currentChoice === 'A'}
              disabled={isSubmitting}
              onClick={() => handleSelect('A')}
            />
            <VoteButton
              label="选择视频 B"
              selected={currentChoice === 'B'}
              disabled={isSubmitting}
              onClick={() => handleSelect('B')}
            />
          </div>

          <button
            className={styles['submit-btn']}
            disabled={!currentChoice || isSubmitting}
            onClick={handleSubmit}
          >
            {isSubmitting ? '提交中...' : groupId < 3 ? '提交并进入下一组' : '提交投票'}
          </button>
        </>
      )}
    </div>
  );
};

export default VoteGroup;
