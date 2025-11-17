# Work Hours CRM - Time Tracking System

## Overview

A comprehensive CRM work hours tracking system with distinct user and admin roles. Users track daily work hours (supporting decimal values, max 12 hours per day) with a monthly table view, inline editing, and month navigation. System includes email field for non-admin users with format validation, uniqueness check, and password recovery functionality. Admins view all users with emails, access detailed user reports, and manage user credentials (username/email/password changes) with admin password confirmation.

Built as a full-stack web application with React frontend and Express backend, using PostgreSQL database for persistent data storage. Features Material Design + Linear-inspired UI following design_guidelines.md specifications.

**Default Admin Account**:
- Username: `admin`
- Password: `admin`
- Email: `null`
- Created automatically on server startup

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript using Vite as the build tool

**Routing**: Wouter for client-side routing with path-based navigation (`/`, `/login`, `/forgot-password`, `/reset-password`, `/admin`, `/admin/users/:id`)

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
- Password recovery endpoints (`/api/auth/forgot-password`, `/api/auth/reset-password`)
- Auth middleware (`requireAuth`) protects all resource endpoints
- Current user endpoint (`/api/auth/me`) for session validation
- Logout endpoint (`/api/auth/logout`)

**Data Layer**: Storage abstraction pattern with `IStorage` interface
- **Current implementation**: PostgreSQL database (`DBStorage`) using Drizzle ORM for persistent data storage
- Default admin user created automatically on startup
- Data persists across server restarts
- Alternative in-memory storage (`MemStorage`) available for testing/development

**API Endpoints**:

Authentication:
- `POST /api/auth/register` - Register new user with { username, password, email } (role defaults to "user", email required for non-admin)
- `POST /api/auth/login` - Login with { username, password }
- `POST /api/auth/logout` - Logout and destroy session
- `GET /api/auth/me` - Get current logged-in user
- `POST /api/auth/forgot-password` - Request password reset with { email }
- `POST /api/auth/reset-password` - Reset password with { token, newPassword }

User Work Hours:
- `GET /api/hours?month=YYYY-MM-DD` - Get current user's work hours for specified month
- `POST /api/hours` - Create work hour entry with { userId, date, hours, comment }
- `PATCH /api/hours/:id` - Update work hour entry with { hours, comment }

Admin User Management:
- `GET /api/admin/users` - Get all non-admin users with monthly hours sum and emails
- `GET /api/admin/users/:id` - Get specific user details
- `GET /api/admin/users/:id/hours?month=YYYY-MM-DD` - Get user's work hours for month
- `PATCH /api/admin/users/username` - Update username with { userId, newUsername, adminPassword }
- `PATCH /api/admin/users/email` - Update email with { userId, newEmail, adminPassword }
- `PATCH /api/admin/users/password` - Update password with { userId, newPassword, adminPassword }
- `DELETE /api/admin/users` - Delete user with { userId, adminPassword } in body

**Logging**: Custom request/response logging middleware with duration tracking for API endpoints

### Database Schema (Drizzle ORM)

**ORM**: Drizzle ORM with PostgreSQL dialect

**Schema Design**:

1. **Users**:
   - `id`: String UUID (auto-generated)
   - `username`: Unique string (minimum 3 characters, Latin letters/numbers/underscore only)
   - `password`: **Plaintext string** (per requirements - admin must view/manage passwords)
   - `email`: Nullable string (unique when not null, required for non-admin users during registration)
   - `role`: 'user' | 'admin' (default: 'user')

2. **Work Hours**:
   - `id`: String UUID (auto-generated)
   - `userId`: Foreign key to users
   - `date`: ISO date string (YYYY-MM-DD)
   - `hours`: Number (maximum 12 hours per day, supports decimal values via z.coerce.number())
   - `comment`: String (notes/description)

3. **Password Reset Tokens**:
   - `id`: String UUID (auto-generated)
   - `userId`: Foreign key to users
   - `token`: String UUID (unique reset token)
   - `expiresAt`: ISO timestamp (1 hour from creation)
   - `createdAt`: ISO timestamp

**Schema Validation**: Drizzle-Zod for runtime validation of insert/update operations

**Migration Strategy**: Drizzle Kit for schema migrations stored in `/migrations` directory

### Authentication & Authorization

**Authentication Method**: Username and password with session cookies

