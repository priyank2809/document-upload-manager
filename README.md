# 📄 Document Upload Manager - Frontend

A modern, secure document upload system built with React, TypeScript, and Vite. Features complete authentication with JWT tokens, drag-and-drop file upload, concurrent upload management, and comprehensive error handling.

## ✨ Features

### Authentication
- 🔐 Secure login with form validation
- 🎫 JWT token management (access + refresh tokens)
- 🔄 Automatic token refresh before expiration
- 🚪 Auto-logout on token expiration
- 🛡️ Protected routes with authentication guards
- 📡 Axios interceptors for automatic token attachment

### File Upload
- 📤 Multi-file upload with drag-and-drop
- 📊 Individual progress bars for each file
- ✅ File validation (type, size, name)
- 🚀 Concurrent uploads (max 3 simultaneous)
- 🎛️ Upload controls:
  - Cancel individual uploads
  - Cancel all uploads
  - Retry failed uploads
  - Remove completed files
- 📈 Real-time status updates
- 💬 Comprehensive error messages

## 🚀 Quick Start

### Prerequisites

- **Node.js** v18 or higher ([Download](https://nodejs.org/))
- **npm** or **yarn** package manager
- **Backend API** running on port 3000 (see backend README)

### Installation

1. **Navigate to the project directory:**
```bash
   cd document-upload-manager
```

2. **Install dependencies:**
```bash
   npm install
```

3. **Set up environment variables:**
```bash
   # Copy the example environment file
   cp .env.example .env
   
   # Edit .env with your configuration (optional)
   # Default values work with the included backend
```

4. **Start the development server:**
```bash
   npm run dev
```

5. **Open your browser:**
```
   http://localhost:5173
```

### Default Login Credentials
```
Email: demo@example.com
Password: demo123
```

## 📋 Features in Detail

### Authentication Flow
```
User Login
  ↓
Validate Form (Zod)
  ↓
API Call (POST /api/auth/login)
  ↓
Store Tokens (Memory)
  ↓
Set Expiration Timer
  ↓
Redirect to Upload Page
```

**Token Refresh:**
```
Token Expiring (1 min before)
  ↓
Call Refresh API
  ↓
Update Access Token
  ↓
Continue Operations
```

**Auto-Logout:**
```
Token Expired / Refresh Failed
  ↓
Clear Tokens
  ↓
Dispatch Logout Event
  ↓
Redirect to Login
```

### Upload Flow
```
Files Selected (Drag/Drop or Browse)
  ↓
Validate Files (Type, Size, Name)
  ↓
Add to Queue (Store)
  ↓
Start Upload (Max 3 Concurrent)
  ↓
Track Progress
  ↓
Handle Response (Success/Failure)
  ↓
Update Status
  ↓
Process Next in Queue
```
