# J&GPursuits

**A full-stack application for organizing and tracking job applications and freelance opportunities.**

J&GPursuits helps users manage the opportunities they pursue, monitor application progress, organize jobs and gigs, keep track of important reminders, and understand their progress through a centralized dashboard and analytics.

The project evolved from a frontend-only job application tracker into a full-stack application with authentication, persistent data, account management, and automated backend processes.

---

## Features

### Authentication and account security
- User registration and email verification.
- Login, logout, and session restoration.
- Access-token refresh and protected routes.
- Forgot-password and password-reset flows.
- Change password.
- Update account name.
- Request and verify email address changes.
- View active sessions and revoke individual or all sessions.
- Account deletion.

### Opportunity management
- Create, view, update, and delete opportunities.
- Track both **jobs** and **freelance gigs**.
- Manage application statuses and opportunity details.
- Organize opportunities using categories.
- Search, filter, sort, and paginate opportunity records.
- View individual opportunity details.
- Export opportunity records as CSV.

### Dashboard and analytics
- Centralized overview of tracked opportunities.
- Summary statistics and performance metrics.
- Separate job and gig performance insights.
- Visual analytics and charts.

### Reminders
- Set reminders for important opportunity-related activities.
- View upcoming reminders.
- Automated reminder processing through a backend scheduler.
- Email notifications for reminders.

### Category management
- Create, update, and delete categories.
- Organize job and gig categories independently.

### Responsive interface
- Mobile-first application experience.
- Adaptive navigation for desktop and mobile.
- Reusable UI components and modal system.
- Loading, error, and empty states.
- Page transitions and subtle interface animations.

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | UI development |
| TypeScript | Static typing |
| Vite | Development server and build tooling |
| Tailwind CSS 4 | Styling |
| React Router | Client-side routing |
| TanStack Query | Server-state management |
| Axios | HTTP requests |
| React Hook Form | Form management |
| Zod | Schema validation |
| Recharts | Data visualization |
| Motion | Animations |
| Tabler Icons | Interface icons |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| TypeScript | Static typing |
| Express 5 | REST API |
| MongoDB | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Zod | Request and environment validation |
| Resend API | Transactional email delivery |
| Helmet | HTTP security headers |
| express-rate-limit | Request rate limiting |

### Development and automation
- Git and GitHub for version control.
- GitHub Actions for continuous integration.
- Node.js and npm for dependency management.
- MongoDB Memory Server for isolated backend tests.

---

## Project Structure

```text
J-G-Pursuits/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── backend/
│   ├── config/          # Database and environment configuration
│   ├── controllers/     # Request handlers
│   ├── errors/          # Custom error handling
│   ├── middleware/     # Authentication, validation and security
│   ├── model/           # Mongoose models
│   ├── routes/          # API route definitions
│   ├── services/        # Application services and scheduled tasks
│   ├── tests/           # Backend tests
│   ├── types/            # Shared backend types
│   ├── utils/            # Utility functions
│   ├── validators/      # Request validation schemas
│   ├── server.ts
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/          # Shared application components and layouts
│   │   ├── features/     # Feature-based application modules
│   │   ├── services/     # API client configuration
│   │   ├── assets/
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
│
└── README.md
```

---

## Application Architecture

J&GPursuits uses a feature-oriented frontend structure and a modular Express backend.

### Frontend

The frontend separates application features into dedicated modules:

- `auth` — authentication, account access, and session handling.
- `dashboard` — overview and summary information.
- `opportunities` — job and gig management, including reminders.
- `categories` — opportunity categorization.
- `analytics` — performance metrics and visualizations.
- `settings` — account information and security settings.

TanStack Query manages server state, while Axios provides a centralized API client with authentication and token-refresh handling.

### Backend

The backend separates responsibilities across routes, controllers, models, middleware, validators, and services.

- Routes define API endpoints.
- Controllers handle incoming requests and responses.
- Models define database structures.
- Middleware handles authentication, validation, and error processing.
- Validators enforce request data requirements.
- Services handle reusable application logic, including scheduled reminders.

