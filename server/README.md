# 🚀 Express TypeScript Dreams Cafe Server

### Production-Ready Backend Boilerplate

High-performance API architecture with strict type safety, automated workflows, and domain-driven design.

---

## 📋 Table of Contents

- [Tech Stack](#-tech-stack)
- [Features](#-features)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Available Scripts](#-available-scripts)
- [Environment Configuration](#-environment-configuration)
- [Security Workflow](#-security-workflow)
- [API Response Standard](#-api-response-standard)
- [Contributing](#-contributing)

---

## 🛠 Tech Stack

| Category     | Technology                             | Purpose                                      |
| ------------ | -------------------------------------- | -------------------------------------------- |
| Runtime      | Node.js v20+                           | JavaScript runtime environment               |
| Language     | TypeScript v5.0+                       | Type-safe JavaScript superset                |
| Framework    | Express.js v5                          | Web application framework                    |
| ORM          | Prisma v7.x                            | Type-safe database access (PostgreSQL)       |
| Validation   | Zod                                    | Schema validation & type inference           |
| Documentation| OpenAPI/Swagger                        | API documentation generator                  |
| Linting      | Biome v2.4+                            | Fast, unified linter and formatter           |
| Build        | tsup                                   | TypeScript bundler (esbuild-based)           |
| Security     | JWT, bcrypt, Helmet, Rate-Limiting     | Authentication & authorization               |
| File Upload  | Multer                                 | Multipart form data handling                 |
| Cloud Storage| Cloudinary                             | Image/video upload and transformation        |
| Email        | Nodemailer                             | SMTP email delivery                          |
| Git Hooks    | Husky, lint-staged, Commitlint         | Pre-commit quality enforcement               |
| Logging      | Pino & Winston                         | High-performance structured logging          |

---

## ✨ Features

### 🔐 Advanced Authentication System

#### Dual Token Architecture

- **Access Tokens:** Short-lived JWTs (15 minutes) for API authorization
- **Refresh Tokens:** Long-lived rotating tokens (7 days) stored in database

#### Session Security

- Automatic token revocation on IP address or User-Agent changes
- Auth version tracking for forced logout functionality

#### Role-Based Access Control (RBAC)

- Granular permission system supporting `ADMIN`, `USER`, and custom roles
- Middleware-based route protection

### 🏗 Architecture & Developer Experience

#### Domain-Driven Design (DDD)

- Feature-based module organization (`src/api/user/`, `src/api/healthCheck/`)
- Clear separation of concerns with Controller/Service/Repository pattern

#### Type Safety

- Extended Express `Request` interface with global user context
- Zod schemas for runtime validation and OpenAPI generation

#### Automated Quality Assurance

- Pre-commit hooks prevent non-compliant code from entering version control
- Conventional Commits enforcement for semantic versioning

---

## 🏛 Architecture

```
Client Request
    ↓
Express Middleware (Helmet, CORS, Rate Limiting)
    ↓
JWT Verification (verifyJWT)
    ↓
Role Authorization (verifyRole)
    ↓
Route Controller
    ↓
Service Layer (Business Logic)
    ↓
Repository Layer (Prisma Client)
    ↓
PostgreSQL Database
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v20 or higher
- PostgreSQL 14+ (local or cloud instance)
- npm v9+ or pnpm v8+

### 1. Installation

```bash
# Clone the repository
git clone <repository-url>
cd server_template

# Install dependencies
npm install
```

### 2. Environment Configuration

Create a `.env` file from the provided template:

```bash
cp .env.template .env
```

#### Required Environment Variables

```env
# Application
NODE_ENV="development"              # Options: 'development', 'production'
PORT="3000"                         # Server port
HOST="localhost"                    # Server hostname
BASE_URL="http://localhost:3000"    # Base URL for API

# CORS
CORS_ORIGIN="http://localhost:3000" # Allowed CORS origin (use comma-separated values for multiple origins)

# Rate Limiting
COMMON_RATE_LIMIT_WINDOW_MS="1000"      # General rate limit window (ms)
COMMON_RATE_LIMIT_MAX_REQUESTS="20"     # Max requests per window
AUTH_RATE_LIMIT_WINDOW_MS="300000"      # Auth rate limit window (5 minutes in ms)
AUTH_RATE_LIMIT_MAX_REQUESTS="5"        # Max auth attempts per window

# JWT Configuration
ACCESS_TOKEN_SECRET="your-access-secret-min-32-chars"
REFRESH_TOKEN_SECRET="your-refresh-secret-min-32-chars"
ACCESS_TOKEN_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"

# Database
DATABASE_URL="postgresql://user:password@host:port/database?sslmode=require"

# Cloudinary (File Uploads)
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"

# Email (SMTP)
EMAIL="your-email@example.com"
EMAIL_PASSWORD="your-app-specific-password"
```

> ⚠️ **Security Warning:** Never commit `.env` files to version control. The `.env.template` should contain placeholder values only.

### 3. Database Setup

```bash
# Generate Prisma Client
npm run db:generate

# Run migrations
npm run db:migrate

# (Optional) Seed database
npx prisma db seed
```

### 4. Development Server

```bash
# Start with hot-reload
npm run dev
```

The server will start at `http://localhost:3000`.

---

## 📂 Project Structure

```
├── src/
│   ├── api/                          # Domain-specific feature modules
│   │   ├── healthCheck/              # System health monitoring
│   │   │   ├── healthCheckController.ts
│   │   │   ├── healthCheckModel.ts
│   │   │   ├── healthCheckRepository.ts
│   │   │   ├── healthCheckRouter.ts
│   │   │   └── healthCheckService.ts
│   │   └── user/                     # User management domain
│   │       ├── userController.ts
│   │       ├── userModel.ts
│   │       ├── userRepository.ts
│   │       ├── userRouter.ts
│   │       └── userService.ts
│   ├── api-docs/                     # OpenAPI/Swagger documentation
│   │   ├── openAPIDocumentGenerator.ts
│   │   ├── openAPIResponseBuilders.ts
│   │   └── openAPIRouter.ts
│   ├── common/                       # Shared cross-cutting concerns
│   │   ├── lib/                      # Database client configuration
│   │   │   └── prisma.ts
│   │   ├── middleware/               # Express middleware
│   │   │   ├── authRateLimiter.ts
│   │   │   ├── errorHandler.ts
│   │   │   ├── multer.ts
│   │   │   ├── rateLimiter.ts
│   │   │   ├── verifyJWT.ts
│   │   │   └── verifyRole.ts
│   │   ├── services/                 # Infrastructure services
│   │   │   └── emailService.ts
│   │   └── utils/                    # Utility functions
│   │       ├── customError.ts
│   │       ├── envConfig.ts
│   │       ├── httpHandler.ts
│   │       ├── logger.ts
│   │       └── serviceResponse.ts
│   ├── generated/                    # Auto-generated artifacts
│   │   └── prisma/                   # Prisma Client output
│   │       ├── browser.ts
│   │       ├── client.ts
│   │       ├── commonInputTypes.ts
│   │       ├── enums.ts
│   │       ├── internal/
│   │       └── models/
│   ├── prisma/                       # Database schema & migrations
│   │   ├── migrations/
│   │   │   ├── 20260305081203_init/
│   │   │   ├── 20260305083021_ready/
│   │   │   ├── 20260307062728_user_model/
│   │   │   ├── 20260307063742_refreshtoken/
│   │   │   ├── 20260307104737_authversion/
│   │   │   └── migration_lock.toml
│   │   └── schema.prisma
│   ├── index.ts                      # Application entry point
│   └── server.ts                     # Server configuration
├── .husky/                           # Git hooks configuration
│   ├── commit-msg
│   └── pre-commit
├── logs/                             # Application logs
├── dist/                             # Compiled output (generated)
├── .env                              # Environment variables (gitignored)
├── .env.template                     # Environment template
├── .gitignore
├── biome.json                        # Biome configuration
├── commitlint.config.js              # Commitlint configuration
├── package.json
├── prisma.config.ts                  # Prisma configuration
├── tsconfig.json                     # TypeScript configuration
└── tsup.config.ts                    # Build configuration
```

---

## 📜 Available Scripts

| Script        | Command                                              | Description                          |
| ------------- | ---------------------------------------------------- | ------------------------------------ |
| `dev`         | `tsup --watch --onSuccess "node dist/index.js"`      | Development server with hot-reload   |
| `build`       | `tsup`                                               | Production build (optimized, minified)|
| `start`       | `node dist/index.js`                                 | Production server execution          |
| `lint`        | `biome check .`                                      | Static code analysis                 |
| `format`      | `biome format --write .`                             | Code formatting                      |
| `check`       | `biome check --write .`                              | Lint and format with auto-fix        |
| `db:generate` | `prisma generate`                                    | Regenerate Prisma Client             |
| `db:migrate`  | `prisma migrate dev`                                 | Create and apply migrations          |
| `db:deploy`   | `prisma migrate deploy`                              | Deploy migrations (production)       |
| `db:studio`   | `prisma studio`                                      | Visual database management           |
| `prepare`     | `husky`                                              | Install Git hooks                    |

---

## 🔧 Environment Configuration

### Critical Configuration Notes

- **CORS Origin:** Must use correct format `http://localhost:3000` (colon, not slash)
- **Rate Limiting:** Auth rate limiting window should be in milliseconds (e.g., `300000` for 5 minutes)
- **JWT Secrets:** Minimum 32 characters recommended for security
- **Database SSL:** Required for cloud providers (Aiven, Neon, etc.)

### Database URL Format

```env
# Local Development
DATABASE_URL="postgresql://user:password@localhost:5432/mydb"

# Production (Aiven, Neon, AWS RDS)
DATABASE_URL="postgresql://user:password@host:port/db?sslmode=require&connection_limit=10"
```

---

## 🛡 Security Workflow

### Pre-commit Hook

Runs automatically on `git commit`:

- **Biome Check:** Lints and formats staged files
- **Type Check:** Validates TypeScript types

### Commit-msg Hook

Enforces [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`

---

## 📑 API Response Standard

### Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { },
  "statusCode": 200
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error description",
  "error": { },
  "statusCode": 400
}
```

---

## 🤝 Contributing

- **Code Quality:** All code must pass `npm run check`
- **Commits:** Follow [Conventional Commits](https://www.conventionalcommits.org/) specification
- **Migrations:** Use descriptive names: `npx prisma migrate dev --name add_user_fields`
- **Security:** Never commit secrets or credentials

---

## 🚨 Security Checklist

- [ ] Rotate exposed credentials in `.env` immediately
- [ ] Add `.env` to `.gitignore`
- [ ] Use strong JWT secrets (32+ characters)
- [ ] Enable SSL for database connections in production
- [ ] Configure rate limiting appropriately for your use case
- [ ] Use app-specific passwords for email (not account passwords)

---

## 📝 License

ISC