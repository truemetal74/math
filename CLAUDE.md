# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## Project Overview

Math Practice is an interactive web application designed to help children practice their math skills through engaging exercises. The app features 10 progressive difficulty levels covering addition, subtraction, and multiplication operations.

## Development Environment

- **React Version**: 18.3.1
- **TypeScript Version**: 5.6.2
- **Build Tool**: Vite 5.4.8
- **Package Management**: npm

### Common Development Commands

```bash
# Install dependencies
npm install

# Run development server (port 8514)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type check
npm run typecheck

# Lint code
npm run lint
```

## Architecture

### Tech Stack
- **React 18** with TypeScript for UI components
- **Vite** for fast development and optimized builds
- **Tailwind CSS** for styling
- **Zustand** for state management
- **React Router** for client-side routing

### Project Structure

```
src/
├── components/          # Reusable UI components
│   └── Timer.tsx        # Visual countdown timer with color transitions
├── pages/               # Route-based page components
│   ├── HomePage.tsx     # Level and session length selection
│   ├── PracticePage.tsx # Main practice interface with questions
│   └── ResultsPage.tsx  # Session results and statistics
├── store/               # State management
│   └── sessionStore.ts  # Zustand store for session state
├── types/               # TypeScript type definitions
│   └── index.ts         # All application types
├── utils/               # Helper functions
│   └── questionGenerator.ts  # Question generation logic
├── App.tsx              # Main application component with routing
├── main.tsx             # Application entry point
└── index.css            # Global styles and Tailwind directives
```

## Core Features

### Level System (1-10)

**Level 1: Addition Only**
- Addition with numbers 1-9 (30s per question, 5 attempts)

**Level 2: Addition & Subtraction**
- Addition/Subtraction with numbers 1-20 (25s per question, 4 attempts)

**Levels 3-7: Mixed Operations**
- Addition, Subtraction & Multiplication with numbers 2-9
- Time per question: 20 - level (e.g., Level 3 = 17s, Level 7 = 13s)
- Max attempts: 8 - level (e.g., Level 3 = 5 attempts, Level 7 = 1 attempt)

**Levels 8-9: Advanced Mixed Operations**
- Addition, Subtraction & Multiplication with numbers 2-12
- Level 8: 12s per question, 0 attempts
- Level 9: 11s per question, -1 attempts (no retries)

**Level 10: Advanced Addition & Subtraction**
- Large number addition/subtraction (1-90)
- 10s per question, 0 attempts

### Session Lengths
- **Short**: 15 questions
- **Medium**: 30 questions
- **Full**: 50 questions

### Game Mechanics

1. **Timer System**: Visual countdown that changes color (green → yellow → red) as time runs out
2. **Retry Logic**: Number of attempts decreases with level difficulty
3. **Instant Feedback**: Shows correct answer when time runs out or max attempts reached
4. **Statistics Tracking**: Records accuracy, mistakes, and speed metrics

## State Management

The application uses Zustand for state management with a single store:

**sessionStore.ts** manages:
- Session configuration (level, length, time limits)
- Generated questions array
- Current question tracking
- User answers and attempts
- Session results and statistics

## Key Components

### Timer Component
- Displays countdown with visual progress bar
- Changes color based on time remaining
- Triggers timeout callback when time expires
- Updates parent component with elapsed time

### HomePage
- Level selection (1-10)
- Session length selection (short/medium/full)
- Displays operation type based on selected level
- Navigation to practice session

### PracticePage
- Displays current question with large, clear numbers
- Input field for answer submission
- Shows attempts remaining (when applicable)
- Handles correct/incorrect answer logic
- Shows correct answer on timeout or max attempts
- Progress tracking

### ResultsPage
- Overall grade and emoji
- Accuracy percentage
- Mistake count
- Quick answers count (answered in <70% of allotted time)
- Performance breakdown with progress bars
- Encouragement messages
- Options to retry or return home

## Styling

- **Tailwind CSS** with custom color palette:
  - `primary-blue`: Main brand color
  - `primary-green`: Success/correct answers
  - `primary-red`: Errors/time warnings
  - `primary-yellow`: Caution/speed metrics
  - `primary-purple`: Accent color
  - `neutral-dark/light`: Text and backgrounds

- **Google Fonts**:
  - Poppins: Display/heading font
  - Inter: Body text font

## Question Generation Logic

The `questionGenerator.ts` utility handles:
- Level configuration (operation type, number ranges, time limits, attempts)
- Random number generation within specified ranges
- Answer calculation
- Question array generation
- Special logic for subtraction (ensures positive results)

## Development Notes

- Port 8514 is used to avoid conflicts with other local projects
- TypeScript strict mode is enabled
- No backend required - fully client-side application
- State persists only during active browser session
- Input fields auto-focus for better UX
- Number input spinners are hidden via CSS

## Future Enhancement Ideas

- Local storage for session history
- User profiles with progress tracking
- Streak tracking and badges
- Different themes
- Sound effects and animations
- Printable worksheets
- Parent/teacher dashboard
