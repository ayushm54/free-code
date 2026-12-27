# Free Code

**Free Code** is a terminal-based AI coding assistant designed to provide a seamless, interactive experience for developers. It's a monorepo-based application that brings the power of LLMs directly into your terminal, allowing you to chat, manage sessions, and execute tools for coding tasks.

## 🚀 Key Features

- **Interactive CLI**: A rich, terminal-based user interface for smooth AI interactions.
- **Session Management**: Start new conversations or resume existing ones seamlessly.
- **Tool Integration**: The AI can interact with your local filesystem (reading and writing files) to assist with coding tasks directly.
- **Advanced AI Support**: Support for streaming text, reasoning models (like DeepSeek-R1), and tool-calling capabilities.
- **Robust Data Management**: Uses Prisma to maintain a comprehensive history of all chat sessions, including messages and tool interactions.

## 🏗️ Architecture

The project is organized as a monorepo with the following packages:

- **`packages/cli`**: The terminal-based user interface.
- **`packages/server`**: The backend server (built with `Hono`) that manages sessions, AI interactions, and tool execution.
- **`packages/database`**: Data persistence layer using `Prisma`.
- **`packages/shared`**: Shared types, schemas (using `zod`), and utility functions.

## 🛠️ Tech Stack

- **Runtime**: [Bun](https://bun.sh/)
- **Backend**: [Hono](https://hono.dev/)
- **Database**: [Prisma](https://www.prisma.io/)
- **Frontend (CLI)**: React (using `ink`)
- **Communication**: [AI SDK](https://sdk.vercel.ai/)

## 🛠️ Getting Started

### Prerequisites

- [Bun](https://bun.sh/) installed on your machine.
- A running [PostgreSQL](https://www.postgresql.org/) instance.

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd free-code
   ```

2. Install dependencies:
   ```bash
   bun install
   ```

3. Setup the database:
   ```bash
   bun run --filter database prisma generate
   # Ensure your DATABASE_URL is set in your environment
   ```

### Running the Application

You can run the CLI and the server in separate terminal windows:

**Run the server:**
```bash
bun run dev:server
```

**Run the CLI:**
```bash
bun run dev:cli
```
