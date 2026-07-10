# 🤖 AI Chat App - Powered by NVIDIA NIM (GLM-5.2)

A professional AI chat web application similar to Kimi and ChatGPT, built with **React + TypeScript + Tailwind CSS + Node.js** and connected to **NVIDIA NIM API** using the **GLM-5.2** model.

![Status](https://img.shields.io/badge/status-ready-brightgreen)
![Stack](https://img.shields.io/badge/stack-React%20%7C%20TypeScript%20%7C%20Tailwind%20%7C%20Node-blue)

---

## ✨ Features

### 🧠 AI Capabilities
- 🔌 **NVIDIA NIM API** integration (GLM-5.2 model)
- ⚡ **Fast AI chat** with streaming support
- 💭 **Thinking / Reasoning mode** for deeper answers
- 🎯 **Three specialized modes**: Coding, Creative, Professional

### ⚙️ Settings & Configuration
- 🔑 API Key management (saved in localStorage)
- 🧪 Built-in **API connection test**
- 🌡️ Adjustable **Temperature** (0.0 – 2.0)
- 📏 Adjustable **Max Tokens** (256 – 8192)
- 🎨 5 color themes (Blue, Purple, Green, Orange, Pink)
- 🌗 **Dark Mode / Light Mode** with smooth transitions

### 💬 Chat Management
- 📚 Full conversation history
- 🔍 Powerful **chat search**
- 💾 Save, rename, delete chats
- 📌 Pin important conversations
- 📤 Export chat as JSON / Markdown

### 🎨 Design
- 🪟 **Glassmorphism** modern UI (inspired by Kimi AI)
- 🌊 Smooth animations and micro-interactions
- 📱 **Fully responsive** — Mobile, Tablet, Desktop
- ♿ Accessible keyboard shortcuts

---

## 🛠 Tech Stack

| Layer | Technology |
|------|-----------|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS |
| **Backend** | Node.js, Express, TypeScript |
| **AI API** | NVIDIA NIM (`integrate.api.nvidia.com`) |
| **Storage** | Browser `localStorage` (no DB required) |

---

## 🚀 Quick Start

### 1️⃣ Install dependencies
```bash
cd ai-chat-app
npm run install:all
```

### 2️⃣ Run development servers
```bash
npm run dev
```
This starts:
- 🖥 Backend → `http://localhost:5174`
- 🌐 Frontend → `http://localhost:5173`

### 3️⃣ Open the app
Visit **http://localhost:5173** in your browser.

### 4️⃣ Add your NVIDIA NIM API Key
1. Get your key from [build.nvidia.com](https://build.nvidia.com)
2. Click the **⚙️ Settings** icon
3. Paste your key and click **Test Connection**
4. Start chatting! 🎉

---

## 🔑 Getting the API Key

1. Go to [https://build.nvidia.com](https://build.nvidia.com)
2. Sign in / create an account
3. Navigate to any model page (e.g. GLM-5.2)
4. Click **"Get API Key"**
5. Copy the key (starts with `nvapi-...`)
6. Paste it into the Settings panel

---

## 📂 Project Structure

```
ai-chat-app/
├── server/                    # Node.js + Express backend (proxy)
│   ├── src/
│   │   ├── index.ts           # Entry point
│   │   ├── routes/
│   │   │   ├── chat.ts        # Chat completions endpoint
│   │   │   └── test.ts        # API test endpoint
│   │   └── types.ts
│   └── package.json
│
├── client/                    # React + TypeScript frontend
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── index.css
│   │   ├── components/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── ChatArea.tsx
│   │   │   ├── Message.tsx
│   │   │   ├── Settings.tsx
│   │   │   ├── Header.tsx
│   │   │   └── InputArea.tsx
│   │   ├── contexts/
│   │   │   ├── ThemeContext.tsx
│   │   │   ├── SettingsContext.tsx
│   │   │   └── ChatContext.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   └── types/
│   └── package.json
│
└── package.json               # Root scripts
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` | Send message |
| `Shift + Enter` | New line |
| `Ctrl/Cmd + K` | New chat |
| `Ctrl/Cmd + ,` | Open settings |
| `Ctrl/Cmd + /` | Toggle sidebar |
| `Esc` | Close modal |

---

## 🔒 Security

- API keys are stored **only in the user's browser** (localStorage).
- The Node.js backend never persists or logs the key.
- All requests are proxied through the backend to avoid CORS issues and keep the key off the network when not needed.
- The frontend never embeds secrets in committed files.

---

## 📜 License

MIT — feel free to use, modify, and distribute.