**Role-Based Access Control**:
- Two roles: 'user' and 'admin'
- Users can only access their own work hours
- Users can reset their password via email if they have an email address on file
- Admins can view all users with emails and their work hours
- Admins can modify any user's username, email, password, or delete accounts (requires admin password confirmation)
- Admin accounts cannot use password recovery (admin password reset must be done manually)

**Security Notes**:
- **Plaintext passwords**: Stored as plaintext per requirements (admin dashboard displays user passwords)
- **Password recovery**: Time-limited reset tokens (1 hour expiration), single-use, stored in database
- **Email validation**: Format validation, uniqueness check on registration and admin updates
- Session secrets: Configurable via `SESSION_SECRET` environment variable
- Admin operations: Require admin password confirmation for username/email/password changes and user deletion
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
- **Added admin sorting functionality**: User Management page now supports sorting by monthly hours
  - Click "Monthly Hours" column header to toggle between ascending/descending order
  - Visual indicators (ArrowUpDown, ArrowUp, ArrowDown icons) show current sort state
- **Added admin work hours editing**: Admins can now edit any user's work hours entries
  - New API endpoint: PATCH /api/admin/hours/:id with requireAdmin middleware
  - MonthlyHoursTable on admin user detail page now editable (isEditable={true})
  - Inline editing with save/cancel controls
  - Success/error toast notifications for edit operations
- Comprehensive end-to-end testing confirms sorting and editing work correctly
- All changes follow existing code patterns and security requirements

**November 17, 2025 (Earlier)**:
- **Fixed login error handling**: Added try-catch wrapper in handleLogin to prevent unhandled promise rejections when login fails
- **Enhanced admin monitoring**: Added MonthlySummary and HoursChart components to admin user detail page
  - Admins now see total hours, average per day, and progress percentage for each user
  - Daily hours chart with 6-hour baseline norm visualization using Recharts
  - Components fully reused from user dashboard for consistency
- Toast notifications properly display login errors without console warnings

**November 17, 2025 (Earlier)**:
- Migrated from in-memory storage to PostgreSQL database with successful schema migration
- Added email field to users table (nullable, required for non-admin users during registration)
- Implemented comprehensive email validation: format check (regex), uniqueness verification on both client and server
- Created password recovery system: passwordResetTokens table, token generation/validation logic
- Built password recovery UI: forgot-password page and reset-password page with proper routing
- Added API endpoints: /api/auth/forgot-password and /api/auth/reset-password
- Updated registration form to include conditional email field with validation
- Replaced MemStorage with DBStorage class using Drizzle ORM for persistent data storage
- Updated admin dashboard to display user emails in users table
- Added admin functionality to edit user emails with admin password confirmation
- **Note**: Password reset emails currently logged to console in development (email service integration pending)

**November 17, 2025 (Previous)**:
- Enhanced user experience with password visibility toggles (PasswordInput component with eye/eye-off icons)
- Integrated custom logo branding (attached_assets/582d39e3-202c-43b1-8c57-e1d14c326078_1763370494082.jfif) on all pages
- Added contextual help dialog (HelpDialog component) accessible from all pages via top-right help icon
- Implemented copyright footer with link to https://t.me/Dumspiro44 on all pages
- Updated validation rules: username minimum 3 characters (Latin letters/numbers/underscore only), work hours maximum 12 per day
- Changed hours field to support decimal values with z.coerce.number() for consistent validation
- Ensured accessibility: password toggle is keyboard accessible, help dialogs properly labeled
- Fixed critical integration bugs: JSON parsing in apiRequest calls and query parameter handling for monthly filtering
- Implemented default admin user (username: "admin", password: "admin", email: null) initialized on server startup

## Environment Configuration

**Current Setup**: PostgreSQL database for persistent storage

**Environment Variables**:
- `DATABASE_URL`: PostgreSQL connection string (required for database connectivity)
- `SESSION_SECRET`: Session encryption key (optional, has default)
- `NODE_ENV`: 'development' or 'production'
- `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`: Individual PostgreSQL connection parameters (auto-configured by Replit)

**Database Management**:
- Schema migrations: `npm run db:push` (or `npm run db:push --force` for data-loss scenarios)
- Never manually write SQL migrations - use Drizzle Kit for schema synchronization

**Email Integration** (Pending):
- Password reset emails currently logged to console in development
- Production deployment requires email service integration (SendGrid, Resend, or similar)
- Reset links automatically use application URL from environment