import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import sessions from './routes/sessions';
import chat from './routes/chat';

const app = new Hono()

app.onError((error, ctx) => {
    if (error instanceof HTTPException) {
        return ctx.json(
            { error: error.message || "Request failed" }, error.status)
    }
    console.log("Unhandled server error", error);
    return ctx.json({ error: "Internal server error" }, 500);
});

const routes = app
    .route("/sessions", sessions)
    .route("/chat", chat);
export type AppType = typeof routes;

// idleTimeout must be high otherwise LLM tool calls might not complete
export default { port: 3000, fetch: app.fetch, idleTimeout: 255 }