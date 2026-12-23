\# KRIKBUZZ LIVE – System Architecture



\## 1. Overview



KRIKBUZZ LIVE is a full-stack cricket application built using React, Spring Boot, and PostgreSQL.



The application provides user authentication, live match information, ball-by-ball updates, predictions, leaderboards, fan chat, AI-powered cricket assistance, and administrative controls.



\## 2. Technology Architecture



| Layer | Technology | Responsibility |

|---|---|---|

| Presentation | React, Vite, JavaScript, CSS | User interface and interaction |

| API Layer | Spring Boot REST Controllers | Handle HTTP requests |

| Business Logic | Java Services | Application rules and processing |

| Persistence | Spring Data JPA, Hibernate | Database operations |

| Database | PostgreSQL | Store application data |

| Security | Spring Security, JWT | Authentication and authorization |

| Real-time | WebSocket | Live ball-by-ball broadcasting |

| AI Integration | Google Gemini API | Cricket commentary and question answering |



\## 3. High-Level Architecture



```mermaid

flowchart TD

&#x20;   A\[User / Browser] --> B\[React Frontend]

&#x20;   B --> C\[Spring Boot REST API]

&#x20;   B <-->|WebSocket| D\[WebSocket Handler]

&#x20;   C --> E\[Security and JWT]

&#x20;   E --> F\[Controllers]

&#x20;   F --> G\[Service Layer]

&#x20;   G --> H\[Spring Data JPA]

&#x20;   H --> I\[(PostgreSQL)]

&#x20;   G --> J\[Gemini AI Service]

&#x20;   J --> K\[Google Gemini API]

&#x20;   G --> D

&#x20;   D --> B

```



\## 4. Frontend Architecture



The frontend is developed using React and Vite.



Main responsibilities:



\- Display match information and scorecards.

\- Provide login and signup interfaces.

\- Display live match updates.

\- Allow users to submit predictions.

\- Display leaderboard information.

\- Support fan chat and AI match assistance.

\- Provide administrative interfaces for authorized users.



The frontend communicates with the backend through REST API requests and WebSocket connections.



\## 5. Backend Architecture



The backend follows a layered architecture.



\### Controllers



Controllers receive HTTP requests, validate request data, and invoke appropriate services.



Main controllers include:



\- AuthController

\- MatchController

\- ScoreController

\- SimulationController

\- PredictionController

\- LeaderboardController

\- ChatController

\- AIController

\- HealthController



\### Services



The service layer contains application logic.



Main services include:



\- AuthService

\- MatchService

\- ScoreService

\- SimulationService

\- PredictionService

\- LeaderboardService

\- ChatService

\- AIService



\### Repositories



Spring Data JPA repositories provide database access for application entities.



Examples include:



\- UserRepository

\- MatchRepository

\- BallRepository

\- PredictionRepository

\- ChatMessageRepository

\- CommentaryRepository



\## 6. Database Design



PostgreSQL is used for persistent application data.



Main entities:



| Entity | Responsibility |

|---|---|

| User | Stores user information and roles |

| Match | Stores cricket match details |

| Ball | Stores individual ball events |

| Prediction | Stores user predictions and points |

| ChatMessage | Stores match-related chat messages |

| Commentary | Stores generated match commentary |



\### Entity Relationships



```mermaid

erDiagram

&#x20;   USER ||--o| PREDICTION : submits

&#x20;   MATCH ||--o{ BALL : contains

&#x20;   MATCH ||--o{ PREDICTION : receives

&#x20;   MATCH ||--o{ CHAT\_MESSAGE : contains

&#x20;   MATCH ||--o{ COMMENTARY : generates

&#x20;   USER ||--o{ CHAT\_MESSAGE : sends



&#x20;   USER {

&#x20;       Long id PK

&#x20;       String name

&#x20;       String email

&#x20;       String password

&#x20;       String role

&#x20;   }



&#x20;   MATCH {

&#x20;       Long id PK

&#x20;   }



&#x20;   BALL {

&#x20;       Long id PK

&#x20;       Long match\_id FK

&#x20;       Long seq

&#x20;       Integer innings

&#x20;       Integer runs

&#x20;       Integer wickets

&#x20;   }



&#x20;   PREDICTION {

&#x20;       Long id PK

&#x20;       Long user\_id FK

&#x20;       Long match\_id FK

&#x20;       Integer innings

&#x20;       Integer over\_number

&#x20;       String bucket

&#x20;       Integer points

&#x20;       Boolean settled

&#x20;   }



&#x20;   CHAT\_MESSAGE {

&#x20;       Long id PK

&#x20;       Long user\_id FK

&#x20;       Long match\_id FK

&#x20;   }



&#x20;   COMMENTARY {

&#x20;       Long id PK

&#x20;       Long match\_id FK

&#x20;   }

```



\## 7. Authentication and Authorization



\- Users register and log in through authentication endpoints.

\- Passwords are stored using BCrypt hashing.

\- Successful login provides a JWT token.

\- The frontend sends the token with protected API requests.

\- Spring Security validates authenticated requests.

\- Role-based authorization restricts administrative operations to ADMIN users.

\- FAN users access regular cricket features.



\## 8. Real-Time Communication



The application uses WebSocket communication for live ball updates.



Connection endpoint:



`/ws?matchId={matchId}\&since={sequenceNumber}`



Workflow:



1\. The client connects to the WebSocket endpoint.

2\. The server identifies the requested match.

3\. The server replays missed ball events after the supplied sequence number.

4\. New ball events are broadcast to connected clients.

5\. The client receives updates without repeatedly refreshing the page.



\## 9. AI Integration



The application integrates Google Gemini API through backend AI services.



AI-related functionality includes:



\- Ball-by-ball commentary generation.

\- Cricket-related question answering.

\- Match information-based responses.



AI requests are processed through the backend rather than exposing the API key in the frontend.



\## 10. Security Considerations



\- JWT-based authentication.

\- BCrypt password hashing.

\- Role-based access control.

\- Environment variables for sensitive configuration.

\- Protected administrative endpoints.

\- Server-side request validation.



\## 11. Design Decisions



\- \*\*React:\*\* Provides reusable UI components and a responsive user experience.

\- \*\*Spring Boot:\*\* Supports structured REST APIs and backend business logic.

\- \*\*PostgreSQL:\*\* Provides relational persistence for matches, users, and predictions.

\- \*\*WebSocket:\*\* Supports real-time match updates.

\- \*\*JWT:\*\* Enables stateless authentication.

\- \*\*Gemini API:\*\* Provides AI-assisted cricket insights.



\## 12. Future Improvements



\- Redis Pub/Sub for scalable real-time broadcasting.

\- Improved prediction settlement and scoring.

\- Push notifications for match events.

\- Progressive Web App support.

\- Enhanced monitoring and automated testing.



\---



\*\*Project:\*\* KRIKBUZZ LIVE  

\*\*Challenge:\*\* AccioJob India AI Open – Round 2  

\*\*Architecture:\*\* React + Spring Boot + PostgreSQL

