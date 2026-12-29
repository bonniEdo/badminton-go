require('dotenv').config();
const http = require('http');
const express = require('express');
const knex = require('./db');
const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;
const { version } = require('./package.json');
const gameRoutes = require('./routes/gameRoutes');
const userRoutes = require('./routes/userRoutes');
const matchRoutes = require('./routes/matchRoutes');
const errorHandler = require('./middlewares/error');
const AppError = require('./utils/appError');
const cors = require('cors');
const { initWebSocket } = require('./wsServer');

// 部署在反向代理後面，讓 req.protocol 取得正確的 https
app.set('trust proxy', 1);

app.use(cors({
    origin: ['http://localhost:3001', process.env.FRONTEND_URL],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true
}));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

app.use('/api/games', gameRoutes);
app.use('/api/user', userRoutes);
app.use('/api/match', matchRoutes);

app.get('/', (req, res) => {
    res.send('Badminton-go API is running');
});

app.get('/version', (req, res) => {
    res.json({
        success: true,
        service: 'badminton-go',
        version
    });
});

app.use((req, res, next) => {
    next(new AppError(`Route not found: ${req.originalUrl}`, 404));
});

app.use(errorHandler);

async function checkDatabase() {
    try {
        await knex.raw('SELECT 1');
        console.log('-------------db connected successfully-------------');
    } catch (err) {
        console.error('-------------db connection failed-------------', err);
    }
}

// 先開始服務再檢查資料庫：資料庫暫時不可用時，恢復後不必重新部署
initWebSocket(server);
server.listen(PORT, () => {
    console.log(`Server started at http://localhost:${PORT}`);
    void checkDatabase();
});

module.exports = app;
