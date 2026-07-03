import express from 'express';
import cors from 'cors';
import path from 'path';
import voteRouter from './routes/vote';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || true,
}));
app.use(express.json());

app.use('/api', voteRouter);

const clientDist = path.resolve(__dirname, '../../client/dist');
app.use(express.static(clientDist));

const videosDir = path.resolve(__dirname, '../../../public/videos');
app.use('/videos', express.static(videosDir, {
  maxAge: '7d',
  acceptRanges: true,
}));

app.get('*', (_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Videos served from: ${videosDir}`);
});
