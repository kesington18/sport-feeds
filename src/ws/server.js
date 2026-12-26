import { WebSocket, WebSocketServer } from "ws";
<<<<<<< HEAD
import {wsArcjet} from "../arcjet.js"

const matchSubscribers = new Map();

function subscribe(matchID, socket) {
    if(!matchSubscribers.has(matchID)){
        matchSubscribers.set(matchID, new Set());
    }

    matchSubscribers.get(matchID).add(socket);
}

function unsubscribe(matchID, socket) {
    const subscribers = matchSubscribers.get(matchID);

    if (!subscribers) return;

    subscribers.delete(socket)

    if (subscribers.size === 0) {
        matchSubscribers.delete(matchID);
    }
}

function cleanupSubscriptions(socket) {
    for (const matchID of socket.subscriptions){
        unsubscribe(matchID, socket);
    }
}

function broadcastToMatch(matchId, payload) {
    const subscribers = matchSubscribers.get(matchId);

    if (!subscribers || subscribers.size === 0) return;

    const message = JSON.stringify(payload);

    for (const client of subscribers) {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    }
}
=======
import { wsArcjet } from "../arcjet.js";

const MAX_BUFFERED_AMOUNT = 1024 * 1024;
>>>>>>> origin/main

function sendjson(socket, payload) {
    if(socket.readyState !== WebSocket.OPEN) return;

    socket.send(JSON.stringify(payload));
}

function broadcastToAll(wss, payload){
    for (const client of wss.clients) {
        if(client.readyState !== WebSocket.OPEN) continue;
        if(client.bufferedAmount > MAX_BUFFERED_AMOUNT) {
            client.terminate();
            continue;
        }

        client.send(JSON.stringify(payload));
    }
}


<<<<<<< HEAD
function handleMessage(socket, data) {
    let message;

    try {
        message = JSON.parse(data.toString());
    } catch {
        sendjson(socket, { 
            type : "error",
            message : "Invalid JSON"
        });
    }

    if (message?.type === "subscribe" && Number.isInteger(message.matchId)) {
        subscribe(message.matchId, socket);
        socket.subscriptions.add(message.matchId);
        sendjson(socket, {
            type: "subscribed",
            matchId: message.matchId
        });
        return;
    }

    if (message?.type === "unsubscribe" && Number.isInteger(message.matchId)) {
        unsubscribe(message.matchId, socket);
        socket.subscriptions.add(message.matchId);
        sendjson(socket, {
            type: "unsubscribed",
            matchId: message.matchId
        });
    }
}


export function attachWebSocketServer(server) {
    const wss = new WebSocketServer({ noServer: true, path: '/ws', maxPayload: 1024 * 1024 });

    server.on('upgrade', async (req, socket, head) => {
        const { pathname } = new URL(req.url, `http://${req.headers.host}`);

        if (pathname !== '/ws') {
            return;
        }

        if (wsArcjet) {
=======
    wss.on("connection", async (socket, req) => {
        socket.on("error", console.error);

        if(wsArcjet){
>>>>>>> origin/main
            try {
                const decision = await wsArcjet.protect(req);

                if (decision.isDenied()) {
<<<<<<< HEAD
                    if (decision.reason.isRateLimit()) {
                        socket.write('HTTP/1.1 429 Too Many Requests\r\n\r\n');
                    } else {
                        socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
                    }
                    socket.destroy();
                    return;
                }
            } catch (e) {
                console.error('WS upgrade protection error', e);
                socket.write('HTTP/1.1 500 Internal Server Error\r\n\r\n');
                socket.destroy();
=======
                    const code = decision.reason.isRateLimit() ? 1013 : 1008;
                    const reason = decision.reason.isRateLimit() ? "Rate limit exceeded" : "Access denied";

                    socket.close(code, reason);
                    return;
                }
            } catch (e) {
                console.error("ws connection error", e);
                socket.close(1011, "Server security error");
>>>>>>> origin/main
                return;
            }
        }

<<<<<<< HEAD
        wss.handleUpgrade(req, socket, head, (ws) => {
            wss.emit('connection', ws, req);
        });
    });

    wss.on('connection', async (socket, req) => {
        socket.isAlive = true;
        socket.on('pong', () => { socket.isAlive = true; });

        socket.subscriptions = new Set();

        sendjson(socket, { type: 'welcome' });

        socket.on('message', (data) => {
            handleMessage(socket, data);
        });

        socket.on('error', () => {
            socket.terminate();
        });

        socket.on('close', () => {
            cleanupSubscriptions(socket);
        })

        socket.on('error', console.error);
=======

        socket.isAlive = true;
        socket.on("pong", () => { socket.isAlive = true; });
 
        sendjson(socket, {type: "welcome"});
>>>>>>> origin/main
    });

    const interval = setInterval(() => {
        wss.clients.forEach((ws) => {
            if (ws.isAlive === false) return ws.terminate();

            ws.isAlive = false;
            ws.ping();
        })}, 30000);

    wss.on('close', () => clearInterval(interval));

    function broadcastMatchCreated(match) {
        broadcastToAll(wss, { type: 'match_created', data: match });
    }

    function broadcastCommentary(matchId, comment) {
        broadcastToMatch(matchId, { type: 'commentary', data: comment });
    }

    return { broadcastMatchCreated, broadcastCommentary };
}