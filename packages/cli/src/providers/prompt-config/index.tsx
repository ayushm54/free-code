import { useState, useCallback, useContext, createContext, type ReactNode } from "react";
import { DEFAULT_CHAT_MODEL_ID, type SupportedChatModelId } from "@freecode/shared";
import { Mode } from "@freecode/database/enums";

type PromptConfigContextValue = {
    mode: Mode;
    toggleMode: () => void;
    setMode: (mode: Mode) => void;
    model: SupportedChatModelId;
    setModel: (model: SupportedChatModelId) => void;
}

const PromptConfigContext = createContext<PromptConfigContextValue | null>(null);

export function usePromptConfig(): PromptConfigContextValue {
    const context = useContext(PromptConfigContext);
    if (!context) {
        throw new Error("usePromptConfig must be used within a PromptConfigProvider");
    }
    return context;
}

type PromptConfigProviderProps = {
    children: ReactNode;
};

export function PromptConfigProvider({ children }: PromptConfigProviderProps) {
    const [mode, setMode] = useState<Mode>(Mode.BUILD);
    const [model, setModel] = useState<SupportedChatModelId>(DEFAULT_CHAT_MODEL_ID);

    const toggleMode = useCallback(() => {
        setMode(prevMode => prevMode === Mode.BUILD ? Mode.PLAN : Mode.BUILD);
    }, []);

    const value: PromptConfigContextValue = {
        mode,
        toggleMode,
        setMode,
        model,
        setModel
    };

    return (
        <PromptConfigContext.Provider value={value}>
            {children}
        </PromptConfigContext.Provider>
    );
}