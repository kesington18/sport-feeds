import "dotenv/config";
import AgentAPI from "apminsight";

const configuredPort = process.env.PORT;
process.env.APMINSIGHT_APP_PORT = String(
    configuredPort === undefined || configuredPort.trim() === "" ? 8000 : Number(configuredPort),
);

AgentAPI.config();
