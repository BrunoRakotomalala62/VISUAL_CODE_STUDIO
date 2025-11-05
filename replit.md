# CodeAI Studio - AI-Powered Code Editor

## Overview

CodeAI Studio is an AI-powered web-based code editor platform that provides an integrated development environment with intelligent AI assistance. The application features a VS Code-inspired interface with a Monaco editor, real-time code preview, AI chat assistant, and multi-language support. Users can write, edit, and preview code while receiving AI-powered suggestions, error detection, and code analysis through Groq's LLM models.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tools**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing
- React Query (TanStack Query) for server state management and caching

**UI Component System**
- Shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Theme system supporting light/dark modes via context provider
- Custom CSS variables for consistent color system across themes

**Code Editor Integration**
- Monaco Editor (@monaco-editor/react) providing VS Code-like editing experience
- Support for multiple programming languages (JavaScript, Python, HTML, CSS)
- Syntax highlighting, auto-completion, and line numbering
- Configurable editor options (minimap, font size, word wrap)

**Layout Structure**
- Multi-panel resizable workspace layout
- File explorer sidebar with tree-view navigation
- Main editor panel with tabbed interface support
- Console/terminal panel for output and debugging
- Optional preview panel for HTML/CSS/JS rendering
- AI assistant side panel for chat and code analysis

### Backend Architecture

**Server Framework**
- Express.js REST API server
- Custom middleware for request logging and JSON parsing
- Session-based request tracking with unique session IDs

**Development Setup**
- Vite middleware integration for development mode
- Hot module replacement support
- Static file serving for production builds
- Custom error overlay plugin for runtime errors

**API Endpoints**
- `/api/groq/models` - Returns available AI models
- `/api/chat` - Handles AI chat conversations with message persistence
- `/api/conversations/:sessionId/messages` - Retrieves conversation history
- `/api/analyze-code` - Performs AI-powered code analysis

### Data Storage

**Storage Interface Pattern**
- Abstract `IStorage` interface defining CRUD operations
- In-memory implementation (`MemStorage`) for development/testing
- Designed to support future PostgreSQL integration via Drizzle ORM

**Data Models**
- Users: Authentication and user management
- Conversations: Session-based chat tracking
- Messages: Chat history with role (user/assistant) and content

**Database Schema (Prepared for PostgreSQL)**
- Drizzle ORM configuration ready for PostgreSQL connection
- Schema definitions using `drizzle-zod` for type-safe validation
- UUID primary keys with automatic generation
- Timestamp tracking for conversations and messages

### AI Integration

**Groq LLM Service**
- Multiple model support (Llama 3.3, Llama 3.1, Mixtral, Gemma)
- Streaming response capability for real-time chat
- Model selection dropdown in UI
- Separate endpoints for chat and code analysis

**AI Features**
- Real-time code analysis with error detection
- Bug identification and severity classification
- Code improvement suggestions with code snippets
- Context-aware chat assistance for programming questions
- Language detection for appropriate code analysis

### State Management Strategy

**Server State (React Query)**
- Automatic caching and background refetching
- Optimistic updates for chat messages
- Query invalidation on mutations
- Infinite stale time for static data (models list)

**Local State (React Hooks)**
- Component-level state with useState
- Theme preference persisted to localStorage
- Session management with generated IDs
- File system state for code editor

**Form State**
- React Hook Form with Zod schema validation
- Type-safe form handling
- Error validation and display

## External Dependencies

### AI Services
- **Groq API**: Primary LLM provider for code analysis and chat features
  - API key required via `GROQ_API_KEY` environment variable
  - Supports multiple models from Meta, Mistral, and Google
  - Rate limits and quotas apply per API plan

### Database
- **Neon PostgreSQL**: Serverless PostgreSQL database (configured but not actively used)
  - Connection via `@neondatabase/serverless` driver
  - Drizzle ORM for type-safe database queries
  - Schema migrations stored in `/migrations` directory
  - Requires `DATABASE_URL` environment variable

### UI Libraries
- **Radix UI**: Headless component primitives for accessible UI
- **Monaco Editor**: Microsoft's code editor from VS Code
- **Lucide React**: Icon library for UI elements
- **Tailwind CSS**: Utility-first CSS framework

### Development Tools
- **TypeScript**: Static type checking across client and server
- **ESBuild**: Fast bundling for production server build
- **Vite Plugins**: Replit-specific plugins for development experience
  - Runtime error modal overlay
  - Dev banner for Replit environment
  - Cartographer for code mapping

### Utility Libraries
- **clsx & tailwind-merge**: Conditional className handling
- **date-fns**: Date formatting and manipulation
- **nanoid**: Unique ID generation
- **zod**: Runtime type validation and schema parsing