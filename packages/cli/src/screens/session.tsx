import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation, useParams } from "react-router";
import { useKeyboard } from "@opentui/react";
import { z } from "zod";
import type { InferResponseType } from "hono/client";
import prettyMs from "pretty-ms";
import { messagePartsSchema, type SupportedChatModelId } from "@freecode/shared";
import { SessionShell } from "../components/session-shell";
import { UserMessage, ErrorMessage, BotMessage } from "../components/messages";
import { useToast } from "../providers/toast";
import { useChat, type Message, type ClientMessagePart } from "../hooks/use-chat";
import { apiClient } from "../lib/api-client";
import { getErrorMessage } from "../lib/http-errors";
import { MessageStatus } from "@freecode/database/enums";
import { useKeyboardLayer } from "../providers/keyboard-layer";
import { usePromptConfig } from "../providers/prompt-config";


type SessionData = InferResponseType<(typeof apiClient.sessions)[":id"]["$get"], 200>;

const sessionLocationSchema = z.object({
    session: z.custom<SessionData>((val) => val != null && typeof val === "object" && "id" in val)
});

function mapDbMessages(dbMessages: SessionData["messages"]): Message[] {
    return dbMessages.map((msg): Message => {
        if (msg.role === "ERROR") {
            return { id: msg.id, role: "error", content: msg.content };
        }

        if (msg.role === "USER") {
            return {
                id: msg.id,
                role: "user",
                content: msg.content,
                mode: msg.mode,
                model: msg.model as SupportedChatModelId
            }
        }
        const parsedParts = msg.parts == null ? null : messagePartsSchema.safeParse(msg.parts);
        const parts: ClientMessagePart[] = parsedParts?.success
            ? parsedParts.data.map((p) =>
                p.type === "tool-call" ? { ...p, status: "done" as const } : p,
            )
            : [];

        return {
            id: msg.id,
            role: "assistant",
            content: msg.content,
            mode: msg.mode,
            model: msg.model as SupportedChatModelId,
            parts,
            ...(msg.duration != null ? { duration: prettyMs(msg.duration * 1000) } : {}),
            interrupted: msg.status === MessageStatus.INTERRUPTED
        }

    });
}

function ChatMessage(
    { msg }: { msg: Message }
) {
    if (msg.role === "user") {
        return <UserMessage message={msg.content} mode={msg.mode} />;
    }

    if (msg.role === "error") {
        return <ErrorMessage message={msg.content} />;
    }

    return <BotMessage
        parts={msg.parts}
        model={msg.model}
        mode={msg.mode}
        duration={msg.duration}
        streaming={false}
        interrupted={msg.interrupted}
    />;
}

function SessionChat({ session }: { session: SessionData }) {
    const [initalMessages] = useState(() => mapDbMessages(session.messages));
    const { messages, streamingState, submit, abort, interrupt } = useChat(session.id, initalMessages)
    const { isTopLayer } = useKeyboardLayer();

    // stop any pending reply when user leaves this session
    useEffect(() => {
        return () => abort();
    }, [abort]);

    // Enable the user to cancel a reply even before first streamed chunk arrives
    useKeyboard((key) => {
        if (key.name === "escape"
            && isTopLayer("base")
            && streamingState.status === "streaming") {
            key.preventDefault();
            interrupt();
        }
    });

    const { mode, model } = usePromptConfig();

    return (
        <SessionShell
            onSubmit={(text) =>
                submit({ userText: text, mode: mode, model: model })
            }
            loading={streamingState.status === "streaming"}
            interruptible={streamingState.status === "streaming"}>
            {messages.map((msg) => (
                <ChatMessage key={msg.id} msg={msg} />
            ))}
            {streamingState.status === "streaming"
                && streamingState.parts.length > 0
                && (
                    <BotMessage
                        parts={streamingState.parts}
                        model={streamingState.model}
                        mode={streamingState.mode}
                        streaming
                    />
                )}
        </SessionShell>
    )
}

export function Session() {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const toast = useToast();

    //when user is coming from new session screen
    const prefetched = useMemo(() => {
        const parsed = sessionLocationSchema.safeParse(location.state);
        return parsed.success ? parsed.data.session : null;
    }, [location.state]);

    const [session, setSession] = useState<SessionData | null>(prefetched);

    // in case user is selecting an old session
    useEffect(() => {
        if (prefetched) return;

        setSession(null);

        if (!id) return;

        let ignore = false;

        const fetchSession = async () => {
            try {
                const res = await apiClient.sessions[":id"].$get({
                    param: { id }
                });
                if (ignore) return;
                if (!res.ok) throw new Error(await getErrorMessage(res));
                const resolvedSession = await res.json();
                setSession(resolvedSession);
            } catch (err) {
                if (ignore) return;
                toast.show({
                    variant: "error",
                    message: err instanceof Error ? err.message : "Failed to load session"
                });
                navigate("/", { replace: true });
            }
        };

        fetchSession();

        return () => {
            ignore = true;
        };
    }, [prefetched, id, toast, navigate]);

    if (!session) return (
        <SessionShell onSubmit={() => { }} inputDisabled loading />
    );

    return <SessionChat key={session.id} session={session} />;
}
