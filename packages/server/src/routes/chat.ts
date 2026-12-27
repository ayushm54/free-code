import { Hono } from 'hono';
import { streamSSE } from 'hono/streaming';
import { zValidator } from '@hono/zod-validator';
import { z } from "zod";
import { streamText as aiStreamText, stepCountIs } from 'ai';
import { db } from '@freecode/database/client';
import { Mode, MessageStatus } from '@freecode/database/enums';
import type { Prisma } from "@freecode/database";
import {
    type ChatStreamEvent,
    type MessagePart,
    toolCallArgsSchema,
    messagePartsSchema,
} from '@freecode/shared';
import { isSupportedChatModel, resolveChatModel } from '../lib/models';
import { createTools } from "../tools";
import { buildSystemPrompt } from "../system-prompt";

const submitSchema = z.object({
    content: z.string(),
    mode: z.enum(Mode),
    model: z.string().refine(isSupportedChatModel, "Unsupported model")
});

const submitValidator = zValidator("json", submitSchema, (result, ctx) => {
    if (!result.success) {
        return ctx.json({ error: "Invalid request body" }, 400);
    }
});

const activeResumeSessionIds = new Set<string>();

// strip error messages and empty assistant messages from conversation history
function buildConversationHistory(
    messages: { role: "USER" | "ASSISTANT" | "ERROR", content: string, status: MessageStatus }[]
) {
    return messages.flatMap((m) => {
        if (m.role === "ERROR") return [];
        if (m.role === "ASSISTANT" && m.content.length === 0) return [];
        return [
            {
                role: m.role === "USER" ? ("user" as const) : ("assistant" as const),
                content: m.content
            }
        ];
    });
}

function getResumableUseMessage(
    messages: {
        role: "USER" | "ASSISTANT" | "ERROR";
        model: string;
        mode: Mode
    }[]
) {
    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || lastMessage.role !== "USER") return null;
    return lastMessage;
}

type StreamParams = {
    sessionId: string;
    model: string;
    history: { role: "user" | "assistant"; content: string }[];
    mode: Mode;
    abortController: AbortController;
    cwd: string | null;
}

async function streamAIResponse(
    stream: Parameters<Parameters<typeof streamSSE>[1]>[0],
    params: StreamParams
) {
    const { sessionId, model, history, mode, abortController, cwd } = params;
    const startTime = Date.now();
    const tools = cwd ? createTools(cwd, mode) : undefined;
    const parts: MessagePart[] = [];
    const resolvedModel = resolveChatModel(model);

    const persistInterruptedMessage = async () => {
        const fullText = parts
            .filter((p) => p.type === "text")
            .map((p) => p.text)
            .join("");

        if (fullText.length === 0 && parts.length === 0) return;

        const elapsedMs = Date.now() - startTime;
        const validatedParts: Prisma.InputJsonValue | undefined =
            parts.length > 0 ? messagePartsSchema.parse(parts) : undefined;

        await db.message.create({
            data: {
                sessionId,
                role: "ASSISTANT",
                content: fullText,
                status: MessageStatus.INTERRUPTED,
                model,
                mode,
                duration: Math.round(elapsedMs / 1000),
                parts: validatedParts
            }
        });
    }

    try {
        const result = aiStreamText({
            model: resolvedModel.model,
            system: buildSystemPrompt({ cwd, mode }),
            messages: history,
            tools,
            stopWhen: tools ? stepCountIs(50) : undefined,
            abortSignal: abortController.signal,
            providerOptions: resolvedModel.providerOptions
        });

        for await (const part of result.stream) {
            if (stream.aborted) break;
            if (part.type === "reasoning-delta") {
                const last = parts[parts.length - 1];
                if (last && last.type === "reasoning") {
                    last.text += part.text;
                } else {
                    parts.push({ type: "reasoning", text: part.text });
                }
                const event: ChatStreamEvent = {
                    type: "reasoning-delta",
                    text: part.text
                };
                await stream.writeSSE(
                    {
                        event: "reasoning-delta",
                        data: JSON.stringify(event)
                    }
                );
            }

            if (part.type === "text-delta") {
                const last = parts[parts.length - 1];
                if (last && last.type === "text") {
                    last.text += part.text;
                } else {
                    parts.push({ type: "text", text: part.text });
                }
                const event: ChatStreamEvent = {
                    type: "text-delta",
                    text: part.text
                };
                await stream.writeSSE(
                    {
                        event: "text-delta",
                        data: JSON.stringify(event)

                    }
                );
            }

            if (part.type === "tool-call") {
                const args = toolCallArgsSchema.parse(part.input);
                parts.push({
                    type: "tool-call",
                    id: part.toolCallId,
                    name: part.toolName,
                    args
                });
                const event: ChatStreamEvent = {
                    type: "tool-call",
                    toolCallId: part.toolCallId,
                    toolName: part.toolName,
                    args
                };
                await stream.writeSSE(
                    {
                        event: "tool-call",
                        data: JSON.stringify(event)
                    }
                );
            }

            if (part.type === "tool-result") {
                const resultStr =
                    typeof part.output == "string" ? part.output : JSON.stringify(part.output);

                // find the tool call part for which this the tool result
                const toolCallPart = parts.find(
                    (p): p is Extract<MessagePart, { type: "tool-call" }> =>
                        p.type === "tool-call" && p.id === part.toolCallId
                );

                if (toolCallPart) {
                    toolCallPart.result = resultStr;
                }

                const event: ChatStreamEvent = {
                    type: "tool-result",
                    toolCallId: part.toolCallId,
                    result: resultStr
                };
                await stream.writeSSE(
                    {
                        event: "tool-result",
                        data: JSON.stringify(event)
                    }
                );
            }

            if (part.type === "error") {
                throw part.error;
            }
        }
        if (stream.aborted || abortController.signal.aborted) {
            await persistInterruptedMessage();
            return;
        }

        const elapsedMs = Date.now() - startTime;
        const fullText = parts
            .filter((p) => p.type === "text")
            .map((p) => p.text)
            .join("");
        const validatedParts: Prisma.InputJsonValue | undefined =
            parts.length > 0 ? messagePartsSchema.parse(parts) : undefined;

        const assistantMessage = await db.message.create({
            data: {
                sessionId,
                role: "ASSISTANT",
                content: fullText,
                status: MessageStatus.COMPLETE,
                model,
                mode,
                duration: Math.round(elapsedMs / 1000),
                parts: validatedParts
            }
        });

        const doneEvent: ChatStreamEvent = {
            type: "done",
            messageId: assistantMessage.id,
            durationMs: elapsedMs
        };
        await stream.writeSSE(
            {
                event: "done",
                data: JSON.stringify(doneEvent)
            }
        );
    } catch (err) {
        if (abortController.signal.aborted) {
            await persistInterruptedMessage();
            return;
        };

        const erorrMessage = err instanceof Error ? err.message : String(err);
        await db.message.create({
            data: {
                sessionId,
                role: "ERROR",
                content: erorrMessage,
                status: MessageStatus.COMPLETE,
                model,
                mode
            }
        });

        const errorEvent: ChatStreamEvent = {
            type: "error",
            message: erorrMessage
        };
        await stream.writeSSE(
            {
                event: "error",
                data: JSON.stringify(errorEvent)
            }
        );
    }
}

