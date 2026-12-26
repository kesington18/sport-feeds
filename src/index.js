import express from 'express';
import http from "http";
import { isIP } from "node:net";
import { matchRouter } from './routes/matches.js';
<<<<<<< HEAD
import { attachWebSocketServer } from './ws/server.js';
import { commentaryRouter } from './routes/commentary.js';
=======
import { attachWebsocketServer } from './ws/server.js';
import { securityMiddleware } from './arcjet.js';
>>>>>>> origin/main

const configuredPort = process.env.PORT;
const PORT = configuredPort === undefined || configuredPort.trim() === "" ? 8000 : Number(configuredPort);
const HOST = process.env.HOST || "0.0.0.0";

const app = express();

const server = http.createServer(app);

app.use(express.json());

app.use(securityMiddleware())

app.use('/matches', matchRouter);
app.use("/matches/:id/commentary", commentaryRouter);

app.use('/', (req, res) => {
    res.send('Hello from Express server!');
});


const { broadcastMatchCreated, broadcastCommentary } = attachWebSocketServer(server);
app.locals.broadcastMatchCreated = broadcastMatchCreated;
app.locals.broadcastCommentary = broadcastCommentary;

server.listen(PORT, HOST, () => {
    const boundPort = server.address().port;
    const urlHost = HOST.includes(":") ? `[${HOST}]` : HOST;
    const baseUrl = HOST === '0.0.0.0' ? `http://localhost:${boundPort}` : `http://${urlHost}:${boundPort}`;
    console.log(`Server is running on ${baseUrl}`);
    console.log(`WebSocket server is running on ${baseUrl.replace("http", "ws")}/ws`);
});


