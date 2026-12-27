import { useCallback } from "react";
import { useDialog } from "../../providers/dialog";
import { DialogSearchList } from "../dialog-search-list";
import { Mode } from "@freecode/database/enums";


const AVAILABLE_MODES: Mode[] = [Mode.BUILD, Mode.PLAN];

type AgentsDialogContentProps = {
    currentMode: Mode;
    onSelectMode: (mode: Mode) => void;
}

function getModeLable(mode: Mode) {
    return mode === Mode.BUILD ? "Build" : "Plan";
}

export const AgentsDialogContent = ({ currentMode, onSelectMode }: AgentsDialogContentProps) => {
    const dialog = useDialog();

    const handleSelect = useCallback(
        (nextMode: Mode) => {
            onSelectMode(nextMode);
            dialog.close();
        }, [onSelectMode, dialog]);

    return (
        <DialogSearchList
            items={AVAILABLE_MODES}
            onSelect={handleSelect}
            filterFn={(m, query) => getModeLable(m).toLowerCase().includes(query.toLowerCase())}
            getKey={(m: Mode) => m}
            renderItem={(m: Mode, isSelected: boolean) => (
                <text selectable={false} fg={isSelected ? "black" : "white"}>
                    {m === currentMode ? " • " : "   "}
                    {getModeLable(m)}
                </text>
            )}
            placeholder="Search agents"
            emptyText="No matching agents"
        />
    );
}