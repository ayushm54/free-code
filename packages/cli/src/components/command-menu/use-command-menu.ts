import type { RefObject } from "react";
import { useMemo, useRef, useState } from "react";
import { ScrollBoxRenderable } from "@opentui/core";
import type { Command } from "./types";
import { getFilteredCommands } from "./filter-commands";
import { useKeyboard } from "@opentui/react";
import { useKeyboardLayer } from "../../providers/keyboard-layer";

type UseCommandMenuReturn = {
    showCommandMenu: boolean;
    commandQuery: string;
    selectedIndex: number;
    scrollRef: RefObject<ScrollBoxRenderable | null>;
    handleContentChange: (text: string) => void;
    resolveCommand: (index: number) => Command | undefined;
    setSelectedIndex: (index: number) => void;
}

export function useCommandMenu(): UseCommandMenuReturn {
    const [textValue, setTextValue] = useState("");
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [showCommandMenu, setShowCommandMenu] = useState(false);
    const scrollRef = useRef<ScrollBoxRenderable>(null);
    const { push, pop, isTopLayer } = useKeyboardLayer();

    const commandQuery = showCommandMenu
        && textValue.startsWith("/")
        ? textValue.slice(1) : "";

    const filteredCommands = useMemo(() =>
        getFilteredCommands(commandQuery), [commandQuery]);

    const close = () => {
        setShowCommandMenu(false);
        pop("command")
    }

    const handleContentChange = (text: string) => {
        setTextValue(text);
        setSelectedIndex(0);

        // jump back to top of the list when user types a new character
        const scrollBox = scrollRef.current;
        if (scrollBox) {
            scrollBox.scrollTo(0);
        }

        const prefix = text.startsWith("/") ? text.slice(1) : null;
        if (prefix !== null && !prefix.includes(" ")) {
            setShowCommandMenu(true);
            push("command", () => {
                close();
                return true;
            })
        } else {
            close();
        }
    };

    const resolveCommand = (index: number): Command | undefined => {
        const command = filteredCommands[index];
        if (command) {
            close();
        }
        return command;
    }

    // Arrow keys move selection -> the list follows along when the highlight goes off-screen
    useKeyboard((key) => {
        if (!showCommandMenu || !isTopLayer("command")) return;
        if (key.name === "escape") {
            key.preventDefault();
            close();
        } else if (key.name === "up") {
            key.preventDefault();
            setSelectedIndex((i: number) => {
                const newIndex = Math.max(i - 1, 0);
                // keep the highlighted item visible when arrowing past the edge
                const sb = scrollRef.current;
                if (sb && newIndex < sb.scrollTop) {
                    sb.scrollTo(newIndex);
                }
                return newIndex;
            });
        } else if (key.name === "down") {
            key.preventDefault();
            setSelectedIndex((i: number) => {
                if (filteredCommands.length === 0) return 0;

                const newIndex = Math.min(i + 1, filteredCommands.length - 1);
                // keep the highlighted item visible when arrowing past the edge
                const sb = scrollRef.current;
                if (sb) {
                    const viewPortHeight = sb.viewport.height;
                    const visibleEnd = sb.scrollTop + viewPortHeight - 1;
                    if (newIndex > visibleEnd)
                        sb.scrollTo(newIndex);
                }
                return newIndex;
            });
        }
    })

    return {
        showCommandMenu,
        commandQuery,
        selectedIndex,
        scrollRef,
        handleContentChange,
        resolveCommand,
        setSelectedIndex
    };
}