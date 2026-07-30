# leettrack — LeetCode Tracker CLI

Track LeetCode stats for any user by their username. Outputs **JSON by default** (for Hermes agent), or use `--pretty` for human-readable output.

## Installation

### Windows
```cmd
cd c:\Users\mithun\Documents\leettrack
install.bat
```

### Linux / macOS
```bash
cd /path/to/leettrack
chmod +x install.sh
./install.sh
```

### Manual Setup
```bash
# Requires Node.js (v18+)
npm install
npm link    # makes "leettrack" available globally
```

> The install scripts will **auto-install Node.js** if it's not found on your system.


## Commands

### 📊 Get Full Stats
```bash
# Single user — returns JSON
leettrack stats neal_wu

# Multiple users at once
leettrack stats user1 user2 user3

# Human-readable output
leettrack stats neal_wu --pretty
```

### 📅 Today's Activity
```bash
leettrack today username
```

### 📈 Daily Solved Count (Last N Days)
```bash
# Default: last 7 days
leettrack daily username

# Custom: last 14 days
leettrack daily username --days 14
```

### 🔥 Streak Info
```bash
leettrack streak username
```

### ⚔️ Compare Two Users
```bash
leettrack compare user1 user2
```

### 👥 Track Users (Watch List)
```bash
# Add to watch list
leettrack track username

# Remove from watch list
leettrack untrack username

# Show all tracked users' stats
leettrack list
```

## Flags

| Flag | Description |
|------|-------------|
| `--pretty` | Human-readable colored output instead of JSON |
| `--help` | Show help for any command |
| `--version` | Show version |

## For Hermes Agent

All commands output JSON by default. Hermes can parse it directly:

```bash
# Hermes calls this and parses the JSON response
leettrack stats username
# → {"username":"...","totalSolved":123,"easySolved":50,...}

leettrack today username
# → {"username":"...","date":"2026-07-30","solvedToday":3,"currentStreak":47}

leettrack daily username
# → {"username":"...","weeklyTotal":25,"dailyAverage":3.6,"days":[...]}
```
