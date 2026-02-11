# GlobalSwift Logistics

**Tagline:** Delivering Trust Worldwide

GlobalSwift Logistics is a full-stack e-logistics web application for worldwide shipping simulation, package tracking, and admin operations.

## Tech Stack

- HTML5, CSS3, Vanilla JavaScript
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication

## Project Structure

```text
globalswift-logistics/
├── client/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── track.html
│   ├── admin.html
│   ├── css/styles.css
│   └── js/{common.js,app.js}
├── server/
│   ├── server.js
│   ├── routes/
│   ├── models/
│   └── middleware/
├── .env
├── package.json
└── README.md
```

## Features

- User registration/login with JWT and bcrypt password hashing.
- Create shipments with auto-generated tracking numbers (`GS` + 10 alphanumeric chars).
- Public package tracking page with timeline history.
- Admin dashboard:
  - View all users
  - View all shipments
  - Update status/location/descriptions
  - Delete shipments
  - Promote user to admin
  - Dashboard statistics
- Security middleware: Helmet, CORS, express-mongo-sanitize, validation.
- Simulated email confirmation on shipment creation.
- Estimated delivery simulation by continent + shipping type.

## Setup Instructions

1. **Clone and enter project**
   ```bash
   cd /workspace/GlobalSwift-Logistics
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Update `.env` values as needed:
   - `PORT`
   - `MONGO_URI`
   - `JWT_SECRET`
   - `JWT_EXPIRES_IN`
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`

4. **Ensure MongoDB is running locally**
   Example default URI:
   ```
   mongodb://127.0.0.1:27017/globalswift
   ```

5. **Run the app**
   ```bash
   npm run dev
   ```
   or
   ```bash
   npm start
   ```

6. **Open browser**
   - Home: `http://localhost:5000/`
   - Track: `http://localhost:5000/track.html`
   - Login: `http://localhost:5000/login.html`
   - Register: `http://localhost:5000/register.html`

## Testing Admin Account

- On first run, server auto-creates a default admin from `.env`.
- Login using:
  - Email: value of `ADMIN_EMAIL`
  - Password: value of `ADMIN_PASSWORD`

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/shipments/create`
- `GET /api/shipments/my`
- `GET /api/shipments/:trackingNumber`
- `PATCH /api/admin/update-status`
- `GET /api/admin/users`

## Notes

This project is production-oriented with clear modular structure, validation, and error handling. For deployment, configure strict CORS origins, HTTPS, stronger secrets, and production logging.
