# Java Starter Bot

A beginner-friendly Java bot for FrostLine.

## Requirements
- Java 11 or newer
- Java runtime available in your PATH

## Running the Bot
From this directory, run `java Bot.java`.

The bot communicates using newline-delimited JSON (NDJSON): it reads one JSON message per line from standard input and writes one JSON response per line to standard output. It flushes each response and sends diagnostic errors to standard error.

## How It Works
- Initialization: Reads player information and map details.
- Turn Processing: Reads the current game state and decides unit movements.
- Pathfinding: Uses Breadth-First Search (BFS) to find reachable targets.
- Spawning: Spawns new units when enough energy is available.

## Local Testing
1. Open a terminal in this directory:
   `cd bots/starter-java`
2. Run the bot:
   `java Bot.java`

The bot reads protocol messages from standard input and writes responses to standard output.

The `bot.toml` file configures the arena to run this Java bot using the `custom` language.
