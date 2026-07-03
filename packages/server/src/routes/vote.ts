import { Router, Request, Response } from 'express';
import type { Router as RouterType } from 'express';
import crypto from 'crypto';
import db from '../db';

const router: RouterType = Router();

interface VoteBody {
  groupId: number;
  choice: 'A' | 'B';
  clientId: string;
}

router.post('/vote', (req: Request, res: Response) => {
  const { groupId, choice, clientId } = req.body as VoteBody;

  if (!groupId || !choice || !clientId) {
    res.status(400).json({ success: false, message: '参数缺失：需要 groupId, choice, clientId' });
    return;
  }

  if (typeof clientId !== 'string' || clientId.length > 36) {
    res.status(400).json({ success: false, message: 'clientId 格式无效' });
    return;
  }

  if (![1, 2, 3].includes(groupId)) {
    res.status(400).json({ success: false, message: 'groupId 必须为 1-3' });
    return;
  }

  if (!['A', 'B'].includes(choice)) {
    res.status(400).json({ success: false, message: 'choice 必须为 A 或 B' });
    return;
  }

  const ip = req.ip || req.socket.remoteAddress || '';
  const ipHash = crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);

  const stmt = db.prepare(
    'INSERT OR IGNORE INTO votes (group_id, choice, client_id, ip_hash) VALUES (?, ?, ?, ?)'
  );
  const result = stmt.run(groupId, choice, clientId, ipHash);

  if (result.changes === 0) {
    res.status(409).json({ success: false, message: '该组已投票，请勿重复提交' });
    return;
  }

  res.json({ success: true, message: '投票成功' });
});

router.get('/result', (_req: Request, res: Response) => {
  const results = db.prepare(`
    SELECT
      group_id,
      SUM(CASE WHEN choice = 'A' THEN 1 ELSE 0 END) as vote_a,
      SUM(CASE WHEN choice = 'B' THEN 1 ELSE 0 END) as vote_b,
      COUNT(*) as total
    FROM votes
    GROUP BY group_id
    ORDER BY group_id
  `).all();

  res.json({ success: true, data: results });
});

router.get('/export', (req: Request, res: Response) => {
  const token = req.query.token as string || req.headers['x-admin-token'] as string;
  const adminToken = process.env.ADMIN_TOKEN || 'jd123';

  if (token !== adminToken) {
    res.status(403).json({ success: false, message: '无权访问，需要 token 参数' });
    return;
  }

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

  let csv = '=== 投票汇总 ===\n';
  csv += '组别,视频A票数,视频B票数,总票数\n';
  for (const s of summary) {
    csv += `第${s.group_id}组,${s.vote_a},${s.vote_b},${s.total}\n`;
  }

  csv += '\n=== 投票明细 ===\n';
  csv += '组别,选择,客户端ID,IP哈希,投票时间\n';
  for (const r of rows) {
    csv += `第${r.group_id}组,${r.choice},${r.client_id},${r.ip_hash},${r.voted_at}\n`;
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename=vote_result.csv');
  res.send('﻿' + csv);
});

router.get('/status', (req: Request, res: Response) => {
  const clientId = req.query.clientId as string;

  if (!clientId) {
    res.status(400).json({ success: false, message: '需要 clientId 参数' });
    return;
  }

  const voted = db.prepare(
    'SELECT group_id, choice FROM votes WHERE client_id = ?'
  ).all(clientId) as Array<{ group_id: number; choice: string }>;

  res.json({ success: true, data: voted });
});

export default router;
