# EventHub — Event Management & Ticket Booking System

A clean, full-stack web application designed for managing events, publishing verified listings, and booking tickets with database concurrency control and role-based access control (RBAC).

Built as a beginner-friendly, monolithic application that is easy to understand, maintain, test, and demonstrate in technical interviews.

---

## 🌟 Key Features

### 1. Role-Based Access Control (RBAC)
- **ADMIN**:
  - View platform-wide statistics (users, events, bookings).
  - Review, approve, or reject event submissions.
  - View all registered users and all platform ticket bookings.
- **ORGANIZER**:
  - Create and submit new events for approval.
  - Edit or delete own pending / rejected events.
  - Track total ticket sales, revenue, and attendee lists for own approved events.
- **ATTENDEE**:
  - Browse verified approved events with search and city filter.
  - Book tickets with real-time capacity validation and secure backend calculation.
  - View booking history, receipt details, and cancel bookings to restore tickets.

### 2. Concurrency & Overselling Prevention
- Uses **pessimistic locking** (`@Lock(LockModeType.PESSIMISTIC_WRITE)`) on the MySQL database level during booking and cancellation.
- Guarantees ticket availability cannot drop below zero when multiple users attempt simultaneous bookings.
- Automatically recalculates total amount on the server (never trusts client-sent totals).

### 3. Stateless Security
- **JWT (JSON Web Token)** authentication via `io.jsonwebtoken` (HS256).
- **BCrypt** password hashing.
- Role-protected endpoints at the Spring Security filter chain layer.
- Safe automated administrator bootstrap via `DataInitializer` upon initial startup.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Backend** | Java 21, Spring Boot 3.2.5, Spring Security, Spring Data JPA, Hibernate, Bean Validation, Maven |
| **Frontend** | React 19, Vite, React Router DOM, Axios, Plain CSS (clean human-designed light theme) |
| **Database** | MySQL 8.x |
| **Authentication** | JWT (Stateless Bearer Tokens), BCrypt Password Encoder |

---

## 🏛️ Project Architecture

```
eventhub/
├── eventhub/                  # Spring Boot Monolithic Backend
│   ├── src/main/java/com/eventhub/
│   │   ├── config/            # WebConfig (CORS), DataInitializer (Admin bootstrap)
│   │   ├── controller/        # AuthController, EventController, BookingController, AdminController, OrganizerController
│   │   ├── dto/               # Request and Response DTOs
│   │   ├── entity/            # User, Event, Booking JPA entities
│   │   ├── exception/         # Custom exceptions & GlobalExceptionHandler
│   │   ├── repository/        # Spring Data JPA repositories with pessimistic locking
│   │   ├── security/          # SecurityConfig, JwtService, JwtAuthenticationFilter, CustomUserDetailsService
│   │   └── service/           # Business logic: AuthService, EventService, BookingService, AdminService, OrganizerService
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
│
└── frontend/                  # React + Vite Frontend
    ├── src/
    │   ├── components/        # Navbar, Sidebar, Footer, EventCard, EventForm, DataTable, DashboardStats, ProtectedRoute, Loading, ErrorMessage
    │   ├── context/           # AuthContext (React Context for authentication state)
    │   ├── pages/
    │   │   ├── Home.jsx       # Public landing page
    │   │   ├── Events.jsx     # Event browsing, search, and filtering
    │   │   ├── EventDetails.jsx # Detailed event view & ticket reservation
    │   │   ├── Login.jsx      # Login page with demo credentials
    │   │   ├── Register.jsx   # Attendee / Organizer registration
    │   │   ├── admin/         # Admin Dashboard, Users, Events, Pending Approvals, Bookings
    │   │   ├── organizer/     # Organizer Dashboard, My Events, Create/Edit Event, Attendees
    │   │   └── attendee/      # Attendee Dashboard, My Bookings, Receipt Details
    │   ├── services/          # Axios API modules: authService, eventService, bookingService, api.js
    │   ├── App.jsx            # Router and Route definitions
    │   ├── App.css            # Clean, modern light theme styling
    │   └── main.jsx
    ├── package.json
    └── vite.config.js
```

---

## 🗄️ Database Schema & Relationships

### Users Table (`users`)
- `id` (BIGINT, PK, AUTO_INCREMENT)
- `name` (VARCHAR, NOT NULL)
- `email` (VARCHAR, UNIQUE, NOT NULL)
- `password` (VARCHAR, BCrypt hash, NOT NULL)
- `role` (ENUM: `ADMIN`, `ORGANIZER`, `ATTENDEE`, NOT NULL)
- `created_at` (DATETIME, NOT NULL)

