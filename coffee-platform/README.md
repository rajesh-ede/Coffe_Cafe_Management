# CafeConnect

CafeConnect is a full-stack coffee ordering and café management platform. It provides a polished customer experience for discovering cafés, browsing menus, reserving tables, building a cart, and placing orders, alongside operational dashboards for café owners, chefs, waiters, and administrators.

The project is designed as an interview-ready product demonstration with a React frontend, a Spring Boot REST API, JWT-based authentication, realistic demo data, and role-based workflows.

## Features

### Customer experience

- Register, sign in, sign out, and reset a password using OTP verification.
- Search cafés by name, neighbourhood, or city.
- Browse café details, trending menu items, prices, and availability.
- Add items to a cart; quantities and the cart badge update correctly.
- Add or remove menu items from favourites.
- Book a table by date, time, party size, and seating preference.
- Track order and booking statuses from the customer workspace.

### Café operations

- Café owners can manage cafés, menu items, tables, staff, reservations, and orders.
- Chefs can review and update kitchen order statuses.
- Waiters can view assigned orders and mark orders as served.
- Menu, table, cart, favourite, order, booking, and staff records are persisted through the backend API.

### Administration

- Live platform summary with user, café, approval, and city-distribution analytics.
- User and café directory.
- Pending-registration list with approve and reject actions.
- Seven-day registration trend chart using realistic seeded platform data.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite, React Router, Axios, Recharts, React Icons |
| Backend | Java 17, Spring Boot 3, Spring Security, Spring Data JPA |
| Authentication | JWT and BCrypt password hashing |
| Database | H2 for local development |
| Styling | Responsive custom CSS |

## Project structure

```text
coffee-platform/
├── src/                         # React application
│   ├── components/              # Reusable UI components
│   ├── dashboards/              # Customer, owner, chef, waiter, and admin dashboards
│   ├── pages/                   # Authentication, menu, booking, cart, and profile pages
│   ├── services/                # API client and HTTP compatibility layer
│   └── utils/                   # Session, profile, and currency helpers
├── backend/                     # Spring Boot REST API
│   └── src/main/java/com/cafeconnect/
│       ├── config/              # Security and CORS configuration
│       ├── controller/          # Authentication, platform, and admin endpoints
│       ├── entity/              # User and platform-record persistence models
│       ├── repository/          # JPA repositories
│       └── service/             # Authentication and JWT services
├── .env.example
└── package.json
```

## Prerequisites

- Node.js 20 or later
- npm 10 or later
- Java 17 or later
- Maven 3.6 or later

## Run locally

Open two terminals from the `coffee-platform` directory.

### 1. Start the backend

```bash
cd backend
mvn spring-boot:run
```

The API starts at `http://localhost:8080/api`.

### 2. Start the frontend

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

### Environment configuration

Copy `.env.example` to `.env` if necessary:

```env
VITE_API_URL=http://localhost:8080/api
```

The frontend includes an HTTP compatibility layer that attaches the JWT token to requests and rewrites legacy localhost calls to `VITE_API_URL`. For deployment, set `VITE_API_URL` to the public backend API URL.

## Demo access

### Administrator

| Field | Value |
| --- | --- |
| Email | `admin@cafeconnect.com` |
| Password | `Admin@123` |
| Dashboard | `/dashboard/admin` |

The admin account and demo data are created automatically when the backend starts.

### Demo data

The platform is seeded with 15 cafés across Bengaluru, Hyderabad, Chennai, Mumbai, Pune, Noida, New Delhi, Gurugram, Jaipur, Kolkata, Kochi, Ahmedabad, and Goa. Each demo café contains menu items and bookable tables.

The seeded data also includes customer, café-owner, chef, waiter, and admin accounts with approved, pending, and rejected statuses so the admin analytics dashboard has meaningful data.

> The local H2 database uses `create-drop`; records are reset when the backend stops. Use a persistent production database before deploying.

## Main API endpoints

All routes below are relative to `/api`. Protected routes require `Authorization: Bearer <token>`.

| Area | Endpoints |
| --- | --- |
| Authentication | `POST /auth/register`, `POST /auth/login`, `POST /auth/forgot-password`, `POST /auth/reset-password` |
| Cafés | `GET /cafe`, `GET /cafe/{id}`, `GET /cafe/owner/{ownerId}`, `POST /cafe/register`, `PUT /cafe/{id}`, `DELETE /cafe/{id}` |
| Menu | `GET /menu/cafe/{cafeId}`, `GET /cafe/{cafeId}/menu`, `POST /menu`, `PUT /menu/{id}`, `DELETE /menu/{id}` |
| Tables | `GET /tables/cafe/{cafeId}`, `POST /tables`, `PUT /tables/{id}`, `DELETE /tables/{id}` |
| Staff | `GET /staff/cafe/{cafeId}`, `POST /staff/cafe/{cafeId}`, `PUT /staff/{id}`, `DELETE /staff/{id}` |
| Cart | `GET /cart/user/{userId}`, `POST /cart/add`, `PUT /cart/update`, `DELETE /cart/{id}`, `DELETE /cart/clear/{userId}` |
| Favourites | `GET /favorites/user/{userId}`, `POST /favorites/toggle` |
| Orders | `POST /orders`, `GET /orders/cafe/{cafeId}`, `GET /orders/customer/{userId}`, `PUT /orders/{id}/status` |
| Bookings | `POST /bookings`, `GET /bookings/cafe/{cafeId}`, `GET /bookings/customer/{userId}`, `PUT /bookings/{id}` |
| Profile | `GET /users/{id}`, `PUT /users/{id}` |
| Admin | `GET /admin/dashboard-summary`, `GET /admin/users`, `GET /admin/pending-requests`, `GET /admin/cafes`, `POST /admin/approve/{id}`, `POST /admin/reject/{id}` |

## Password recovery

1. Open **Forgot Password**.
2. Enter a registered email address.
3. The backend generates a six-digit OTP. In local development it is printed to the backend console.
4. Enter the OTP and a new password.

The API returns short, user-safe error messages for invalid email addresses, unregistered accounts, invalid OTPs, and validation failures. Database or SQL details are not exposed to the UI.

## Validation and builds

Build the frontend for production:

```bash
npm run build
```

Run the frontend lint check:

```bash
npm run lint
```

Compile the backend:

```bash
cd backend
mvn compile
```

## Production deployment checklist

Before publishing the application, make these changes:

1. Replace H2 with a persistent managed database such as PostgreSQL.
2. Supply a strong `JWT_SECRET` through the hosting platform’s environment variables.
3. Set `cors.allowed-origins` to the exact public frontend origin.
4. Set the frontend `VITE_API_URL` to the public backend URL ending in `/api`.
5. Replace the local OTP console implementation with an email provider such as Resend, SendGrid, or Amazon SES.
6. Change the seeded administrator password and remove or protect demo accounts.
7. Build the frontend with `npm run build` and deploy the `dist/` directory to a static host.
8. Deploy the Spring Boot service with Java 17 and a persistent database connection.

## Notes

- The administrator dashboard is protected by the administrator account and JWT authentication.
- The API uses generic persisted platform records for operational resources such as menus, tables, carts, favourites, orders, bookings, and staff.
- Existing dashboard components contain some legacy lint warnings; the production build completes successfully.

## License

This project is intended for educational, portfolio, and demonstration use. Add your preferred license before public distribution.
