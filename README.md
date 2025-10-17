# Math Practice App

An interactive web application to help children practice their math skills with addition, subtraction, and multiplication exercises.

## Features

- **10 Difficulty Levels**: Progressive difficulty from basic addition (level 1) to advanced problems (level 10)
- **Flexible Session Lengths**: Choose between Short (15), Medium (30), or Full (50) questions
- **Timed Challenges**: Visual timer that changes from green to red as time runs out
- **Multiple Attempts**: Retry mechanism based on difficulty level (5 attempts at level 1, 0 at level 10)
- **Instant Feedback**: See correct answers and track your progress
- **Detailed Statistics**: View accuracy, mistakes, and speed metrics at the end of each session

## Level Details

### Levels 1-2: Basic Operations
- **Level 1**: Addition (1-9) + (1-9)
- **Level 2**: Addition/Subtraction (1-20) ± (1-9)

### Levels 3-9: Multiplication Tables
- **Levels 3-7**: Multiplication (2-10) × (2-10)
- **Levels 8-9**: Advanced Multiplication (2-12) × (2-12)

### Level 10: Advanced Operations
- Addition/Subtraction with large numbers (1-90)

## Tech Stack

- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Zustand** for state management
- **React Router** for navigation

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:8514`

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/        # Reusable components
│   └── Timer.tsx      # Visual countdown timer
├── pages/             # Page components
│   ├── HomePage.tsx   # Level and session selection
│   ├── PracticePage.tsx  # Main practice interface
│   └── ResultsPage.tsx   # Session statistics
├── store/             # State management
│   └── sessionStore.ts   # Session state with Zustand
├── types/             # TypeScript types
│   └── index.ts       # Type definitions
├── utils/             # Helper functions
│   └── questionGenerator.ts  # Question generation logic
├── App.tsx            # Main app component
├── main.tsx           # App entry point
└── index.css          # Global styles
```

## How It Works

1. **Select Level & Length**: Choose your difficulty level (1-10) and session length
2. **Practice**: Answer questions as quickly as possible while watching the timer
3. **Get Feedback**: Receive instant feedback with retry options based on level
4. **View Results**: See your accuracy, mistakes, and speed statistics

## Session Configuration

| Session Length | Questions |
|---------------|-----------|
| Short         | 15        |
| Medium        | 30        |
| Full          | 50        |

## Time Limits & Attempts

- Time per question decreases as level increases (30s at level 1 to 10s at level 10)
- Retry attempts decrease as level increases (5 attempts at level 1 to 0 at level 10)
- Timer changes color: Green → Yellow → Red as time runs out

## License

This project is created for educational purposes.
