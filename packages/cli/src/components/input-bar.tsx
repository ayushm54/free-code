import { TextareaRenderable, type KeyBinding } from "@opentui/core";
import { StatusBar } from "./status-bar";
import { CommandMenu } from "./command-menu";
import { useCallback, useEffect, useRef } from "react";
import { useRenderer, useKeyboard } from "@opentui/react";
import { useCommandMenu } from "./command-menu/use-command-menu";
import type { Command } from "./command-menu/types";
import { useToast } from "../providers/toast";
import { useKeyboardLayer } from "../providers/keyboard-layer";
import { useDialog } from "../providers/dialog";
import { useTheme } from "../providers/theme";
import { useNavigate } from "react-router";
import { usePromptConfig } from "../providers/prompt-config";
import { Mode } from "@freecode/database/enums";


type Props = {
    onSubmit: (text: string) => void;
    disabled?: boolean;
}

export const TEXTAREA_KEY_BINDINGS: KeyBinding[] = [
    { name: "return", action: "submit" },
    { name: "enter", action: "submit" },
    { name: "return", shift: true, action: "newline" },
    { name: "enter", shift: true, action: "newline" },
    // Fallback for terminals without the Kitty keyboard protocol, where Shift+Enter
    // sends a plain "\r". Option/Alt+Enter (or a terminal mapping of Shift+Enter to "\x1b\r") arrives as meta+return.
    { name: "return", meta: true, action: "newline" },
    { name: "linefeed", action: "newline" }
]

export function InputBar({ onSubmit, disabled = false }: Props) {

    const textareaRef = useRef<TextareaRenderable>(null);
    const onSubmitRef = useRef<() => void>(() => { });
    const renderer = useRenderer();
    const toast = useToast();
    const dialog = useDialog()
    const { isTopLayer, setResponser } = useKeyboardLayer();
    const { colors } = useTheme();
    const { mode, model, setMode, setModel, toggleMode } = usePromptConfig();

    const {
        showCommandMenu,
        commandQuery,
        selectedIndex,
        scrollRef,
        handleContentChange,
        resolveCommand,
        setSelectedIndex
    } = useCommandMenu();

    const navigate = useNavigate();

    const handleCommand = useCallback((command: Command | undefined) => {
        const textarea = textareaRef.current;
        if (!textarea || !command) return;

        textarea.setText("");
        if (command.action) {
            command.action({
                exit: () => renderer.destroy(),
                toast,
                dialog,
                navigate,
                mode,
                setMode,
                setModel,

            });
        } else {
            textarea.insertText(command.value || "");
        }
    }, [renderer, toast, dialog, navigate, mode, setMode, setModel]);

    const handleSubmit = useCallback(() => {
        if (disabled) return;

        const textarea = textareaRef.current;
        if (!textarea) return;

        const text = textarea.plainText.trim();
        if (text.length === 0) return;

        onSubmit(text);
        textarea.setText("");
    }, [disabled, onSubmit]);

    const handleTextareaContentChange = useCallback(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        handleContentChange(textarea.plainText);

    }, []);

    const handleCommandExecute = useCallback((index: number) => {
        const command = resolveCommand(index);
        handleCommand(command);
    }, [resolveCommand, handleCommand]);

    // stich textarea submit handler so it always reads the latest state
    useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        textarea.onSubmit = () => {
            onSubmitRef.current();
        };
    }, []);

    onSubmitRef.current = () => {
        if (disabled) return;

        if (showCommandMenu) {
            const command = resolveCommand(selectedIndex);
            handleCommand(command);
            return;
        }
        handleSubmit();
    }

    useKeyboard((key) => {
        if (disabled) return;
        if (!isTopLayer("base")) return;
        if (key.name === "tab") {
            key.preventDefault();
            toggleMode();
        }
    })

    // Register the base layer responder for ctrl+c dismissal
    useEffect(() => {
        // mount
        setResponser("base", () => {
            if (disabled) return false;
            const textarea = textareaRef.current;
            if (textarea && textarea.plainText.length > 0) {
                textarea.setText("");
                return true;
            }
            return false;
        });

        // un mount
        return () => setResponser("base", null);
    }, [disabled, setResponser])

    return (
        <box width="100%" alignItems="center">
            <box
                border={["left"]}
                borderColor={mode === Mode.BUILD ? colors.primary : colors.planMode}
                width="100%"
            >
                <box
                    position="relative"
                    justifyContent="center"
                    paddingX={2}
                    paddingY={1}
                    backgroundColor={colors.surface}
                    width="100%"
                    gap={1}
                >
                    {
                        showCommandMenu && (
                            <box
                                position="absolute"
                                bottom="100%"
                                left={0}
                                width="100%"
                                backgroundColor={colors.surface}
                                zIndex={10}>
                                <CommandMenu
                                    query={commandQuery}
                                    selectedIndex={selectedIndex}
                                    scrollRef={scrollRef}
                                    onSelect={setSelectedIndex}
                                    onExecute={handleCommandExecute}
                                />
                            </box>
                        )
                    }
                    <textarea
                        ref={textareaRef}
                        focused={
                            !disabled &&
                            (isTopLayer("base") || isTopLayer("command"))
                        }
                        keyBindings={TEXTAREA_KEY_BINDINGS}
                        placeholder={`"Ask anything... "Fix a bug in the databse"`}
                        onContentChange={handleTextareaContentChange}
                    />
                    <StatusBar />
                </box>
            </box>
        </box>
    )
}