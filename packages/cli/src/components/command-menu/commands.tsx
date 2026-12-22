import type { Command } from "./types"

export const COMMANDS: Command[] = [
    {
        name: "new",
        description: "Start a new conversation",
        value: "/new"
    },
    {
        name: "agents",
        description: "Switch agents",
        value: "/agents"
    },
    {
        name: "models",
        description: "Select AI Model",
        value: "/models"
    },
    {
        name: "sessions",
        description: "Browse your past sessions",
        value: "/sessions"
    },
    {
        name: "theme",
        description: "Change the color theme",
        value: "/theme"
    },
    {
        name: "login",
        description: "Log in to your account",
        value: "/login"
    },
    {
        name: "logout",
        description: "Log out of your account",
        value: "/logout"
    },
    {
        name: "upgrade",
        description: "Buy more credits",
        value: "/upgrade"
    },
    {
        name: "usage",
        description: "Show usage information",
        value: "/usage"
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