import { TextAttributes } from "@opentui/core";
import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { useNavigate } from "react-router";
import { useDialog } from "../../providers/dialog";
import { useToast } from "../../providers/toast";
import { apiClient } from "../../lib/api-client";
import { getErrorMessage } from "../../lib/http-errors";
import { DialogSearchList } from "../dialog-search-list";
import type { InferResponseType } from "hono";


type Session = InferResponseType<typeof apiClient.sessions["$get"], 200>[number];

export const SessionsDialogContent = () => {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [loading, setLoading] = useState(true);
    const { show } = useToast();
    const { close } = useDialog();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchSessions = () => {
            let ignore = false
            const fetchSessions = async () => {
                try {
                    const response = await apiClient.sessions.$get();
                    if (!response.ok) {
                        throw new Error(await getErrorMessage(response));
                    }
                    const data = await response.json();
                    if (!ignore) {
                        setSessions(data);
                        setLoading(false);
                    }
                } catch (error) {
                    if (!ignore) {
                        show({
                            variant: "error",
                            message: error instanceof Error ? error.message : "Failed to fetch sessions"
                        });
                        close();
                    }
                }
            };

            fetchSessions();

            // during unmount
            return () => {
                ignore = true;
            }
        };
        fetchSessions();
    }, [show, close]);

    const handleSelect = useCallback((session: Session) => {
        close();
        navigate(`/sessions/${session.id}`);
    }, [close, navigate]);

    if (loading) {
        return (
            <box flexDirection="column">
                <text attributes={TextAttributes.DIM}>Loading sessions...</text>
            </box>
        );
    }

    return (
        <DialogSearchList
            items={sessions}
            onSelect={handleSelect}
            filterFn={(s, query) => s.title.toLowerCase().includes(query.toLowerCase())}
            renderItem={(session, isSelected) => (
                <>
                    <text
                        selectable={false}
                        fg={isSelected ? "black" : "white"}>
                        {session.title}
                    </text>
                    <box flexGrow={1} />
                    <text
                        selectable={false}
                        fg={isSelected ? "black" : undefined}
                        attributes={TextAttributes.DIM}
                    >
                        {format(new Date(session.createdAt), "hh:mm a")}
                    </text>
                </>
            )}
            getKey={(s) => s.id}
            placeholder="Search sessions"
            emptyText="No matching sessions"
        />
    );
};