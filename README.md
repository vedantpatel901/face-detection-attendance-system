# Face Detection-Based Attendance Management System

A MERN-based attendance management application with separate user and administrator interfaces. The current user-facing attendance flow uses browser-based face detection (TensorFlow.js + BlazeFace), captures an attendance image, and stores it through ImageKit.

Face detection runs in the browser; the server trusts the confidence value sent by the client, so it is a demo-level check, not secure identity verification.

> **Important implementation note:** In the current `master` branch, BlazeFace detects the presence and location of a face in the browser. The backend records the client-supplied confidence value and image. There is no server-side facial identity matching or liveness detection in this implementation. Do not claim a face-detection accuracy percentage.

## Applications

| Application | Folder | Purpose |
|---|---|---|
| User frontend | `client/` | Registration, login, dashboard, check-in/check-out, attendance history and profile |
| Admin frontend | `admin/` | Admin login, dashboard, user, department and attendance management |
| API server | `server/` | Express API, JWT authentication, MongoDB models, ImageKit uploads and attendance operations |

## Features present in the code

### User application
- Register and log in using email and password.
- Public registration is limited to student and faculty roles; admin accounts cannot be created through registration.
- The user app accepts only student and faculty accounts; admin accounts must use the admin app.
- JWT-based authenticated routes.
- Capture a webcam image for check-in and check-out.
- Detect faces in the browser using TensorFlow.js and BlazeFace.
- View attendance dashboard, history and profile.
- Store attendance images using ImageKit.

### Admin application
- Separate admin login and protected admin routes.
- Dashboard and attendance views.
- User and department management screens.
- Attendance review and management interfaces.

### Backend
- Express REST API with MongoDB/Mongoose.
- Password hashing with bcryptjs.
- JWT authentication and admin-role middleware.
- Attendance check-in/check-out records and worked-hours calculation.
- ImageKit image upload and deletion.
- Attendance filtering, pagination, statistics and CSV export endpoints.

Feature availability in the UI does not guarantee every workflow is production-ready. See [Known limitations](#known-limitations).

## Technology stack

**User frontend**
- React 19, Vite, React Router
- Context API for authentication state
- Axios for HTTP requests
- TensorFlow.js and BlazeFace for face detection
- react-webcam, Tailwind CSS, Heroicons, react-hot-toast

**Admin frontend**
- React 19, Vite, React Router
- Context API for admin authentication
- Axios, Tailwind CSS, Headless UI, Heroicons

**Backend**
- Node.js, Express 4
- MongoDB and Mongoose
- JWT and bcryptjs
- ImageKit
- json2csv, Helmet, CORS and compression

## Architecture and request flow

```text
User / Admin browser
       |
       v
React application (client or admin)
       |
       | HTTP request + Bearer JWT
       v
Express API (server/index.js)
       |
       v
Route -> auth/admin middleware -> route handler
       |
       +----> Mongoose models -> MongoDB
       |
       +----> ImageKit (image upload / deletion)
       |
       v
JSON response -> React state -> UI
```

The face-detection model runs in the user's browser. The current backend attendance route does not independently verify facial identity.

## Repository structure

```text
.
├── client/
│   └── src/
│       ├── Auth/
│       ├── components/
│       ├── context/
│       └── App.jsx
├── admin/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── App.jsx
└── server/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── utils/
    └── index.js
```

## Local setup

### Prerequisites
- Node.js and npm
- MongoDB local instance or MongoDB Atlas database
- ImageKit account and API credentials
- A modern browser with camera permission

### 1. Clone the repository

```bash
git clone https://github.com/vedantpatel901/AI-Face-Attendance-System.git
cd AI-Face-Attendance-System
git switch master
```

### 2. Configure and start the backend

```bash
cd server
npm install
cp .env.example .env
```

Fill in the values in `server/.env`, then run:

```bash
npm run dev
```

The frontends read their API base URL from `VITE_API_URL`, which defaults to `http://localhost:4000`. Set the backend `PORT=4000` for this local default to work.

### 3. Start the user frontend

In a new terminal:

```bash
cd client
npm install
npm run dev
```

### 4. Start the admin frontend

In another terminal:

```bash
cd admin
npm install
npm run dev
```

Vite prints the local frontend URLs in each terminal.

## Environment variables

Create `server/.env` using `server/.env.example`.

| Variable | Purpose |
|---|---|
| `PORT` | Express server port (use `4000` with the current frontend Axios base URL) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign and verify JWTs |
| `IMAGEKIT_PUBLIC_KEY` | ImageKit public key |
| `IMAGEKIT_PRIVATE_KEY` | ImageKit private key |
| `IMAGEKIT_URL_ENDPOINT` | ImageKit URL endpoint |

Never commit real credentials or production secrets.

Each frontend has a `.env.example` for local setup. Copy it to `.env.local` in that frontend folder and set `VITE_API_URL` to the API server's base URL. For deployment, configure `VITE_API_URL` in the frontend hosting provider to the deployed API URL; do not use `localhost` there. Vite embeds this value into the frontend build, so rebuild/redeploy after changing it. This variable is public and must not contain secrets.

## API routes

The API is mounted directly under these prefixes:

| Prefix | Purpose |
|---|---|
| `/api/auth` | Registration, login and current-user lookup |
| `/api/users` | User management and face-image metadata |
| `/api/attendance` | Check-in/check-out, history, statistics, admin review and CSV export |
| `/api/departments` | Department listing and administration |

Swagger/OpenAPI is **not currently configured** in the `master` branch. Use the route handlers as the source of truth until API documentation is added. Do not rely on an `/api/docs` URL for this branch.

## Known limitations and security work

These are important before using the application with real people or deploying it publicly:

1. **Face identity is not verified.** Browser-side BlazeFace detects a face; it does not establish whose face it is or check for liveness.
2. **Attendance input validation needs strengthening.** The backend should validate the attendance type, image payload, confidence range and date inputs rather than trusting browser values.
3. **Duplicate attendance protection needs a database-level guarantee.** Concurrent check-in requests can race unless a unique user/day constraint or equivalent atomic operation is used.
4. **Time-zone behavior needs review.** The current attendance date calculation uses the server's local time zone. Production behavior should use an explicitly chosen organization time zone.
5. **Token storage uses localStorage.** This has XSS exposure; review the authentication design and consider secure, HttpOnly cookie-based sessions where appropriate.
6. **Automated tests are not configured.** The backend test script is a placeholder. The repository should add API and edge-case tests before claiming test coverage.
7. **No Swagger route exists in this branch.** API documentation should be generated from the actual routes and request/response contracts.
8. Users register without a department; the default 10:00 late cutoff is used.

## Testing and build commands

The frontend projects define these scripts:

```bash
npm run lint
npm run build
```

Run them separately inside `client/` and `admin/`.

The backend currently has no implemented automated test suite; its `npm test` script is a placeholder. A successful frontend build or lint run does not verify API behavior, database operations, camera permissions or face-detection accuracy.

## Ownership and branch note

This README describes the repository's `master` branch. The repository also contains `main` and `old-master` branches with different histories and code. Review branch contents before merging, switching the default branch or copying documentation between them.

## License

No license file is currently present in this branch. Add a license only after deciding which reuse permissions you want to grant.
