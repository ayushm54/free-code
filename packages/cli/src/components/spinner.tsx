import { useEffect, useState } from "react";
import { useTheme } from "../providers/theme";

// "aesthetic" frames from cli-spinners. opentui-spinner@0.0.7 is built for @opentui/core 0.3.x
// and crashes on 0.9.x (missing native encodeUnicode), so the animation is driven here instead.
const FRAMES = ["▰▱▱▱▱▱▱", "▰▰▱▱▱▱▱", "▰▰▰▱▱▱▱", "▰▰▰▰▱▱▱", "▰▰▰▰▰▱▱", "▰▰▰▰▰▰▱", "▰▰▰▰▰▰▰", "▰▱▱▱▱▱▱"];
const INTERVAL_MS = 80;

export function Spinner() {
    const { colors } = useTheme();
    const [frame, setFrame] = useState(0);

    useEffect(() => {
        const id = setInterval(() => setFrame((f) => (f + 1) % FRAMES.length), INTERVAL_MS);
        return () => clearInterval(id);
    }, []);

    return <text fg={colors.primary}>{FRAMES[frame]}</text>;
}
