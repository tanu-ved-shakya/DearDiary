# DearDiary

> A calm, browser-based space to write, revisit, and reflect on your thoughts—with an optional AI companion to help you get started.

[![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Gemini](https://img.shields.io/badge/AI-Gemini-8E75B2)](https://ai.google.dev/)
[![License](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)

## Live Demo

**Live application:** Not deployed yet. Add the public deployment URL here when one is available.

No demo video or application screenshots are currently included in the repository. To add a YouTube demo, replace the text above with a link to the video. To add a GIF or screenshots, save the real media under `public/assets/images/` and embed it below using its exact filename, for example:

```markdown
![Diary editor](public/assets/images/<actual-screenshot-filename>.png)
```

## Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture and Workflow](#architecture-and-workflow)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Running the Project](#running-the-project)
- [Usage Guide](#usage-guide)
- [Screenshots](#screenshots)
- [Testing](#testing)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [License](#license)
- [Author and Contact](#author-and-contact)

## Overview

DearDiary is a journaling web application for capturing personal entries and returning to them later. Its “Let it Out” workspace combines a formatted editor, entry search, and a book-style diary reader. A Gemini-powered chat companion can help users find a starting point, while “Find Calm” offers a breathing visual, affirmations, and a gratitude list.

The application pairs a static HTML/CSS/JavaScript frontend with an Express API, MongoDB persistence, and Redis-backed entry caching and background emotion analysis. The frontend and API are served by the same Node.js application.

## Features

- **Accounts and sign-in:** Register and log in with passwords hashed using bcryptjs and JWT-based API authentication.
- **Journal entries:** Create, edit, browse, and delete entries. Entry content supports formatting, emojis, and image uploads in the editor.
- **Search and reflection:** Filter the entries currently loaded in the browser by entry text, date, and generated emotion tags.
- **Diary collections:** Choose a name, date range, and cover color to create a saved collection, then read the matching entries in a page-turning book view.
- **AI companion:** Send a conversation to the Gemini API for short, supportive responses.
- **Emotion tags:** New or changed entries can be analyzed asynchronously by a BullMQ worker; generated tags are saved on the entry.
- **Find Calm:** Use the breathing visual, rotate through built-in affirmations, and keep a gratitude list in the browser.
- **Writing tools:** The editor includes text formatting, emoji selection, image resizing/alignment, browser speech-to-text where supported, and audio/video recording controls.
- **Profile preferences:** The profile page supports editing display preferences and a profile image in local browser storage; these changes are not persisted to the server.
- **Operational endpoints:** `/health` returns a simple service status response for deployment health checks.

## Tech Stack

| Area | Technologies |
| --- | --- |
| Frontend | HTML, CSS, browser JavaScript |
| Backend | Node.js 22, Express 5 |
| Database | MongoDB, Mongoose |
| Cache and background jobs | Redis, ioredis, BullMQ |
| AI | Google Gemini API (`@google/generative-ai`) |
| Authentication and validation | JSON Web Token, bcryptjs, Joi, express-rate-limit |
| Testing project | Selenium WebDriver, TestNG, Maven |
| Delivery and operations | Docker, GitHub Actions |

## Architecture and Workflow

The browser loads static pages from Express and calls JSON API routes on the same origin. Journal entries and diary collection metadata are persisted in MongoDB. Redis is used for paginated-entry caching and as the BullMQ queue for asynchronous emotion analysis.

<img width="572" height="267" alt="image" src="https://github.com/user-attachments/assets/f42b7031-311e-4985-9955-8ee902946856" />
<img width="688" height="586" alt="image" src="https://github.com/user-attachments/assets/a0cfaab6-a81d-4201-b33b-82f71ab9a5b4" />
<img width="725" height="355" alt="image" src="https://github.com/user-attachments/assets/432beda0-696c-4e9c-8410-9b84ebc29303" />
<img width="191" height="317" alt="image" src="https://github.com/user-attachments/assets/4118791b-664a-48fe-82bb-0beeae53c929" />


```mermaid
flowchart LR
    Browser["Browser UI<br/>HTML, CSS, JavaScript"]
    Express["Express application<br/>static pages + API routes"]
    API["Controllers, validation,<br/>authentication, services"]
    Mongo[("MongoDB<br/>users, entries, diaries")]
    Redis[("Redis<br/>entry cache + BullMQ queue")]
    Worker["Emotion worker"]
    Gemini["Google Gemini API"]
    Local["Browser localStorage<br/>gratitude + profile preferences"]

    Browser -->|Pages and REST requests| Express
    Express --> API
    API -->|Read/write| Mongo
    API -->|Cache reads and invalidation| Redis
    API -->|Queue entry analysis| Redis
    Redis -->|emotion-analysis jobs| Worker
    Worker -->|Generate tags| Gemini
    Worker -->|Save tags| Mongo
    API -->|Companion chat| Gemini
    Browser -->|Local-only preferences and gratitude| Local
```

Entry creation persists the entry first and then queues emotion analysis. The worker processes queued jobs and writes the tags back to MongoDB. Entry reads use Redis cache where available and fall back to MongoDB. The chat companion sends its conversation to the backend, which requests a response from Gemini.

## Project Structure

```text
.
├── app.js                       # Express app, static files, API mounts, /health
├── server.js                    # MongoDB connection and web-server startup
├── package.json                 # npm scripts and runtime dependencies
├── .env.example                 # Environment-variable template
├── Dockerfile                   # Container image for web and worker commands
├── DEPLOYMENT.md                # Render deployment instructions
├── .github/workflows/ci.yml     # Install dependencies and build the Docker image
├── models/                      # Mongoose User, Entry, and Diary models
├── routes/                      # Mounted authentication, entry, AI, and diary APIs
├── src/
│   ├── config/                  # Environment, Redis, and entry-cache configuration
│   ├── controllers/             # HTTP request handlers
│   ├── middleware/              # JWT authentication, validation, and rate limits
│   ├── queues/                  # BullMQ emotion-analysis queue
│   ├── repositories/            # MongoDB data access
│   ├── services/                # Authentication, diary, entry, and Gemini logic
│   ├── validators/              # Joi request schemas
│   └── workers/                 # Background emotion-analysis worker
├── public/
│   ├── assets/images/           # Logo and image assets
│   ├── css/                     # Application styles
│   ├── js/                      # Frontend state, API, and page behavior
│   └── *.html                   # Home, auth, diary, calm, profile, contact pages
└── WebsiteTests/                # Separate Selenium/TestNG browser test project
```

## Installation and Setup

### Prerequisites

- Node.js 22 and npm
- MongoDB locally or a MongoDB Atlas connection string
- Redis for entry caching and background emotion-analysis jobs
- A Google Gemini API key for the companion and emotion analysis
- Java and Maven only if you intend to run the separate Selenium suite

### 1. Clone and install

```bash
git clone https://github.com/tanu-ved-shakya/DearDiary.git
cd DearDiary
npm ci
```

### 2. Configure environment variables

Create a local `.env` file from the checked-in template:

```powershell
Copy-Item .env.example .env
```

On macOS or Linux, use `cp .env.example .env`. Then edit `.env` with your own local service addresses and credentials. Do not commit `.env` or paste real secrets into documentation.

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | HTTP port; defaults to `5000`. |
| `MONGO_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Secret used to sign authentication tokens. |
| `GEMINI_API_KEY` | Yes | Google Gemini API key. |
| `REDIS_URL` | No | Redis connection URL; use for hosted Redis. |
| `REDIS_HOST` | No | Redis host when `REDIS_URL` is empty; defaults to `127.0.0.1`. |
| `REDIS_PORT` | No | Redis port when `REDIS_URL` is empty; defaults to `6379`. |
| `REDIS_USERNAME` | No | Optional Redis username. |
| `REDIS_PASSWORD` | No | Optional Redis password. |
| `REDIS_TLS` | No | Set to `true` to enable TLS when the URL is not already `rediss://`. |

For local development, set `MONGO_URI` to a local database such as `mongodb://127.0.0.1:27017/deardiary`, start MongoDB, and add your Gemini API key from [Google AI Studio](https://aistudio.google.com/). You can leave the Redis defaults as-is if Redis is not installed; entry reads and writes continue through MongoDB, while caching and emotion-analysis jobs are skipped.

## Running the Project

Start the web application from the repository root:

```bash
npm start
```

This runs `node server.js`. The `npm run dev` script uses `nodemon`, which is not declared in the project's dependencies; use it only if you have installed `nodemon` separately.

To process emotion-analysis jobs, start the worker in a second terminal from the repository root:

```bash
npm run worker
```

The server serves the application at [http://localhost:5000](http://localhost:5000) by default. Check [http://localhost:5000/health](http://localhost:5000/health) for the service status.

The web server requires MongoDB and the configured Gemini API key. Redis is optional for entry operations. To enable background emotion analysis, start Redis and run the worker with MongoDB, Redis, and Gemini configured. The worker is a separate process; starting `npm start` alone does not run it. For Docker and Render instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## Usage Guide

1. Open the local application and choose **Login / Sign Up** to create an account or sign in.
2. Go to **Let it Out** and write in the editor. Use the toolbar for formatting, emojis, images, or supported voice and recording controls.
3. Save the entry. When the worker is running, emotion tags are added after background analysis completes.
4. Open the entries view to read, edit, delete, or search loaded entries.
5. Use the compile tab to choose a title and date range, preview matching entries, and create a book-style collection.
6. Visit **Find Calm** to view affirmations and add gratitudes. Gratitude entries are stored in the current browser's local storage.
7. Open the companion chat to ask for a short reflection prompt or supportive response.

## Screenshots

There are no application screenshots or demo recordings in the repository at this time. The existing logo is available at [public/assets/images/logo.png](./public/assets/images/logo.png), but it is not an application screenshot.

To add a gallery, capture genuine application screens (for example, the editor, entry list, diary reader, and Find Calm page), place those image files in `public/assets/images/`, and add Markdown image references using the exact saved filenames:

```markdown
![Journal editor](public/assets/images/<actual-editor-screenshot>.png)
![Find Calm page](public/assets/images/<actual-calm-screenshot>.png)
```

For a GIF, place the recorded GIF in the same assets folder and embed it with `![DearDiary demo](public/assets/images/<actual-demo-file>.gif)`. For a hosted video, link to the actual YouTube video URL.

## Testing

The browser automation suite is separate from the npm application and lives in `WebsiteTests/`. It uses Maven, TestNG, Selenium, Chrome, and ChromeDriver. Start the application at `http://localhost:5000` before running it:

```bash
cd WebsiteTests
mvn test
```

The root `npm test` command is currently a placeholder and exits with an error; it is not an application test runner. The repository's GitHub Actions workflow installs npm dependencies and builds the Docker image.

## Future Enhancements

These are ideas for future work, not features currently implemented:

- Persist profile settings and profile images through authenticated API endpoints.
- Store gratitude entries in the account so they can be accessed across browsers.
- Add server-side search and pagination controls to the entry browser.
- Add an installable/offline-capable PWA experience.
- Evaluate end-to-end encryption for journal content and define a secure key-recovery approach.

## Contributing

Contributions are welcome:

1. Open an issue describing the proposed change or bug.
2. Fork the repository and create a focused feature branch.
3. Keep changes scoped, avoid committing secrets or local `.env` files, and update relevant documentation.
4. Run the relevant checks available for your change.
5. Submit a pull request with a concise summary and verification notes.

## License

`package.json` declares the project license as **ISC**. A standalone `LICENSE` file is not currently present; add one if you want the license terms included directly in the repository.

## Author and Contact

**Tanu Ved Shakya** — creator of DearDiary.

- GitHub: [tanu-ved-shakya](https://github.com/tanu-ved-shakya)
- Repository: [tanu-ved-shakya/DearDiary](https://github.com/tanu-ved-shakya/DearDiary)
- LinkedIn: [tanu-ved-shakya](https://www.linkedin.com/in/tanu-ved-shakya-/)
- Email: [tanuvedshakya04@gmail.com](mailto:tanuvedshakya04@gmail.com)