const app = new Hono()
    .post("/:sessionId/resume", async (ctx) => {
        const sessionId = ctx.req.param("sessionId");

        const session = await db.session.findUnique({
            where: {
                id: sessionId
            },
            include: {
                messages: { orderBy: { createdAt: "asc" } }
            }
        });

        if (!session) {
            return ctx.json({ error: "Session not found" }, 404);
        }

        const resumableMessage = getResumableUseMessage(session.messages);
        if (!resumableMessage || resumableMessage.role !== "USER") {
            return ctx.json({ error: "Session has no pending user message to resume" }, 409);
        }

        if (!isSupportedChatModel(resumableMessage.model)) {
            return ctx.json({
                error: `Session uses unsupported model: ${resumableMessage.model}`
            }, 409);
        }

        if (activeResumeSessionIds.has(sessionId)) {
            return ctx.json({ error: "Session already has an active resumed" }, 409);
        }

        activeResumeSessionIds.add(sessionId);

        const history = buildConversationHistory(session.messages);

        const abortController = new AbortController();

        try {
            return streamSSE(
                ctx,
                async (stream) => {
                    stream.onAbort(() => {
                        abortController.abort();
                    });

                    try {
                        await streamAIResponse(stream, {
                            sessionId,
                            model: resumableMessage.model,
                            history,
                            abortController,
                            mode: resumableMessage.mode,
                            cwd: session.cwd
                        });
                    } finally {
                        activeResumeSessionIds.delete(sessionId);
                    }
                },
                async (err, stream) => {
                    // In case any error happened this function will be invoked
                    activeResumeSessionIds.delete(sessionId);
                    const errorMessage = err instanceof Error ? err.message : String(err);
                    const errorEvent: ChatStreamEvent = {
                        type: "error",
                        message: errorMessage
                    };
                    await stream.writeSSE(
                        {
                            event: "error",
                            data: JSON.stringify(errorEvent)
                        }
                    );
                }
            );
        } catch (err) {
            activeResumeSessionIds.delete(sessionId);
            throw err;
        }

    })
    .post("/:sessionId", submitValidator, async (ctx) => {
        const sessionId = ctx.req.param("sessionId");

        const session = await db.session.findUnique({
            where: {
                id: sessionId
            },
            include: {
                messages: { orderBy: { createdAt: "asc" } }
            }
        });

        if (!session) {
            return ctx.json({ error: "Session not found" }, 404);
        }

        const data = ctx.req.valid("json");

        await db.message.create({
            data: {
                sessionId,
                role: "USER",
                content: data.content,
                status: MessageStatus.COMPLETE,
                model: data.model,
                mode: data.mode
            }
        });

        const history = buildConversationHistory([
            ...session.messages,
            { role: "USER" as const, content: data.content, status: MessageStatus.COMPLETE }
        ]);

        const abortController = new AbortController();

        return streamSSE(
            ctx,
            async (stream) => {
                stream.onAbort(() => {
                    abortController.abort();
                });

                await streamAIResponse(stream, {
                    sessionId,
                    model: data.model,
                    history,
                    abortController,
                    mode: data.mode,
                    cwd: session.cwd
                });
            },
            async (err, stream) => {
                // In case any error happened this function will be invoked
                const errorMessage = err instanceof Error ? err.message : String(err);
                const errorEvent: ChatStreamEvent = {
                    type: "error",
                    message: errorMessage
                };
                await stream.writeSSE(
                    {
                        event: "error",
                        data: JSON.stringify(errorEvent)
                    }
                );
            }
        );
    });

export default app;