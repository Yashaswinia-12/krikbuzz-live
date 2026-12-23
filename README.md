# KRIKBUZZ LIVE 🏏
### The Cricket Experience

KRIKBUZZ LIVE is a full-stack cricket platform that brings fans closer to live cricket through match updates, ball-by-ball commentary, predictions, leaderboards, fan chat, and AI-powered match insights.

## Features

- **Authentication:** User signup, login, JWT authentication, and role-based access.
- **Live Matches:** Match information, live scores, scorecards, and ball-by-ball updates.
- **WebSocket Updates:** Real-time ball broadcasting and sequence-based reconnect replay.
- **Predictions:** Submit match predictions and store them persistently.
- **Leaderboard:** Match-wise rankings based on recorded prediction points.
- **Fan Chat:** Match-related fan discussions.
- **AI Match Assistant:** AI-powered cricket questions and match insights.
- **Admin Panel:** Match management and simulation controls.
- **Responsive Interface:** React-based interface for different screen sizes.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Java, Spring Boot |
| Database | PostgreSQL |
| ORM | Spring Data JPA, Hibernate |
| Authentication | Spring Security, JWT |
| Real-time communication | WebSocket |
| AI integration | Google Gemini API |
| API testing | Postman |
| Frontend deployment | Vercel |
| Backend deployment | To be configured |

## Project Structure

```text
krikbuzz-live/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/placement/backend/
│   │   │   └── resources/
│   │   └── test/
│   ├── .env.example
│   └── pom.xml
│
├── .gitignore
├── ARCHITECTURE.md
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- Java 17 or compatible JDK
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Yashaswinia-12/krikbuzz-live.git
cd krikbuzz-live
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Configure the environment variables using `backend/.env.example` as a reference.

Required variables:

```env
DB_URL=jdbc:postgresql://localhost:5432/krikbuzz_live
DB_USERNAME=your_database_username
DB_PASSWORD=your_database_password
JWT_SECRET=your_long_random_secret
FRONTEND_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
```

Create the PostgreSQL database named `krikbuzz_live`.

Set these variables in your terminal or IDE run configuration, then start the backend.

**Windows:**

```powershell
.\mvnw.cmd spring-boot:run
```

The backend uses port `8081` by default.

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env` file based on `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:8081/api
```

Start the frontend:

```bash
npm run dev
```

The Vite development server normally runs at:

```text
http://localhost:5173
```

## WebSocket Connection

The backend exposes the WebSocket endpoint:

```text
ws://localhost:8081/ws?matchId=1&since=0
```

- `matchId` identifies the match.
- `since` specifies the last received ball sequence number.
- The server sends missed ball events in sequence order after connection.

For production, use `wss://` with the deployed backend URL.

## API Endpoints

Base URL: `/api`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/signup` | Register a user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/health` | Health check |
| GET | `/matches` | List matches |
| GET | `/matches/live` | Get live matches |
| GET | `/matches/{id}` | Get match details |
| POST | `/matches` | Create a match |
| PUT | `/matches/{id}` | Update a match |
| DELETE | `/matches/{id}` | Delete a match |
| GET | `/matches/{id}/scorecard` | Get scorecard |
| GET | `/matches/{id}/balls` | Get ball records |
| POST | `/matches/{id}/balls` | Add a ball |
| POST | `/matches/{id}/simulate` | Simulate a match |
| POST | `/matches/{matchId}/predictions` | Submit a prediction |
| GET | `/matches/{matchId}/leaderboard` | Get leaderboard |
| POST | `/matches/{matchId}/chat` | Send chat message |
| GET | `/matches/{matchId}/chat` | Retrieve chat messages |
| POST | `/matches/{matchId}/ask` | Ask the AI assistant |

Authentication and authorization apply to protected endpoints.

## Build and Test

**Frontend production build:**

```bash
cd frontend
npm run build
```

**Backend build and tests (Windows):**

```powershell
cd backend
.\mvnw.cmd clean package
```

## Configuration and Security

- Sensitive credentials are supplied through environment variables.
- `.env` files are excluded from Git.
- `.env.example` contains configuration placeholders only.
- JWT is used for authenticated API access.
- Configure the production frontend origin in `FRONTEND_URL`.
- Never commit API keys, passwords, or private tokens.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the application architecture, backend components, and database relationships.

## Demo Login Credentials

The following accounts are provided for project evaluation.

| Role | Name | Email | Password |
|---|---|---|---|
| ADMIN | Cricket Demo Admin | krikbuzz.demo@gmail.com | Cricket123 |
| FAN | Yashu | yashu@gmail.com | yashu..... |

### Account Access

- **ADMIN:** Access to the Cricket Control Center, match management, and administrative controls.
- **FAN:** Access to live matches, predictions, leaderboard, and fan chat.

These accounts demonstrate role-based authentication and access control.

## AI Tools and Development

AI-assisted development tools were used during the development process for coding assistance, debugging, and improving the application.

## Project Status

KRIKBUZZ LIVE is developed as a full-stack cricket application with authentication, match management, real-time updates, predictions, leaderboard, fan chat, and AI-powered match assistance.

## License

This project is developed for educational and demonstration purposes.
