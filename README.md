# Document Editor

A full-stack rich-text document editor: React + TipTap + Tailwind on the frontend, Express + PostgreSQL on the backend, with login-based, per-user document storage.

![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![TipTap](https://img.shields.io/badge/TipTap-editor-black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)

## What it is

A Notion-style editing playground built to explore TipTap and full-stack TypeScript. You can try the editor without an account; once you sign up and log in, your documents are saved to PostgreSQL and reloaded per user. It includes a custom-built TipTap extension for info/warning callout blocks.

## Features

- Rich-text editing powered by TipTap (StarterKit) — bold, italic, headings, placeholder text
- Custom **Callout** extension: type `/callout` or `/callout warning` to insert styled info/warning blocks, with `Shift+Enter` to exit the block
- Email/password signup and login; documents are saved and listed per user
- Save-or-update by title (re-saving a document with the same name updates it)
- Dark mode toggle
- Mobile-responsive layout with a slide-in sidebar drawer
- Toast notifications for feedback (react-toastify)

## Tech stack

**Frontend** (repo root): React 19, TypeScript, Vite, Tailwind CSS 4, TipTap 3, Framer Motion, lucide-react, react-toastify

**Backend** (`backend/`): Node.js, Express 5, TypeScript, `pg` (node-postgres)

## Getting started

### 1. Database

Create a local PostgreSQL database and configure the connection in `backend/src/db.ts` (user, password, host, port, database). The app expects two tables:

```sql
CREATE TABLE users (
  username TEXT,
  email    TEXT,
  password TEXT
);

-- note: documents.username stores the owner's email
CREATE TABLE documents (
  username TEXT,
  title    TEXT,
  content  TEXT
);
```

### 2. Backend

```bash
cd backend
npm install
npm run dev   # http://localhost:3000
```

### 3. Frontend

```bash
npm install
npm run dev   # http://localhost:4200
```

The frontend's API base URL is defined as `BACKEND_URL` in `src/fetch-functions/user.ts` and `src/fetch-functions/documentHandling.ts` (currently `/api`). For local development, point it at the backend, e.g. `http://localhost:3000/api`.

> This is a learning project — authentication is intentionally minimal (plain credential checks, no hashing or sessions). Don't use it as-is for anything sensitive.

---

Built by [Manu Rathan Setty](https://manurathansetty.github.io)
