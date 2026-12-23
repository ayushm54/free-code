export type ThemeColors = {
    primary: string;
    planMode: string;
    selection: string;
    thinking: string;
    success: string;
    error: string;
    info: string;
    background: string;
    surface: string;
    dialogSurface: string;
    thinkingBorder: string;
    dimSeparator: string;
}

export type Theme = {
    name: string;
    colors: ThemeColors;
}

export const THEMES: Theme[] = [
    {
        name: "NightFox",
        colors: {
            primary: "#56D6C2",
            planMode: "#CF8EF4",
            selection: "#89B4FA",
            thinking: "#CF8EF4",
            success: "#82E0AA",
            error: "#E74C5E",
            info: "#56D6C2",
            background: "#0D0D12",
            surface: "#1A1A24",
            dialogSurface: "#0A0A10",
            thinkingBorder: "#34344A",
            dimSeparator: "#4E4E66"
        }
    },
    {
        name: "Tokyo Night",
        colors: {
            primary: "#7AA2F7",
            planMode: "#BB9AF7",
            selection: "#7DCFFF",
            thinking: "#BB9AF7",
            success: "#9ECE6A",
            error: "#F7768E",
            info: "#7DCFFF",
            background: "#1A1B26",
            surface: "#24283B",
            dialogSurface: "#16161E",
            thinkingBorder: "#3B4261",
            dimSeparator: "#565F89"
        }
    },
    {
        name: "Catppuccin Mocha",
        colors: {
            primary: "#CBA6F7",
            planMode: "#F5C2E7",
            selection: "#89B4FA",
            thinking: "#F5C2E7",
            success: "#A6E3A1",
            error: "#F38BA8",
            info: "#89DCEB",
            background: "#1E1E2E",
            surface: "#313244",
            dialogSurface: "#181825",
            thinkingBorder: "#45475A",
            dimSeparator: "#6C7086"
        }
    },
    {
        name: "Gruvbox Dark",
        colors: {
            primary: "#FABD2F",
            planMode: "#D3869B",
            selection: "#83A598",
            thinking: "#D3869B",
            success: "#B8BB26",
            error: "#FB4934",
            info: "#8EC07C",
            background: "#282828",
            surface: "#3C3836",
            dialogSurface: "#1D2021",
            thinkingBorder: "#504945",
            dimSeparator: "#665C54"
        }
    },
    {
        name: "Dracula",
        colors: {
            primary: "#BD93F9",
            planMode: "#FF79C6",
            selection: "#8BE9FD",
            thinking: "#FF79C6",
            success: "#50FA7B",
            error: "#FF5555",
            info: "#8BE9FD",
            background: "#282A36",
            surface: "#343746",
            dialogSurface: "#21222C",
            thinkingBorder: "#44475A",
            dimSeparator: "#6272A4"
        }
    },
    {
        name: "Nord",
        colors: {
            primary: "#88C0D0",
            planMode: "#B48EAD",
            selection: "#81A1C1",
            thinking: "#B48EAD",
            success: "#A3BE8C",
            error: "#BF616A",
            info: "#8FBCBB",
            background: "#2E3440",
            surface: "#3B4252",
            dialogSurface: "#242933",
            thinkingBorder: "#434C5E",
            dimSeparator: "#4C566A"
        }
    },
    {
        name: "One Dark",
        colors: {
            primary: "#61AFEF",
            planMode: "#C678DD",
            selection: "#61AFEF",
            thinking: "#C678DD",
            success: "#98C379",
            error: "#E06C75",
            info: "#56B6C2",
            background: "#282C34",
            surface: "#2F343F",
            dialogSurface: "#21252B",
            thinkingBorder: "#3E4451",
            dimSeparator: "#5C6370"
        }
    },
    {
        name: "Solarized Dark",
        colors: {
            primary: "#2AA198",
            planMode: "#6C71C4",
            selection: "#268BD2",
            thinking: "#D33682",
            success: "#859900",
            error: "#DC322F",
            info: "#268BD2",
            background: "#002B36",
            surface: "#073642",
            dialogSurface: "#00212B",
            thinkingBorder: "#0A4A5A",
            dimSeparator: "#586E75"
        }
    },
    {
        name: "Monokai Pro",
        colors: {
            primary: "#FFD866",
            planMode: "#AB9DF2",
            selection: "#78DCE8",
            thinking: "#AB9DF2",
            success: "#A9DC76",
            error: "#FF6188",
            info: "#78DCE8",
            background: "#2D2A2E",
            surface: "#403E41",
            dialogSurface: "#221F22",
            thinkingBorder: "#5B595C",
            dimSeparator: "#727072"
        }
    },
    {
        name: "Rosé Pine",
        colors: {
            primary: "#EBBCBA",
            planMode: "#C4A7E7",
            selection: "#9CCFD8",
            thinking: "#C4A7E7",
            success: "#31748F",
            error: "#EB6F92",
            info: "#9CCFD8",
            background: "#191724",
            surface: "#1F1D2E",
            dialogSurface: "#13111E",
            thinkingBorder: "#26233A",
            dimSeparator: "#6E6A86"
        }
    },
    {
        name: "Kanagawa",
        colors: {
            primary: "#7E9CD8",
            planMode: "#957FB8",
            selection: "#7FB4CA",
            thinking: "#957FB8",
            success: "#98BB6C",
            error: "#E82424",
            info: "#7AA89F",
            background: "#1F1F28",
            surface: "#2A2A37",
            dialogSurface: "#16161D",
            thinkingBorder: "#363646",
            dimSeparator: "#54546D"
        }
    },
    {
        name: "Everforest",
        colors: {
            primary: "#A7C080",
            planMode: "#D699B6",
            selection: "#7FBBB3",
            thinking: "#D699B6",
            success: "#A7C080",
            error: "#E67E80",
            info: "#83C092",
            background: "#2D353B",
            surface: "#343F44",
            dialogSurface: "#232A2E",
            thinkingBorder: "#475258",
            dimSeparator: "#859289"
        }
    },
    {
        name: "Ayu Dark",
        colors: {
            primary: "#FFB454",
            planMode: "#D2A6FF",
            selection: "#59C2FF",
            thinking: "#D2A6FF",
            success: "#AAD94C",
            error: "#F07178",
            info: "#95E6CB",
            background: "#0B0E14",
            surface: "#131721",
            dialogSurface: "#07090D",
            thinkingBorder: "#1F2430",
            dimSeparator: "#565B66"
        }
    },
    {
        name: "GitHub Dark",
        colors: {
            primary: "#58A6FF",
            planMode: "#BC8CFF",
            selection: "#58A6FF",
            thinking: "#BC8CFF",
            success: "#3FB950",
            error: "#F85149",
            info: "#39C5CF",
            background: "#0D1117",
            surface: "#161B22",
            dialogSurface: "#010409",
            thinkingBorder: "#30363D",
            dimSeparator: "#484F58"
        }
    },
    {
        name: "Night Owl",
        colors: {
            primary: "#82AAFF",
            planMode: "#C792EA",
            selection: "#7FDBCA",
            thinking: "#C792EA",
            success: "#ADDB67",
            error: "#EF5350",
            info: "#7FDBCA",
            background: "#011627",
            surface: "#0B2942",
            dialogSurface: "#010E1A",
            thinkingBorder: "#1D3B53",
            dimSeparator: "#5F7E97"
        }
    },
    {
        name: "Synthwave '84",
        colors: {
            primary: "#FF7EDB",
            planMode: "#FEDE5D",
            selection: "#36F9F6",
            thinking: "#FEDE5D",
            success: "#72F1B8",
            error: "#FE4450",
            info: "#36F9F6",
            background: "#262335",
            surface: "#34294F",
            dialogSurface: "#1E1A2B",
            thinkingBorder: "#495495",
            dimSeparator: "#848BBD"
        }
    },
    {
        name: "Matrix",
        colors: {
            primary: "#00FF41",
            planMode: "#9DFF00",
            selection: "#00C832",
            thinking: "#9DFF00",
            success: "#00FF41",
            error: "#FF3B3B",
            info: "#39FF14",
            background: "#0A0F0A",
            surface: "#111A11",
            dialogSurface: "#050805",
            thinkingBorder: "#1C3A1C",
            dimSeparator: "#2E5C2E"
        }
    },
    {
        name: "Catppuccin Latte",
        colors: {
            primary: "#8839EF",
            planMode: "#EA76CB",
            selection: "#1E66F5",
            thinking: "#EA76CB",
            success: "#40A02B",
            error: "#D20F39",
            info: "#04A5E5",
            background: "#EFF1F5",
            surface: "#E6E9EF",
            dialogSurface: "#DCE0E8",
            thinkingBorder: "#CCD0DA",
            dimSeparator: "#9CA0B0"
        }
    },
    {
        name: "Solarized Light",
        colors: {
            primary: "#2AA198",
            planMode: "#6C71C4",
            selection: "#268BD2",
            thinking: "#D33682",
            success: "#859900",
            error: "#DC322F",
            info: "#268BD2",
            background: "#FDF6E3",
            surface: "#EEE8D5",
            dialogSurface: "#E4DDC8",
            thinkingBorder: "#D6CFB8",
            dimSeparator: "#93A1A1"
        }
    },
    {
        name: "GitHub Light",
        colors: {
            primary: "#0969DA",
            planMode: "#8250DF",
            selection: "#0969DA",
            thinking: "#8250DF",
            success: "#1A7F37",
            error: "#CF222E",
            info: "#1B7C83",
            background: "#FFFFFF",
            surface: "#F6F8FA",
            dialogSurface: "#EAEEF2",
            thinkingBorder: "#D0D7DE",
            dimSeparator: "#8C959F"
        }
    },
    {
        name: "One Light",
        colors: {
            primary: "#4078F2",
            planMode: "#A626A4",
            selection: "#4078F2",
            thinking: "#A626A4",
            success: "#50A14F",
            error: "#E45649",
            info: "#0184BC",
            background: "#FAFAFA",
            surface: "#F0F0F1",
            dialogSurface: "#E5E5E6",
            thinkingBorder: "#D4D4D6",
            dimSeparator: "#A0A1A7"
        }
    },
    {
        name: "Rosé Pine Dawn",
        colors: {
            primary: "#D7827E",
            planMode: "#907AA9",
            selection: "#56949F",
            thinking: "#907AA9",
            success: "#286983",
            error: "#B4637A",
            info: "#56949F",
            background: "#FAF4ED",
            surface: "#F2E9E1",
            dialogSurface: "#FFFAF3",
            thinkingBorder: "#DFDAD9",
            dimSeparator: "#9893A5"
        }
    },
    {
        name: "Gruvbox Light",
        colors: {
            primary: "#B57614",
            planMode: "#8F3F71",
            selection: "#076678",
            thinking: "#8F3F71",
            success: "#79740E",
            error: "#9D0006",
            info: "#427B58",
            background: "#FBF1C7",
            surface: "#EBDBB2",
            dialogSurface: "#F2E5BC",
            thinkingBorder: "#D5C4A1",
            dimSeparator: "#A89984"
        }
    }
]

export const DEFAULT_THEME = THEMES.find(t => t.name === "NightFox")!;