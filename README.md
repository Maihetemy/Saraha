# Saraha

[![Tests](https://github.com/Maihetemy/Saraha/actions/workflows/tests.yml/badge.svg)](https://github.com/Maihetemy/Saraha/actions/workflows/tests.yml)

An anonymous messaging app. Users sign up and share their link, and anyone can send them a message without showing who they are.

A **REST API built with Node.js, Express 5 and MongoDB**, with a **React** frontend in [`client/`](client).

## Live Demo

| | |
|---|---|
| **App** | **[saraha-zguk.vercel.app](https://saraha-zguk.vercel.app)** |
| **API** | [saraha-sand.vercel.app](https://saraha-sand.vercel.app) |

**Try it:** sign up with your email, confirm it with the 6-digit code (check your spam folder), copy your share link from the Messages page, open it in a private window, and send yourself a message.

## Screenshots

| Your messages and share link | The public page anyone can send from |
|---|---|
| ![Messages page](docs/screenshots/messages.png) | ![Send message page](docs/screenshots/send-message.png) |

| Login | Profile |
|---|---|
| ![Login page](docs/screenshots/login.png) | ![Profile page](docs/screenshots/profile.png) |

## Technical Highlights

- **Logout that really logs out:** JWTs can't be deleted, so each user stores the time of their last logout or password change, and any token created before that time is refused — including the refresh token.
- **No user enumeration:** login gives the same error for a wrong email and a wrong password, and "forgot password" gives the same answer whether the email exists or not.
- **OTP rules:** codes are hashed like passwords, expire after 10 minutes, can't be reused, and a new one can only be requested once a minute.
- **Tests that found real bugs:** the test suite caught emails with capital letters breaking login, and tokens from the same second as a logout still working.
- **Serverless fixes:** on Vercel the server can stop at any moment, so emails are awaited before responding, and the database reconnects on the next request if the connection was lost.

## Features

- **Authentication:** sign up, email confirmation with OTP, login with access and refresh tokens (JWT).
- **Roles:** `user` and `admin`, each with its own token signatures.
- **Password recovery:** forgot password and reset password with an OTP sent by email.
- **Logout from all devices:** old tokens stop working after logout or a password change.
- **Profile:** view profile, update profile, change password.
- **Anonymous messages:** send a message without logging in; the receiver can list, read and delete their messages. The sender is never stored.
- **Validation:** every request body and URL parameter is checked with Joi.
- **Security:**
  - Passwords and OTPs are hashed with bcrypt.
  - OTPs expire after 10 minutes, and a new one can only be requested once a minute.
  - Rate limiting on the whole API, with stricter limits on auth routes and on sending messages.
  - Security headers with Helmet, and a 10KB limit on request bodies.
  - Passwords and OTPs are never returned in responses.
- **Emails:** sent with Gmail SMTP, or with the Brevo HTTP API on hosts that block SMTP. If an email fails, the user is told and can ask for a new code.
- **Tested:** 44 integration tests with Vitest and Supertest, running against a real in-memory MongoDB.
- **Serverless ready:** runs on Vercel as a single function, and as a normal server on any other host.

## Tech Stack

| | |
|---|---|
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Auth | jsonwebtoken, bcrypt |
| Validation | Joi |
| Email | Nodemailer |
| Security | Helmet, express-rate-limit, CORS |
| Frontend | React, React Router, Vite |
| Testing | Vitest, Supertest, mongodb-memory-server |
| CI / Hosting | GitHub Actions, Vercel, MongoDB Atlas |

## Getting Started

**Requirements:** Node.js 22 or newer, and a MongoDB database (local or MongoDB Atlas).

```bash
git clone https://github.com/Maihetemy/Saraha.git
cd Saraha
npm install
```

Copy `.env.example` to `.env` and fill in the values (see [Environment Variables](#environment-variables)), then run:

```bash
npm run start:dev    # restarts on file changes
npm run start:prod
```

### Frontend

In a second terminal:

```bash
cd client
npm install
npm run dev          # opens on http://localhost:5173
```

The frontend reads the API link from `VITE_API_URL` (see `client/.env.example`). It uses `http://localhost:3000` by default.

Pages: sign up, confirm email, login, forgot / reset password, my messages (with a share link), profile, and the public page `/u/:userId` where anyone can send a message.

## Testing

```bash
npm test             # run all tests once
npm run test:watch   # run again on every change
```

The tests send real HTTP requests to the app with **Supertest**, and use **mongodb-memory-server** to start a real MongoDB in memory, so they never touch your database. Emails are replaced with a fake that saves the OTP codes, so the tests can use them. No `.env` file is needed.

They cover sign up, email confirmation, OTP expiry and wait time, login, refresh tokens, logout, forgot / reset password, profile updates, and anonymous messages, including the security rules: no signing up as admin, no reading other users' messages, and old tokens stop working after logout.

> The first run downloads MongoDB (about 100 MB), so it takes a few minutes.

The tests also run on **GitHub Actions** on every push and pull request, together with a build of the frontend (see [`.github/workflows/tests.yml`](.github/workflows/tests.yml)).

## Deployment (Vercel)

The backend and the frontend are deployed as **two Vercel projects** from this same repo:

| Project | Root Directory | Environment variables |
|---|---|---|
| Backend | `./` (repo root) | everything in `.env.example`, with `MODE=PROD` and `CLIENT_URL` = the frontend link |
| Frontend | `client` | `VITE_API_URL` = the backend link |

Vercel detects Express and Vite by itself, so no build settings are needed. `client/vercel.json` sends every page to `index.html`, so links like `/u/:userId` work when opened directly.

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | The port the server runs on, for example `3000` |
| `URI` | MongoDB connection string |
| `MODE` | `DEV` shows the error stack in responses; use anything else in production |
| `CLIENT_URL` | Links of the frontend allowed to call the API (CORS), separated by commas. Default: `http://localhost:5173` |
| `USER_ACTIVE_SIGNATURE` | Secret for signing user access tokens |
| `USER_REFRESH_SIGNATURE` | Secret for signing user refresh tokens |
| `ADMIN_ACTIVE_SIGNATURE` | Secret for signing admin access tokens |
| `ADMIN_REFRESH_SIGNATURE` | Secret for signing admin refresh tokens |
| `EMAIL_SERVICE` | Email service, for example `gmail` |
| `EMAIL_HOST` | SMTP host, for example `smtp.gmail.com` |
| `EMAIL_PORT` | SMTP port, for example `465` |
| `EMAIL_SECURE` | `true` for port 465, `false` for other ports |
| `EMAIL_USER` | The email address that sends the emails |
| `EMAIL_PASS` | The password for that email. For Gmail, use an [App Password](https://support.google.com/accounts/answer/185833) |
| `BREVO_API_KEY` | Optional. If set, emails are sent with the [Brevo](https://www.brevo.com) API over HTTPS instead of SMTP. Needed on hosts that block SMTP, like Render's free plan. `EMAIL_USER` must be a verified sender in Brevo |

## Authentication

Protected routes need an `Authorization` header. The first word is the user's role, not `Bearer`:

```
Authorization: user <accessToken>
Authorization: admin <accessToken>
```

- The **access token** lasts 1 hour. The **refresh token** lasts 7 days and is used to get a new access token from `POST /auth/refresh-token`.
- Users must confirm their email before they can log in.
- Everyone signs up as a `user`. Admins are set by changing the `role` field in the database.

## API Endpoints

A ready-to-use Postman collection is included: [`Saraha.postman_collection.json`](Saraha.postman_collection.json). It saves the tokens and IDs for you after each request.

### Auth — `/auth`

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/auth/signup` | – | `name, email, password, confirmPassword, phone`, optional `age, gender` | Create an account and send an OTP to the email |
| POST | `/auth/confirm-email` | – | `email, otp` | Confirm the email with the OTP |
| POST | `/auth/resend-otp` | – | `email` | Send a new confirmation OTP |
| POST | `/auth/login` | – | `email, password` | Returns an access token and a refresh token |
| POST | `/auth/refresh-token` | refresh token | – | Returns a new access token |
| POST | `/auth/forgot-password` | – | `email` | Send a reset code to the email |
| PATCH | `/auth/reset-password` | – | `email, otp, password, confirmPassword` | Set a new password using the reset code |
| POST | `/auth/logout` | ✅ | – | Log out from all devices |

### Users — `/users`

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| GET | `/users` | ✅ | – | Get my profile |
| GET | `/users/:id` | – | – | Get a user's name only (for the public send message page) |
| PATCH | `/users` | ✅ | any of `name, age, gender, phone` | Update my profile |
| PATCH | `/users/password` | ✅ | `oldPassword, password, confirmPassword` | Change my password (logs out from all devices) |

### Messages — `/messages`

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/messages/:receiverId` | – | `content` | Send an anonymous message to a user |
| GET | `/messages` | ✅ | – | Get my messages, newest first |
| GET | `/messages/:id` | ✅ | – | Get one of my messages |
| DELETE | `/messages/:id` | ✅ | – | Delete one of my messages |

### Response Format

Success:
```json
{ "message": "Done", "data": { }, "status": 200 }
```

Error:
```json
{ "errMsg": "Invalid email or password", "status": 400 }
```

### Rate Limits (per IP)

| Routes | Limit |
|---|---|
| All routes | 200 requests every 15 minutes |
| `/auth/*` | 20 requests every 15 minutes |
| `POST /messages/:receiverId` | 10 messages every 10 minutes |

## Project Structure

```
├── client                    # React frontend (Vite)
├── tests                     # Vitest + Supertest tests
├── index.js                  # entry point
├── bootstrap.js              # middlewares, routes and error handling
└── src
    ├── connection.js         # MongoDB connection
    ├── DBServices.js         # reusable database functions
    ├── DB/models             # Mongoose models (user, message)
    ├── middleware            # auth, validation, rate limiting
    ├── modules               # one folder per feature
    │   ├── auth              #   *.controller.js -> routes
    │   ├── user              #   *.services.js   -> logic
    │   └── message           #   *.validation.js -> Joi schemas
    └── utils                 # hashing, emails, response helper
```
