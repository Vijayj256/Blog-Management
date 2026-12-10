import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import postRoutes from './routes/postRoutes.js';
import { UPLOAD_DIR } from './middleware/upload.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { testConnection } from './config/db.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));
app.use('/api/posts', postRoutes);
app.use(notFound);
app.use(errorHandler);

testConnection()
  .then(() => {
    console.log('Connected to MySQL');
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Could not connect to MySQL. Check your .env values.\n', err.message);
    process.exit(1);
  });
