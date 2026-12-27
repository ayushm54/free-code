import { useCallback } from "react";
import { useDialog } from "../../providers/dialog";
import { DialogSearchList } from "../dialog-search-list";
import type { SupportedChatModelId } from "@freecode/shared";


type ModelsDialogContentProps = {
    models: SupportedChatModelId[];
    onSelectModel: (modelId: SupportedChatModelId) => void;
}


export const ModelsDialogContent = ({ models, onSelectModel }: ModelsDialogContentProps) => {
    const dialog = useDialog();

    const handleSelect = useCallback(
        (modelId: SupportedChatModelId) => {
            onSelectModel(modelId);
            dialog.close();
        }, [onSelectModel, dialog]);

    return (
        <DialogSearchList
            items={models}
            onSelect={handleSelect}
            filterFn={(modelId, query) => modelId.toLowerCase().includes(query.toLowerCase())}
            getKey={(modelId: SupportedChatModelId) => modelId}
            renderItem={(modelId: SupportedChatModelId, isSelected: boolean) => (
                <text selectable={false} fg={isSelected ? "black" : "white"}>
                    {modelId}
                </text>
            )}
            placeholder="Search models"
            emptyText="No matching models"
        />
    );
}