### Events Table (`events`)
- `id` (BIGINT, PK, AUTO_INCREMENT)
- `title` (VARCHAR, NOT NULL)
- `description` (TEXT, NOT NULL)
- `location` (VARCHAR, NOT NULL)
- `event_date` (DATETIME, NOT NULL)
- `ticket_price` (DECIMAL(10,2), NOT NULL)
- `capacity` (INT, NOT NULL)
- `available_tickets` (INT, NOT NULL)
- `status` (ENUM: `PENDING`, `APPROVED`, `REJECTED`, NOT NULL)
- `organizer_id` (BIGINT, FK -> `users.id`, NOT NULL)
- `created_at` (DATETIME, NOT NULL)

### Bookings Table (`bookings`)
- `id` (BIGINT, PK, AUTO_INCREMENT)
- `booking_reference` (VARCHAR(64), UNIQUE, NOT NULL)
- `attendee_id` (BIGINT, FK -> `users.id`, NOT NULL)
- `event_id` (BIGINT, FK -> `events.id`, NOT NULL)
- `quantity` (INT, NOT NULL)
- `total_amount` (DECIMAL(10,2), NOT NULL)
- `booking_date` (DATETIME, NOT NULL)
- `status` (ENUM: `CONFIRMED`, `CANCELLED`, NOT NULL)

---

## 🚀 Getting Started

### Prerequisites
- **Java 21** or later
- **Node.js 18+** & npm
- **MySQL 8.x** running locally on port 3306

---

### Step 1: Database Setup
Make sure MySQL is running on port `3306`. Create the database (or let Hibernate create it automatically):
```sql
CREATE DATABASE IF NOT EXISTS eventhub_db;
```

---

### Step 2: Backend Configuration & Startup
Navigate into the `eventhub` folder:
```bash
cd eventhub
```

Edit `src/main/resources/application.properties` (or set environment variables) to match your MySQL password:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/eventhub_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YourMySQLPassword
```

Run unit and integration tests:
```bash
mvn test
```

Start the backend:
```bash
mvn spring-boot:run
```
*The Spring Boot server starts at `http://localhost:8080`.*

---

### Step 3: Frontend Startup
In a separate terminal, navigate into the `frontend` folder:
```bash
cd frontend
npm install
npm run dev
```
*The Vite development server starts at `http://localhost:5173`.*

---

## 🔑 Default Accounts & Credentials

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@eventhub.com` | `Admin@123` |
| **Organizer** | Register via `/register` (Select Organizer) | Custom |
| **Attendee** | Register via `/register` (Select Attendee) | Custom |

*Note: For security reasons, public registration with the `ADMIN` role is blocked. The default Admin account is automatically seeded into the database on the very first boot.*

---

## 📡 REST API Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new Organizer or Attendee |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT token |
| `GET` | `/api/auth/me` | Authenticated | Get current logged-in user profile |

### Events (`/api/events`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/events` | Public | List approved events (supports `?title=` and `?location=`) |
| `GET` | `/api/events/{id}` | Public | Get single event details |
| `POST` | `/api/events` | Organizer / Admin | Create a new event |
| `PUT` | `/api/events/{id}` | Organizer / Admin | Update own event |
| `DELETE` | `/api/events/{id}` | Organizer / Admin | Delete pending/rejected event |

### Ticket Bookings (`/api/bookings`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/bookings` | Attendee | Book tickets for an approved event |
| `GET` | `/api/bookings/my` | Attendee | View my booking history |
| `GET` | `/api/bookings/{id}` | Authenticated | View receipt details |
| `PUT` | `/api/bookings/{id}/cancel` | Attendee / Admin | Cancel booking & restore tickets |

### Organizer Portal (`/api/organizer`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/organizer/dashboard` | Organizer | Get sales, revenue & event counts |
| `GET` | `/api/organizer/events` | Organizer | List all events created by organizer |
| `GET` | `/api/organizer/events/{id}/bookings` | Organizer | List attendee bookings for an event |

### Admin Portal (`/api/admin`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/admin/dashboard` | Admin | Platform statistics |
| `GET` | `/api/admin/users` | Admin | List all registered users |
| `GET` | `/api/admin/events/pending` | Admin | List events awaiting approval |
| `GET` | `/api/admin/events` | Admin | List all submitted events |
| `PUT` | `/api/admin/events/{id}/approve` | Admin | Approve an event for public listing |
| `PUT` | `/api/admin/events/{id}/reject` | Admin | Reject an event submission |
| `GET` | `/api/admin/bookings` | Admin | List all platform bookings |

---

## 🧪 Testing & Verification

1. **Unit & Integration Tests**:
   - `BookingServiceTest.java`: Verifies capacity deduction, pessimistic locking, overselling protection, cancel restoration, and permission checks.
   - `AuthServiceTest.java`: Verifies admin registration blocking, password encoding, and JWT generation.
2. **End-to-End REST Test**:
   - Built-in smoke script tests the full flow: login -> register -> event submission (PENDING) -> admin approval (APPROVED) -> attendee booking -> capacity reduction -> booking cancellation -> capacity restoration -> admin dashboard statistics.
3. **Frontend Production Build**:
   - Built and tested with Vite: zero syntax or packaging errors.
