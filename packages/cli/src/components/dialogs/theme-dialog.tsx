import { useCallback, useEffect, useRef } from "react";
import { useDialog } from "../../providers/dialog";
import { useTheme } from "../../providers/theme";
import { DialogSearchList } from "../dialog-search-list";
import { THEMES, type Theme } from "../../theme";

export const ThemeDialogContent = () => {
    const dialog = useDialog();
    const { setTheme, currentTheme } = useTheme();
    const originalThemeRef = useRef(currentTheme);
    const confirmedRef = useRef(false);

    // revert to original theme if not confirmed
    useEffect(() => {
        return () => {
            if (!confirmedRef.current) {
                setTheme(originalThemeRef.current);
            }
        };
    }, [setTheme]);

    const handleSelect = useCallback(
        (theme: Theme) => {
            confirmedRef.current = true;
            setTheme(theme);
            dialog.close();
        }, [setTheme, dialog]);

    const handleHighlight = useCallback(
        (theme: Theme) => {
            setTheme(theme);
        },
        [setTheme]
    );

    return (
        <DialogSearchList
            items={THEMES}
            selectedItem={currentTheme}
            onSelect={handleSelect}
            onHighlight={handleHighlight}
            filterFn={(t: Theme, query: string) => t.name.toLowerCase().includes(query.toLowerCase())}
            getKey={(t: Theme) => t.name}
            renderItem={(t: Theme, isSelected: boolean) => (
                <text selectable={false} fg={isSelected ? "black" : "white"}>
                    {t.name === originalThemeRef.current.name
                        ? " \u2022  "
                        : "    "}
                    {t.name}
                </text>
            )}
            placeholder="Search themes..."
            emptyText="No matching themes found"
        />
    );
}