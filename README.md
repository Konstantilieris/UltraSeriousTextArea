# Texty - Ultra-Serious Text Box™

A modern, minimal text editor built with Next.js 15, featuring real-time persistence, undo/redo functionality, and a polished dark/light theme system. Experience the power of serious text editing with PostgreSQL backing and smooth micro-interactions.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=nextdotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)

## ✨ Features

### 🎯 **Core Functionality**

- **Real-time Text Editing** - Smooth, responsive textarea with auto-resize
- **PostgreSQL Persistence** - Notes are automatically saved to database
- **Unlimited Undo/Redo** - Full history tracking with 100-step limit
- **Instant Save Feedback** - Toast notifications for all operations
- **Session Persistence** - Resume where you left off

### 🎨 **User Experience**

- **Minimal Design** - Clean black & white aesthetic with subtle animations
- **Theme Toggle** - SSR-safe dark/light mode with cookie persistence
- **Micro-interactions** - Smooth hover/press animations on all interactive elements
- **Keyboard Shortcuts** - Ctrl/Cmd+Z (undo), Ctrl/Cmd+Shift+Z (redo)
- **Loading States** - Visual feedback for all async operations

### 📝 **Note Management**

- **Recent Notes Sheet** - Quick access to last 5 notes with timestamps
- **One-click Deletion** - Delete notes with confirmation and undo capability
- **Smart Previews** - Auto-generated titles from first line + content previews
- **Optimistic Updates** - Immediate UI updates with error rollback

### 🔧 **Technical Highlights**

- **SSR-Safe Theming** - Zero hydration mismatches with cookie-based persistence
- **Type-Safe APIs** - Full TypeScript coverage with Prisma ORM
- **Performance Optimized** - CSS-only animations, efficient state management
- **Accessibility** - ARIA labels, keyboard navigation, screen reader support

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL database
- npm, yarn, pnpm, or bun

### 1. Clone & Install

```bash
git clone <repository-url>
cd texty
npm install
```

### 2. Database Setup

```bash
# Set your PostgreSQL connection string
echo "DATABASE_URL='postgresql://username:password@localhost:5432/texty'" > .env

# Run database migrations
npx prisma migrate dev --name init
npx prisma generate
```

### 3. Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see your Ultra-Serious Text Box™ in action!

### 4. Production

```bash
npm run build
npm start
```

## 🏗️ Architecture

### **Tech Stack**

- **Framework**: Next.js 15.5.3 with App Router & Turbopack
- **Database**: PostgreSQL with Prisma ORM
- **UI Components**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS v4 with CSS variables
- **State Management**: Zustand with persistence middleware
- **Animations**: Framer Motion + CSS transitions
- **Icons**: Lucide React
- **Notifications**: Sonner toast system

### **Project Structure**

```
texty/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Database migrations
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout with theme system
│   │   ├── page.tsx           # Main page
│   │   ├── globals.css        # Global styles & theme variables
│   │   └── api/notes/         # RESTful API endpoints
│   ├── components/
│   │   ├── Editor.tsx         # Main editor component
│   │   ├── ThemeToggle.tsx    # Dark/light mode toggle
│   │   ├── RecentNotesSheet.tsx # Recent notes sidebar
│   │   └── ui/                # Reusable UI components
│   ├── stores/
│   │   └── noteStore.ts       # Zustand state management
│   └── lib/
│       ├── prisma.ts          # Database client
│       └── utils.ts           # Utility functions
└── package.json
```

### **API Routes**

- `GET /api/notes` - Fetch recent notes (with limit parameter)
- `POST /api/notes` - Create new note
- `GET /api/notes/[id]` - Fetch specific note
- `PUT /api/notes/[id]` - Update note content
- `DELETE /api/notes/[id]` - Delete note

### **Database Schema**

