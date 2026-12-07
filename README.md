# 🚀 PortfolioGenie

**Smart Portfolio Builder for Developers**

PortfolioGenie is a smart platform designed to help junior developers build professional portfolios by analyzing their GitHub activity and generating personalized, SEO-friendly content that showcases their skills and projects.

## 📌 Project Overview

PortfolioGenie simplifies the process of creating a professional developer portfolio. By connecting with GitHub, developers can highlight their repositories, showcase their technical skills, and generate personalized portfolio content.

Our goal is to help junior developers present their work effectively and build a stronger professional online presence.

## ✨ Features

- **GitHub Integration:** Analyze GitHub repositories and coding activity.
- **AI-Powered Content Generation:** Generate personalized portfolio descriptions and an engaging About Me section.
- **Live Portfolio Preview:** Preview portfolio changes while editing.
- **Customizable Portfolio:** Organize personal information, skills, and projects.
- **SEO-Friendly Content:** Improve portfolio content for better discoverability.
- **Responsive Design:** Provide a smooth experience across desktop, tablet, and mobile devices.

## 🛠️ Technologies

- **Frontend:** React, TypeScript, Vite
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Routing:** React Router
- **Code Quality:** ESLint
- **Version Control:** Git & GitHub

### Frontend source layout

- `frontend/src/main.tsx` starts the React application; `App.tsx` provides the app shell.
- `frontend/src/routes/AppRoutes.tsx` maps URLs to page components in `pages/`.
- `frontend/src/components/` groups reusable UI by area (`Landing`, `Portfolio`, `Workspace`, and shared `common`/`ui` components).
- `frontend/src/layouts/` contains shared page layouts; `services/` and `hooks/` contain API integrations and reusable React hooks.

## 👥 Team

This project is developed collaboratively by a team of developers.

- **Team Members:**
  - Rashid Reda — **Team Leader**
  - Hazem Mohamed
  - Mostafa Mamdouh
  - Hind Tamer
  - Walaa Gamal

## 📚 Documentation

Project documentation, design resources, and implementation details will be added as development progresses.

## ⚙️ Getting Started

### Prerequisites

- Node.js (LTS version recommended)
- npm
- Git

### Installation

1. Clone the repository:

   ```bash
   git clone YOUR_REPOSITORY_URL
   ```

2. Configure and run the backend:

   ```bash
   cd PortfolioGenie/backend
   npm install
   Copy-Item .env.example .env
   ```

   Set `MONGODB_URI` and a long random `JWT_SECRET` in `backend/.env`.
   Set `GROQ_API_KEY` in `backend/.env` to enable Groq
   (`GROQ_MODEL=openai/gpt-oss-120b`). Existing `XAI_API_KEY` is also accepted
   as an alias for the Groq key. Groq is tried first, then Gemini, then the
   provider configured by `AI_API_*`. Keep provider keys in `backend/.env`,
   never in the frontend. AI-generated project covers use Gemini image
   generation; configure `GEMINI_API_KEY` in `backend/.env` and restart the
   backend. Covers are generated when a project is added and saved with the
   portfolio.
   For GitHub sign-in, set
   `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, and `GITHUB_CALLBACK_URL` using
   the values from a GitHub OAuth App. Start the API:

   ```bash
   npm run dev
   ```

3. In a separate terminal, install and start the frontend:

   ```bash
   cd PortfolioGenie/frontend
   Copy-Item .env.example .env
   ```

4. Install dependencies:

   ```bash
   npm install
   ```

   Set `VITE_GITHUB_CLIENT_ID` in `frontend/.env` to the same OAuth App client ID.
   The frontend and backend callback URL values must match. For local development,
   use `http://localhost:5173/auth/github/callback` as the callback URL in the
   GitHub OAuth App settings.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local URL displayed in your terminal.

The API listens on port `5000` by default. You can set `VITE_API_URL` in the
frontend environment to point it at another API URL. Available API groups:

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `POST /api/auth/github` (GitHub OAuth code exchange)
- `GET /api/portfolio`, `PUT /api/portfolio` (Bearer token required)
- `GET /api/github/repos?username=<github-username>`
- `GET /api/github/analysis?username=<github-username>`
- `POST /api/ai/generate` (Bearer token and configured AI provider required)
- `POST /api/ai/chat/stream` (Bearer token and Groq key required; streams chat replies)

The AI endpoint accepts `{ "task": "bio" | "project" | "assistant", "content": "...", "history": [] }`.
`history` is an optional list of up to 20 prior user/assistant messages used for chat context.

## 🤝 Contributing

Contributions from team members are welcome. Please work on separate feature branches and submit changes through pull requests to keep the main branch stable.

## 📄 License

The license will be specified later.
