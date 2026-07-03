import styles from './index.module.less';

const ThankYou: React.FC = () => {
  return (
    <div className={styles['thankyou-page']}>
      <div className={styles['thankyou-icon']}>🎉</div>
      <h1 className={styles['thankyou-title']}>感谢您的参与！</h1>
      <p className={styles['thankyou-desc']}>
        您的投票已成功提交。
        <br />
        感谢您抽出时间完成本次视频质量调研。
      </p>
    </div>
  );
};

export default ThankYou;
