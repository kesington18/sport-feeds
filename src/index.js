import express from 'express';
import http from "http";
import { isIP } from "node:net";
import { matchRouter } from './routes/matches.js';
import { attachWebsocketServer } from './ws/server.js';
import { securityMiddleware } from './arcjet.js';

const configuredPort = process.env.PORT;
const PORT = configuredPort === undefined || configuredPort.trim() === "" ? 8000 : Number(configuredPort);
const HOST = process.env.HOST || "0.0.0.0";

const app = express();

const server = http.createServer(app);

app.use(express.json());

app.use(securityMiddleware())

app.use('/matches', matchRouter);

app.use('/', (req, res) => {
    res.send('Hello from Express server!');
});


const { broadcastMatchCreated } = attachWebsocketServer(server);
app.locals.broadcastMatchCreated = broadcastMatchCreated;

server.listen(PORT, HOST, () => {
    const boundPort = server.address().port;
    const urlHost = HOST.includes(":") ? `[${HOST}]` : HOST;
    const baseUrl = HOST === '0.0.0.0' ? `http://localhost:${boundPort}` : `http://${urlHost}:${boundPort}`;
    console.log(`Server is running on ${baseUrl}`);
    console.log(`WebSocket server is running on ${baseUrl.replace("http", "ws")}/ws`);
});


