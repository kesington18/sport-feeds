import { WebSocket, WebSocketServer } from "ws";
import { wsArcjet } from "../arcjet.js";

const MAX_BUFFERED_AMOUNT = 1024 * 1024;

function sendjson(socket, payload) {
    if(socket.readyState !== WebSocket.OPEN) return;

    socket.send(JSON.stringify(payload));
}

function broadcast(wss, payload){
    for (const client of wss.clients) {
        if(client.readyState !== WebSocket.OPEN) continue;
        if(client.bufferedAmount > MAX_BUFFERED_AMOUNT) {
            client.terminate();
            continue;
        }

        client.send(JSON.stringify(payload));
    }
}

export function attachWebsocketServer(server) {
    const wss = new WebSocketServer({
        server,
        path: '/ws',
        maxPayload: 1024 * 1024,
    })   

    wss.on("connection", async (socket, req) => {
        socket.on("error", console.error);

        if(wsArcjet){
            try {
                const decision = await wsArcjet.protect(req);

                if (decision.isDenied()) {
                    const code = decision.reason.isRateLimit() ? 1013 : 1008;
                    const reason = decision.reason.isRateLimit() ? "Rate limit exceeded" : "Access denied";

                    socket.close(code, reason);
                    return;
                }
            } catch (e) {
                console.error("ws connection error", e);
                socket.close(1011, "Server security error");
                return;
            }
        }


        socket.isAlive = true;
        socket.on("pong", () => { socket.isAlive = true; });
 
        sendjson(socket, {type: "welcome"});
    });

    const interval = setInterval(() => {
        wss.clients.forEach((ws) => {
            if (ws.isAlive === false) return ws.terminate();

            ws.isAlive = false;
            ws.ping();
        })
    }, 30000);

    wss.on("close", () => clearInterval(interval));

    function broadcastMatchCreated(match) {
        broadcast(wss, { type: "match_created", data: match });
    }

    return { broadcastMatchCreated }
}