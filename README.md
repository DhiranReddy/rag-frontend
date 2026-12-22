# Atlas frontend

The Next.js website and dashboard for [Atlas](https://atlas.dhiranreddy.cyou): chat with your documents, manage your library (upload, list, delete) and stay signed in between visits.

The API, retrieval and payments live in the backend repo, [project-rag](https://github.com/DhiranReddy/project-rag), which also has the full project overview.

---

## 🏗️ Technology Stack
* **Next.js** (App Router)
* **React 19**
* **TypeScript**
* **Tailwind & Vanilla CSS** - Tailored parchment design system with glassmorphic cards and page glows

---

## 📁 Folder Structure
```
rag-frontend/
├── src/
│   ├── app/
│   │   ├── dashboard/       # Main workspace (chat interface & document list)
│   │   ├── login/           # User sign-in page
│   │   ├── signup/          # Workspace register page
│   │   ├── globals.css      # CSS variables, variables, and global classes
│   │   ├── layout.tsx       # Root wrapper & fonts (Garamond, Manrope)
│   │   └── page.tsx         # Product landing page
│   ├── components/
│   │   └── RAGLogo.tsx      # SVG icon and workspace branding logo
│   └── lib/
│       ├── api.ts           # REST API fetch calls (query, list, upload, delete, me)
│       └── auth.ts          # Local storage token getters/setters
├── public/                  # Assets and background images
├── .env.local               # Environment configurations
├── tsconfig.json            # TypeScript compile options
└── package.json             # Scripts & dependencies
```

---

## ⚡ Quick Start

### 1. Pre-requisites
Make sure you have Node.js 18+ installed.

### 2. Configure Endpoint
Create a `.env.local` file in this directory and specify the URL of your backend API server:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. Install & Run Dev Server
```bash
# Install NPM packages
npm install

# Start the dev server with hot-reloading
npm run dev
```
Open **http://localhost:3000** in your browser.

### 4. Build for Production
To build the optimized static production application:
```bash
npm run build
npm start
```
