import { SUPPORTED_CHAT_MODELS } from "@freecode/shared";
import {
    SessionsDialogContent,
    ThemeDialogContent,
    AgentsDialogContent,
    ModelsDialogContent
} from "../dialogs"
import type { Command } from "./types"

export const COMMANDS: Command[] = [
    {
        name: "new",
        description: "Start a new conversation",
        value: "/new",
        action: (ctx) => {
            ctx.navigate("/");
        }
    },
    {
        name: "agents",
        description: "Switch agents",
        value: "/agents",
        action: (ctx) => {
            ctx.dialog.open({
                title: "Select agent",
                children: <AgentsDialogContent currentMode={ctx.mode} onSelectMode={ctx.setMode} />
            })
        }
    },
    {
        name: "models",
        description: "Select AI Model",
        value: "/models",
        action: (ctx) => {
            ctx.dialog.open({
                title: "Select Model",
                children: <ModelsDialogContent
                    models={SUPPORTED_CHAT_MODELS.map((model) => model.id)}
                    onSelectModel={ctx.setModel}
                />
            })
        }
    },
    {
        name: "sessions",
        description: "Browse your past sessions",
        value: "/sessions",
        action: (ctx) => {
            ctx.dialog.open({
                title: "Sessions",
                children: <SessionsDialogContent />

            })
        }
    },
    {
        name: "theme",
        description: "Change the color theme",
        value: "/theme",
        action: (ctx) => {
            ctx.dialog.open({
                title: "Select Theme",
                children: <ThemeDialogContent />

            })
        }
    },
    {
        name: "login",
        description: "Log in to your account",
        value: "/login",
        action: (ctx) => {
            ctx.toast.show({ message: "Opening browser to sign in..." })
        }
    },
    {
        name: "logout",
        description: "Log out of your account",
        value: "/logout",
        action: (ctx) => {
            ctx.toast.show({ message: "Signed out...", variant: "success" })
        }
    },
    {
        name: "upgrade",
        description: "Buy more credits",
        value: "/upgrade",
        action: (ctx) => {
            ctx.toast.show({ message: "Opening credits checkout..." })
        }
    },
    {
        name: "usage",
        description: "Show usage information",
        value: "/usage",
        action: (ctx) => {
            ctx.toast.show({ message: "Opening billing portal..." })
        }
    },
    {
        name: "exit",
        description: "Exit the application",
        value: "/exit",
        action: (ctx) => {
            ctx.exit()
        }
    }
]