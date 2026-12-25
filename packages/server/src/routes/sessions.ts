import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from "zod";
import { findSupportedChatModel } from '@freecode/shared';
import { db } from '@freecode/database/client';
import { Role, Mode, MessageStatus } from '@freecode/database/enums';


const createSessionSchema = z.object({
    title: z.string(),
    cwd: z.string().nullable(),
    initialMessage: z.object({
        content: z.string(),
        role: z.enum(Role),
        mode: z.enum(Mode),
        model: z.string().refine(
            (id) => !!findSupportedChatModel(id), "Unsupported model"
        )
    })
});

const createSessionValidator = zValidator(
    "json",
    createSessionSchema,
    (result, ctx) => {
        if (!result.success) {
            return ctx.json({ error: "Invalid request body" }, 400)
        }
    }
);

const app = new Hono()
    .get("/", async (ctx) => {
        const sessions = await db.session.findMany(
            {
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    title: true,
                    createdAt: true
                }
            }
        );
        return ctx.json(sessions);
    })
    .get("/:id", async (ctx) => {
        const id = ctx.req.param("id");
        const session = await db.session.findUnique({
            where: { id },
            include: {
                messages: { orderBy: { createdAt: "asc" } }
            }
        });
        if (!session) {
            return ctx.json({ error: "Session not found" }, 404);
        }
        return ctx.json(session);
    })
    .post("/", createSessionValidator, async (ctx) => {
        const { initialMessage, ...data } = ctx.req.valid("json");

        const session = await db.session.create({
            data: {
                ...data,
                userId: "mock-user",
                ...(initialMessage && {
                    messages: {
                        create: {
                            ...initialMessage,
                            status: MessageStatus.COMPLETE
                        }
                    }
                })
            },
            include: {
                messages: true
            }
        });

        return ctx.json(session, 201);
    });

export default app;