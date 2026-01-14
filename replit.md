# PokeMMO Discord Bot & Dashboard

## Overview

A modular Discord bot and web dashboard for the PokeMMO gaming community. The application provides callout systems for tracking in-game events (Swarms, Alphas, Phenomenons) and a marketplace for Pokemon box trading. The bot integrates with Discord for real-time notifications while the web dashboard offers a modern UI for managing submissions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state caching and synchronization
- **Styling**: Tailwind CSS with a Discord-inspired dark theme
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Animations**: Framer Motion for smooth transitions
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints defined in shared route schemas
- **Build System**: Vite for frontend, esbuild for server bundling
- **Development**: Hot module replacement via Vite dev server

### Database Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Migrations**: Drizzle Kit for schema pushes (`db:push` command)
- **Connection**: pg Pool with DATABASE_URL environment variable

### Discord Integration
- **Library**: discord.js v14
- **Features**: 
  - Interactive embeds for callouts and listings
  - Button and modal interactions for user input
  - PokeAPI integration for Pokemon sprites
  - Egg group detection and display

### Shared Code Pattern
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts`: Database table definitions and Zod validation schemas
- `routes.ts`: API route definitions with input/output types

### Project Structure
```
client/           # React frontend
  src/
    components/   # UI components
    hooks/        # Custom React hooks
    pages/        # Route pages
    lib/          # Utilities
server/           # Express backend
  discord.ts      # Discord bot logic
  storage.ts      # Database operations
  routes.ts       # API endpoints
shared/           # Shared types and schemas
```

## External Dependencies

### Database
- **PostgreSQL**: Primary data store (requires DATABASE_URL environment variable)
- **connect-pg-simple**: Session storage for Express sessions

### Third-Party APIs
- **PokeAPI**: Fetches Pokemon sprites and data for display
- **Discord API**: Bot integration for callout notifications and marketplace posts

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `DISCORD_BOT_TOKEN`: Discord bot authentication (for bot functionality)

### Key npm Packages
- `discord.js`: Discord bot framework
- `drizzle-orm` + `drizzle-kit`: Database ORM and migrations
- `@tanstack/react-query`: Frontend data fetching
- `zod`: Runtime type validation
- `react-hook-form`: Form state management