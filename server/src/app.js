import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env, isProduction } from './config/env.js';
import routes from './routes/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();

app.set('trust proxy', 1); // correct client IPs behind Render/Railway proxies (rate limiting)
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin / server-to-server requests (no Origin header) and listed clients.
      if (!origin || env.clientUrls.includes(origin)) return callback(null, true);
      const err = new Error(`Origin ${origin} is not allowed by CORS`);
      err.status = 403;
      callback(err);
    },
  }),
);
app.use(express.json({ limit: '10kb' }));
app.use(morgan(isProduction ? 'combined' : 'dev'));

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;
