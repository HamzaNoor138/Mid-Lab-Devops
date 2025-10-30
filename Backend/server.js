import express from 'express';
const app = express();
app.use(express.json());
import dotenv from 'dotenv';
dotenv.config();
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import connectDb from './lib/connectDb.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import Authrouter from './routes/auth.router.js';
import InfoRouter from './routes/info.router.js';
import Designrouter from './routes/design.router.js';
import Adminrouter from './routes/admin.router.js';
import Deployrouter from './routes/deploy.router.js';
import noCache from './middleware/noCache.js';

app.use(noCache)
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


// CORS configuration - must be before routes
// Allow multiple dev origins (e.g., 5173 and 5174) and optional env list
const allowedOrigins = (process.env.CLIENT_URLS
    ? process.env.CLIENT_URLS.split(',').map((s) => s.trim())
    : [
        process.env.CLIENT_URL || 'http://localhost:5173',
        'http://localhost:5174',
      ]);

app.use(cors({
    origin: (origin, callback) => {
        // allow non-browser requests or same-origin with no origin header
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true, // Allow cookies to be sent with requests
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
// API routes must come before static file serving
app.use('/api/auth', Authrouter);
app.use('/api/info', InfoRouter);
app.use('/api/design', Designrouter);
app.use('/api/admin', Adminrouter);
app.use('/api/deploy', Deployrouter);

// Serve static files from the 'public' directory (after API routes)
app.use(express.static('public'));

// Production: serve built frontend after API routes
if (process.env.NODE_ENV === "production") {
    const distPath = path.resolve(__dirname, 'Frontend', 'dist');
    app.use(express.static(distPath));
    app.get('/(.*)', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    })
}


const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on http://0.0.0.0:${PORT}`);
    connectDb();
});