This separation keeps business logic organized and makes individual features easier to maintain and test.

---

## Authentication Approach

The application uses a short-lived access token and a refresh-token-based session flow.

The access token is maintained in frontend memory and attached to protected API requests through the centralized Axios client.

When an access token expires, the client attempts to obtain a new one using the refresh session. Concurrent refresh requests are coordinated to avoid unnecessary token rotation conflicts.

Protected backend routes verify the user's identity before allowing access to account-specific resources.

---

## Getting Started

### Prerequisites

Install the following:

- Node.js 24 or a compatible supported version.
- npm.
- MongoDB database (local or MongoDB Atlas).
- Resend account and API key.
- A verified sending domain in Resend.

### 1. Clone the repository

```bash
git clone https://github.com/ladosky1/J-G-Pursuits.git

cd J-G-Pursuits
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory.

Configure the required environment variables:

```env
MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret
AUTH_CODE_SECRET=your_auth_code_secret

CLIENT_URL=http://localhost:5173

RESEND_API_KEY=re_your_resend_api_key
EMAIL_FROM=your_sender_email

PORT=5000
NODE_ENV=development
APP_TIME_ZONE=UTC
```
The backend uses the Resend API over HTTPS for transactional emails,
including email verification, password resets, email changes, and reminders.

Configure `EMAIL_FROM` with an address belonging to a domain verified
in your Resend account.

Never commit your actual `.env` file or expose API keys and secrets.

Use real credentials in your local environment. Never commit `.env` files or expose secrets in source control.

Start the backend development server:

```bash
npm run dev
```

The backend runs on port `5000` by default.

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

Vite will display the local development URL in your terminal.

---

## Available Scripts

### Backend

Run these commands from the `backend` directory.

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Compile TypeScript |
| `npm run typecheck` | Run TypeScript checks |
| `npm test` | Build and execute backend tests |
| `npm start` | Start the compiled server |

### Frontend

Run these commands from the `frontend` directory.

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run typecheck` | Run TypeScript checks |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build locally |

---

## API Overview

The backend exposes the following API route groups:

| Base path | Responsibility |
|---|---|
| `/api/auth` | Authentication, account management, and sessions |
| `/api/opportunities` | Opportunity management, dashboard data, reminders, and CSV export |
| `/api/categories` | Category management |
| `/api/health` | Application health checks |

Protected endpoints require valid authentication.

---

## Testing

Backend tests use Node.js's built-in test runner and MongoDB Memory Server.

Run the backend test suite:

```bash
cd backend
npm test
```

Frontend quality checks:

```bash
cd frontend

npm run typecheck
npm run lint
npm run build
```

---

## Continuous Integration

The repository uses **GitHub Actions** to automatically validate changes.

The CI workflow is defined in:

```text
.github/workflows/ci.yml
```

It runs when code is pushed to `main` or `feat/opportunity-tracker-foundation`, and when a pull request targets `main`.

The workflow contains two independent jobs:

**Backend checks**
- Install dependencies using `npm ci`.
- Run TypeScript type checking.
- Build and execute backend tests.

**Frontend checks**
- Install dependencies using `npm ci`.
- Run TypeScript type checking.
- Run ESLint.
- Build the frontend.

A successful workflow confirms that these automated checks passed for the commit being tested.

---

## Engineering Considerations

Some of the engineering decisions I explored during development include:

- Separating frontend features and backend responsibilities.
- Centralizing API communication and authentication handling.
- Validating incoming requests and environment configuration.
- Isolating user-specific records.
- Coordinating refresh requests to protect session integrity.
- Testing backend behavior independently of a production database.
- Automating quality checks before changes are merged.

---

## Project Status

J&GPursuits has progressed from an initial frontend prototype to a full-stack application with authentication, opportunity management, reminders, analytics, account settings, backend tests, and automated CI checks.

Deployment and production configuration are handled separately from local development.

---

## Repository

[GitHub — J&GPursuits](https://github.com/ladosky1/J-G-Pursuits)