# 📝 BlogPlatform — Modern Blog Platform with Comments

A full-stack, production-ready blogging platform built with Next.js, Express.js, and MongoDB. Features OTP-based authentication, rich text editing, nested comments, engagement features, and an admin dashboard.

![BlogPlatform](https://img.shields.io/badge/Status-Production%20Ready-green) ![Next.js](https://img.shields.io/badge/Next.js-15-black) ![Express](https://img.shields.io/badge/Express-4-blue) ![MongoDB](https://img.shields.io/badge/MongoDB-8-green)

---

## ✨ Features

### Authentication
- 🔐 JWT Authentication with HTTP-only cookies
- 📧 Email OTP verification (no verification links)
- 🔑 Forgot/Reset password via OTP
- 👮 Role-based access control (User/Admin)
- 🛡️ Rate limiting & spam prevention

### Blogging
- ✍️ Rich text editor (React Quill)
- 📸 Image upload via Cloudinary
- 📝 Draft & publish system
- 🏷️ Categories & tags
- 🔗 SEO-friendly slug URLs
- 📊 Reading time estimation
- 🔥 Trending & featured blogs

### Engagement
- ❤️ Like blogs & comments
- 🔖 Bookmark/save posts
- 💬 Nested comments with replies
- 👥 Follow authors
- 🔔 Notifications
- 📤 Social sharing

### Admin Panel
- 📊 Dashboard analytics
- 👥 User management (ban/role)
- 📝 Content moderation
- 🚨 Report handling

### UI/UX
- 🌗 Dark/Light mode
- 📱 Mobile-first responsive design
- ✨ Smooth animations (Framer Motion)
- 💎 Glassmorphism effects
- 🎨 Modern gradient design

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 15, TypeScript, Tailwind CSS, Redux Toolkit, Framer Motion |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB with Mongoose |
| **Auth** | JWT + Email OTP (Nodemailer) |
| **Images** | Cloudinary |
| **Icons** | React Icons |
| **Toast** | React Hot Toast |

---

## 📁 Project Structure

```
Blog Platform/
├── client/                      # Next.js Frontend
│   ├── src/
│   │   ├── app/                 # App Router pages
│   │   │   ├── (auth)/          # Auth pages (login, register, OTP)
│   │   │   ├── admin/           # Admin panel
│   │   │   ├── blog/            # Blog pages
│   │   │   ├── dashboard/       # User dashboard
│   │   │   ├── category/        # Category pages
│   │   │   ├── profile/         # Public profiles
│   │   │   ├── search/          # Search results
│   │   │   └── trending/        # Trending page
│   │   ├── components/          # Reusable components
│   │   │   ├── blog/            # Blog-specific components
│   │   │   ├── comments/        # Comment components
│   │   │   ├── layout/          # Navbar, Footer, Sidebar
│   │   │   ├── shared/          # Shared components
│   │   │   └── ui/              # Design system primitives
│   │   ├── hooks/               # Custom React hooks
│   │   ├── services/            # API service layer
│   │   ├── store/               # Redux Toolkit store
│   │   ├── types/               # TypeScript interfaces
│   │   └── utils/               # Utility functions
│   ├── tailwind.config.ts
│   └── next.config.ts
│
├── server/                      # Express.js Backend
│   ├── src/
│   │   ├── config/              # DB, Cloudinary, Email config
│   │   ├── controllers/         # Route controllers
│   │   ├── middleware/           # Auth, validation, upload
│   │   ├── models/              # Mongoose schemas
│   │   ├── routes/              # API routes
│   │   ├── services/            # Business logic
│   │   ├── utils/               # Helpers & utilities
│   │   ├── app.js               # Express app setup
│   │   └── server.js            # Entry point
│   └── .env.example
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- [Cloudinary account](https://cloudinary.com/) (free tier)
- Gmail account with [App Password](https://myaccount.google.com/apppasswords) or SMTP service

### 1. Clone the Repository
```bash
git clone <repository-url>
cd "Blog Platform"
```

### 2. Setup Backend

```bash
cd server
cp .env.example .env
```

Edit `.env` with your credentials:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/blog-platform
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=noreply@blogplatform.com
FROM_NAME=Blog Platform
```

Install dependencies and seed data:
```bash
npm install
npm run seed    # Seeds database with sample data
npm run dev     # Starts server on port 5000
```

### 3. Setup Frontend

```bash
cd client
```

Create `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Install and run:
```bash
npm install
npm run dev     # Starts on port 3000
```

### 4. Access the App
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

### Default Test Accounts (after seeding)
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@blog.com | admin123 |
| User | john@blog.com | john123 |
| User | jane@blog.com | jane123 |

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/send-otp` | Send OTP to email |
| POST | `/api/auth/verify-otp` | Verify email OTP |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/verify-forgot-otp` | Verify reset OTP |
| POST | `/api/auth/reset-password` | Set new password |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Get current user |

### Blogs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/blogs` | List blogs (paginated) |
| GET | `/api/blogs/trending` | Trending blogs |
| GET | `/api/blogs/featured` | Featured blogs |
| GET | `/api/blogs/search?q=` | Search blogs |
| GET | `/api/blogs/:slug` | Get blog by slug |
| POST | `/api/blogs` | Create blog |
| PUT | `/api/blogs/:id` | Update blog |
| DELETE | `/api/blogs/:id` | Delete blog |

### Comments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/comments/blog/:blogId` | Get blog comments |
| POST | `/api/comments` | Add comment |
| PUT | `/api/comments/:id` | Edit comment |
| DELETE | `/api/comments/:id` | Delete comment |
| POST | `/api/comments/:id/reply` | Reply to comment |

### Engagement
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/likes/toggle` | Like/unlike |
| POST | `/api/bookmarks/toggle` | Bookmark/unbookmark |
| GET | `/api/bookmarks` | Get user bookmarks |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/:username` | Get public profile |
| PUT | `/api/users/profile` | Update profile |
| POST | `/api/users/:id/follow` | Follow user |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Dashboard stats |
| GET | `/api/admin/users` | Manage users |
| PUT | `/api/admin/users/:id/ban` | Ban/unban user |
| GET | `/api/admin/reports` | View reports |

---

## 🎨 Design System

### Color Palette
| Token | Light | Dark |
|-------|-------|------|
| Primary | `#2563EB` | `#3B82F6` |
| Secondary | `#111827` | `#F9FAFB` |
| Accent | `#F59E0B` | `#FBBF24` |
| Background | `#FFFFFF` | `#0F172A` |

### Typography
- **Font**: Inter (Google Fonts)
- **Headings**: 700-800 weight
- **Body**: 400 weight, 1.7 line-height

---

## 🔒 Security Features

- JWT tokens in HTTP-only cookies
- bcrypt password hashing (salt: 12)
- Helmet.js HTTP headers
- CORS with origin whitelist
- Rate limiting (100 req/15min general, 3 req/15min OTP)
- MongoDB query sanitization
- XSS protection
- HPP (HTTP Parameter Pollution)
- OTP expiry (5 minutes)
- OTP attempt limiting (max 5)

---

## 📦 Deployment

### Frontend → Vercel
1. Push to GitHub
2. Import to Vercel
3. Set `NEXT_PUBLIC_API_URL` to your backend URL
4. Deploy

### Backend → Render
1. Push to GitHub
2. Create Web Service on Render
3. Set all environment variables
4. Deploy

### Database → MongoDB Atlas
1. Create free cluster
2. Create database user
3. Whitelist IPs
4. Use connection string in `MONGODB_URI`

---

## 🧪 Testing

```bash
# Backend
cd server
npm run dev          # Start server
npm run seed         # Seed sample data

# Frontend
cd client
npm run dev          # Start dev server
npm run build        # Production build
npm run lint         # Lint check
```

---

## 📝 License

MIT License — feel free to use this project for learning and building.

---

Built with ❤️ using Next.js, Express.js, and MongoDB
