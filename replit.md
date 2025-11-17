# Work Hours CRM - Time Tracking System

## Overview

A comprehensive CRM work hours tracking system with distinct user and admin roles. Users track daily work hours with a monthly table view, inline editing, and month navigation. Admins view all users, access detailed user reports, and manage user credentials (username/password changes) with admin password confirmation.

Built as a full-stack web application with React frontend and Express backend, using in-memory storage for rapid prototyping. Features Material Design + Linear-inspired UI following design_guidelines.md specifications.

**Default Admin Account**:
- Username: `admin`
- Password: `admin`
- Created automatically on server startup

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
- Password visibility toggle in all password input fields
- Custom logo branding across all pages
- Contextual help dialog accessible from all pages
- Copyright footer with external link on all pages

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
- **Current implementation**: In-memory storage (`MemStorage`) for rapid prototyping
- Default admin user created automatically on startup
- Data persists only during server runtime (resets on restart)
- Designed for easy migration to PostgreSQL when needed

**API Endpoints**:

Authentication:
- `POST /api/auth/register` - Register new user with { username, password } (role defaults to "user")
- `POST /api/auth/login` - Login with { username, password }
- `POST /api/auth/logout` - Logout and destroy session
- `GET /api/auth/me` - Get current logged-in user

User Work Hours:
- `GET /api/hours?month=YYYY-MM-DD` - Get current user's work hours for specified month
- `POST /api/hours` - Create work hour entry with { userId, date, hours, comment }
- `PATCH /api/hours/:id` - Update work hour entry with { hours, comment }

Admin User Management:
- `GET /api/admin/users` - Get all non-admin users with monthly hours sum
- `GET /api/admin/users/:id` - Get specific user details
- `GET /api/admin/users/:id/hours?month=YYYY-MM-DD` - Get user's work hours for month
- `PATCH /api/admin/users/username` - Update username with { userId, newUsername, adminPassword }
- `PATCH /api/admin/users/password` - Update password with { userId, newPassword, adminPassword }
- `DELETE /api/admin/users` - Delete user with { userId, adminPassword } in body

**Logging**: Custom request/response logging middleware with duration tracking for API endpoints

### Database Schema (Drizzle ORM)

**ORM**: Drizzle ORM with PostgreSQL dialect

**Schema Design**:

1. **Users**:
   - `id`: String UUID (auto-generated)
   - `username`: Unique string (minimum 3 characters required)
   - `password`: **Plaintext string** (per requirements - admin must view/manage passwords)
   - `role`: 'user' | 'admin' (default: 'user')

2. **Work Hours**:
   - `id`: String UUID (auto-generated)
   - `userId`: Foreign key to users
   - `date`: ISO date string (YYYY-MM-DD)
   - `hours`: Number (maximum 12 hours per day, supports decimal values via z.coerce.number())
   - `comment`: String (notes/description)

**Schema Validation**: Drizzle-Zod for runtime validation of insert/update operations

**Migration Strategy**: Drizzle Kit for schema migrations stored in `/migrations` directory

### Authentication & Authorization

**Authentication Method**: Username and password with session cookies

**Role-Based Access Control**:
- Two roles: 'user' and 'admin'
- Users can only access their own work hours
- Admins can view all users and their work hours
- Admins can modify any user's username, password, or delete accounts (requires admin password confirmation)

**Security Notes**:
- **Plaintext passwords**: Stored as plaintext per requirements (admin dashboard displays user passwords)
- Session secrets: Configurable via `SESSION_SECRET` environment variable
- Admin operations: Require admin password confirmation for username/password changes and user deletion
- Session-based auth: HTTP-only cookies with 24-hour lifetime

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

## Recent Changes

**November 17, 2025 (Latest)**:
- Enhanced user experience with password visibility toggles (PasswordInput component with eye/eye-off icons)
- Integrated custom logo branding (attached_assets/582d39e3-202c-43b1-8c57-e1d14c326078_1763370494082.jfif) on all pages
- Added contextual help dialog (HelpDialog component) accessible from all pages via top-right help icon
- Implemented copyright footer with link to https://t.me/Dumspiro44 on all pages
- Updated validation rules: username minimum 3 characters, work hours maximum 12 per day
- Changed hours field to support decimal values with z.coerce.number() for consistent validation
- Ensured accessibility: password toggle is keyboard accessible, help dialogs properly labeled
- Comprehensive end-to-end testing confirms all features working correctly

**November 17, 2025 (Previous)**:
- Fixed critical integration bugs: JSON parsing in apiRequest calls and query parameter handling for monthly filtering
- Implemented default admin user (username: "admin", password: "admin") initialized on server startup
- All core functionality tested and passing: user flows, admin flows, inline editing, month navigation, and user management

## Environment Configuration

**Current Setup**: In-memory storage (no database required)

**Environment Variables**:
- `SESSION_SECRET`: Session encryption key (optional, has default)
- `NODE_ENV`: 'development' or 'production'

**Future Migration**: Schema designed for easy PostgreSQL migration using Drizzle ORM when persistence is needed