# Work Hours CRM - Time Tracking System

## Overview

This is a work hours tracking CRM system designed for managing employee time entries and administrative oversight. The application provides role-based access with distinct interfaces for regular users (who track their own hours) and administrators (who can view and manage all users and their work hours).

The system is built as a full-stack web application with a React frontend and Express backend, utilizing PostgreSQL for data persistence. Users can log in, track daily work hours with comments, view monthly summaries, and edit their entries. Administrators have additional capabilities to view all users, manage user accounts (edit usernames/passwords), and review aggregated work hours across the organization.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript using Vite as the build tool

**Routing**: Wouter for client-side routing with path-based navigation (`/`, `/admin`, `/admin/users/:id`)

**State Management**: TanStack Query (React Query) for server state management with optimistic updates and automatic cache invalidation

**UI Component Library**: Shadcn/ui (Radix UI primitives) with Tailwind CSS for styling
- Design system follows Material Design + Linear inspiration principles
- Typography uses Inter font family (400, 500, 600 weights)
- Custom color palette with CSS variables for theming support
- Component variants using class-variance-authority (CVA)

**Form Handling**: React Hook Form with Zod schema validation for type-safe form inputs

**Key Frontend Features**:
- Role-based UI rendering (User Dashboard vs Admin Dashboard)
- Inline editing of work hour entries with optimistic updates
- Monthly navigation for viewing historical work hours
- Toast notifications for user feedback
- Responsive design with mobile breakpoint at 768px

### Backend Architecture

**Runtime**: Node.js with Express.js framework

**API Design**: RESTful HTTP endpoints with session-based authentication

**Session Management**: Express-session with cookie-based session storage
- Session secret configurable via environment variable
- 24-hour session lifetime
- HTTP-only cookies for security

**Authentication Pattern**:
- Login/registration endpoints (`/api/auth/login`, `/api/auth/register`)
- Auth middleware (`requireAuth`) protects all resource endpoints
- Current user endpoint (`/api/auth/me`) for session validation
- Logout endpoint (`/api/auth/logout`)

**Data Layer**: Storage abstraction pattern with `IStorage` interface
- In-memory implementation (`MemStorage`) for development
- PostgreSQL implementation implied by Drizzle configuration
- Enables easy swapping between storage backends

**API Endpoints Structure**:
- `/api/auth/*` - Authentication operations
- `/api/hours` - User work hours CRUD (GET, POST, PATCH)
- `/api/admin/users` - Admin user management
- `/api/admin/users/:id` - Admin user detail and hours viewing
- `/api/admin/users/:id/username` - Admin username updates
- `/api/admin/users/:id/password` - Admin password resets
- `/api/admin/users/:id/delete` - Admin user deletion

**Logging**: Custom request/response logging middleware with duration tracking for API endpoints

### Database Schema (Drizzle ORM)

**ORM**: Drizzle ORM with PostgreSQL dialect

**Schema Design**:

1. **Users Table**:
   - `id`: UUID primary key (auto-generated)
   - `username`: Unique text field
   - `password`: Text field (stores hashed passwords)
   - `role`: Enum ('user' | 'admin') with default 'user'

2. **Work Hours Table**:
   - `id`: UUID primary key (auto-generated)
   - `userId`: Foreign key to users table with cascade delete
   - `date`: Date field for the work day
   - `hours`: Integer representing hours worked
   - `comment`: Text field for notes (default empty string)

**Schema Validation**: Drizzle-Zod for runtime validation of insert/update operations

**Migration Strategy**: Drizzle Kit for schema migrations stored in `/migrations` directory

### Authentication & Authorization

**Authentication Method**: Username and password with session cookies

**Role-Based Access Control**:
- Two roles: 'user' and 'admin'
- Users can only access their own work hours
- Admins can view all users and their work hours
- Admins can modify any user's username, password, or delete accounts (requires admin password confirmation)

**Security Considerations**:
- Passwords should be hashed before storage (implementation detail not visible in provided code)
- Session secrets configurable via environment variables
- Secure cookies in production mode
- CSRF protection through same-site cookies

### Development Environment

**Package Manager**: npm with package-lock.json for dependency locking

**Build Process**:
- Frontend: Vite bundler with React plugin
- Backend: esbuild for server bundling
- TypeScript compilation with strict mode enabled

**Development Server**: Vite dev server with HMR (Hot Module Replacement)

**Path Aliases**:
- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`
- `@assets/*` → `attached_assets/*`

## External Dependencies

### Core Framework Dependencies

- **@neondatabase/serverless** (^0.10.4): Neon serverless PostgreSQL driver for database connectivity
- **drizzle-orm** (^0.39.1): TypeScript ORM for database operations
- **drizzle-kit**: Database migration toolkit
- **express** & **express-session**: Web server and session management
- **connect-pg-simple** (^10.0.0): PostgreSQL session store for Express

### Frontend UI Libraries

- **@radix-ui/react-*** (multiple packages): Unstyled, accessible UI primitives
- **@tanstack/react-query** (^5.60.5): Server state management and data fetching
- **react-hook-form** & **@hookform/resolvers**: Form state management
- **wouter**: Lightweight client-side routing

### Validation & Utilities

- **zod**: Runtime type validation and schema definition
- **drizzle-zod** (^0.7.0): Zod schema generation from Drizzle schemas
- **date-fns** (^3.6.0): Date manipulation and formatting
- **clsx** & **tailwind-merge**: Conditional CSS class composition
- **class-variance-authority** (^0.7.1): Type-safe component variants

### Development Tools

- **vite** & **@vitejs/plugin-react**: Frontend build tooling
- **typescript** & **tsx**: TypeScript runtime and compilation
- **tailwindcss** & **postcss**: CSS framework and processing
- **@replit/vite-plugin-***: Replit-specific development plugins for error overlays and debugging

### Database Configuration

**Expected Environment Variables**:
- `DATABASE_URL`: PostgreSQL connection string (required)
- `SESSION_SECRET`: Secret key for session encryption (defaults to development value)
- `NODE_ENV`: Environment mode ('development' | 'production')

**Database Provider**: Configured for Neon serverless PostgreSQL but compatible with any PostgreSQL instance