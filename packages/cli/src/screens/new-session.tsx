import { useEffect, useMemo, useRef } from "react";
import { useNavigate, useLocation } from "react-router";
import { z } from "zod";
import { UserMessage } from "../components/messages";
import { SessionShell } from "../components/session-shell";
import { Mode } from "@freecode/database/enums";
import { useToast } from "../providers/toast";
import { apiClient } from "../lib/api-client";
import { getErrorMessage } from "../lib/http-errors";


const newSessionStateSchema = z.object({
    message: z.string(),
    mode: z.enum(Mode),
    model: z.string(),
});

export function NewSession() {
    const navigate = useNavigate();
    const location = useLocation();
    const toast = useToast();
    const hasStartedRef = useRef(false);

    // to extract message passed from home screen to this screen
    const state = useMemo(() => {
        const parsed = newSessionStateSchema.safeParse(location.state);
        return parsed.success ? parsed.data : null;
    }, [location.state]);

    // Guard if navigated to this screen without state, redirect to home
    useEffect(() => {
        if (!state) {
            navigate("/", { replace: true });
        }
    }, [state, navigate]);

    // create the session on mount
    useEffect(() => {
        if (!state || hasStartedRef.current) return;

        hasStartedRef.current = true;
        let ignore = false;
        const createSession = async () => {
            try {
                const res = await apiClient.sessions.$post({
                    json: {
                        title: state.message.slice(0, 100),
                        cwd: process.cwd(),
                        initialMessage: {
                            role: "USER",
                            content: state.message,
                            model: state.model,
                            mode: state.mode
                        }
                    }
                });

                if (ignore) return;

                if (!res.ok) {
                    throw new Error(await getErrorMessage(res));
                }

                const session = await res.json();
                navigate(
                    `/sessions/${session.id}`,
                    {
                        replace: true, state: {
                            session
                        }
                    });
            } catch (error) {
                if (ignore) return;
                toast.show({
                    variant: "error",
                    message: error instanceof Error ? error.message : "Failed to create session"
                });
                navigate("/", { replace: true });
            }
        }

        createSession();

        // unmounting
        return () => {
            ignore = true;
        }
    }, [state, toast, navigate]);

    if (!state) return null;

    return (
        <SessionShell onSubmit={() => { }} inputDisabled loading>
            <UserMessage message={state.message} mode={state.mode} />
        </SessionShell>
    );
}