```prisma
model Note {
  id        String   @id @default(uuid())
  content   String   @db.Text
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## 🎨 Theme System

The app features a sophisticated SSR-safe theme system:

### **Light Mode (Default)**

- Background: Pure white (`hsl(0 0% 100%)`)
- Text: Pure black (`hsl(0 0% 0%)`)
- Borders: Light gray (`hsl(0 0% 85%)`)
- Cards: White with subtle shadows

### **Dark Mode**

- Background: Pure black (`hsl(0 0% 0%)`)
- Text: Pure white (`hsl(0 0% 100%)`)
- Borders: Dark gray (`hsl(0 0% 20%)`)
- Cards: Black with subtle elevation

### **Technical Implementation**

- **Server-side rendering** reads theme from cookie
- **Client-side script** prevents hydration mismatches
- **Smooth transitions** between theme changes (0.3s ease)
- **Persistent storage** via HTTP cookies (1-year expiration)

## 🔧 State Management

### **Note Store (Zustand)**

```typescript
interface NoteState {
  // Current state
  noteId: string | null;
  value: string;
  savedValue: string;

  // Undo/redo history
  past: string[];
  future: string[];

  // UI state
  saving: boolean;

  // Actions
  setValue: (content: string) => void;
  undo: () => void;
  redo: () => void;
  markSaved: () => void;
  resetHistory: () => void;
  // ... more actions
}
```

### **Persistence Strategy**

- **Metadata only**: Only `noteId` persisted to localStorage
- **Content loading**: Fresh content loaded from database on mount
- **History management**: Undo/redo history reset after successful saves
- **Optimistic updates**: Immediate UI feedback with error rollback

## 🎯 Key Components

### **Editor.tsx**

The main text editing interface featuring:

- Framer Motion entrance animations
- Real-time value updates with history tracking
- Keyboard shortcut handling (Ctrl+Z, Ctrl+Y)
- Save state management with toast feedback
- Responsive layout with Card wrapper

### **RecentNotesSheet.tsx**

A slide-out panel for note management:

- Minimal clock icon trigger with hover animations
- Recent notes list with timestamps and previews
- Delete functionality with confirmation dialog
- Optimistic updates with undo capability
- SSR-safe date formatting

### **ThemeToggle.tsx**

Smart theme switching component:

- Hydration-safe rendering with mounted guard
- Cookie-based persistence for SSR compatibility
- Smooth icon transitions (sun/moon)
- Accessible labeling and focus states

## 🚀 Performance Optimizations

### **Bundle Optimization**

- **Turbopack** for fast development builds
- **Tree shaking** with ES modules
- **CSS-only animations** where possible
- **Selective component imports** from large libraries

### **Runtime Performance**

- **Efficient state updates** with Zustand
- **Optimistic UI** for perceived speed
- **Debounced saves** prevent excessive API calls
- **Minimal re-renders** with proper React patterns

### **Database Efficiency**

- **Indexed queries** on updatedAt for recent notes
- **Limited result sets** (max 20 notes per request)
- **Connection pooling** with Prisma
- **Prepared statements** for security and performance

## 🛠️ Development

### **Available Scripts**

```bash
npm run dev     # Development server with Turbopack
npm run build   # Production build
npm run start   # Production server
npm run lint    # ESLint check
```

### **Database Commands**

```bash
npx prisma migrate dev    # Create and apply migration
npx prisma generate      # Generate Prisma client
npx prisma studio       # Database GUI
npx prisma db push      # Push schema without migration
```

### **Environment Variables**

```bash
DATABASE_URL=postgresql://username:password@localhost:5432/texty
NODE_ENV=development
```

## 🎨 Customization

### **Theme Colors**

Modify CSS variables in `src/app/globals.css`:

```css
:root {
  --background: 0 0% 100%; /* Light background */
  --foreground: 0 0% 0%; /* Light text */
  --border: 0 0% 85%; /* Light borders */
  /* ... more variables */
}

.dark {
  --background: 0 0% 0%; /* Dark background */
  --foreground: 0 0% 100%; /* Dark text */
  --border: 0 0% 20%; /* Dark borders */
  /* ... more variables */
}
```

### **Adding Components**

```bash
npx shadcn@latest add [component-name]
```

### **Database Schema Changes**

```bash
# 1. Modify prisma/schema.prisma
# 2. Create migration
npx prisma migrate dev --name your_migration_name
# 3. Generate new client
npx prisma generate
```

## 📝 License

This project is private and not licensed for public use.

## 🤝 Contributing

This is a personal project. If you'd like to suggest improvements, please open an issue.

---

Built with ❤️ using Next.js, TypeScript, and modern web technologies.
