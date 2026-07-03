import db from './db';

const rows = db.prepare(`
  SELECT group_id, choice, client_id, ip_hash, voted_at
  FROM votes
  ORDER BY group_id, voted_at
`).all() as Array<{ group_id: number; choice: string; client_id: string; ip_hash: string; voted_at: string }>;

const summary = db.prepare(`
  SELECT
    group_id,
    SUM(CASE WHEN choice = 'A' THEN 1 ELSE 0 END) as vote_a,
    SUM(CASE WHEN choice = 'B' THEN 1 ELSE 0 END) as vote_b,
    COUNT(*) as total
  FROM votes
  GROUP BY group_id
  ORDER BY group_id
`).all() as Array<{ group_id: number; vote_a: number; vote_b: number; total: number }>;

console.log('=== 投票汇总 ===');
console.log('组别,视频A票数,视频B票数,总票数');
for (const s of summary) {
  console.log(`第${s.group_id}组,${s.vote_a},${s.vote_b},${s.total}`);
}

console.log('\n=== 投票明细 ===');
console.log('组别,选择,客户端ID,IP哈希,投票时间');
for (const r of rows) {
  console.log(`第${r.group_id}组,${r.choice},${r.client_id},${r.ip_hash},${r.voted_at}`);
}
