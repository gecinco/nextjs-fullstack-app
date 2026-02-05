# Fullstack Task Manager - Next.js

Complete fullstack task management application using Next.js 14 with App Router, Server Actions, Server Components, authentication, and modern design.

## Concepts Demonstrated

- **Next.js 14** with App Router
- **Server Components** and **Client Components**
- **Server Actions** for mutations
- **Authentication** with NextAuth.js (Auth.js)
- **React Server Components** (RSC)
- **Streaming** and **Suspense**
- **Route Handlers** (API Routes)
- **Middleware** for route protection
- **Prisma ORM** with PostgreSQL
- **Zod** for validation
- **Tailwind CSS** with modern design
- **Dark Mode** toggle
- **Responsive Design**
- **Loading States** and **Error Boundaries**
- **Optimistic Updates**

## Technologies

- Next.js 14
- TypeScript
- Prisma ORM
- PostgreSQL
- NextAuth.js (Auth.js)
- Tailwind CSS
- Shadcn/ui Components
- Zod
- React Hook Form
- Lucide Icons

## Project Structure

```
nextjs-fullstack-app/
├── app/
│   ├── (auth)/               # Auth route group
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/          # Protected route group
│   │   ├── layout.tsx
│   │   ├── page.tsx          # Main dashboard
│   │   ├── tasks/
│   │   │   ├── page.tsx
│   │   │   ├── [id]/
│   │   │   └── new/
│   │   └── settings/
│   ├── api/
│   │   └── auth/[...nextauth]/
│   ├── layout.tsx
│   ├── page.tsx              # Landing page
│   ├── loading.tsx
│   ├── error.tsx
│   └── globals.css
├── components/
│   ├── ui/                   # Shadcn components
│   ├── tasks/
│   ├── layout/
│   └── auth/
├── lib/
│   ├── actions/              # Server Actions
│   ├── auth.ts
│   ├── db.ts
│   ├── validations/
│   └── utils.ts
├── prisma/
│   └── schema.prisma
├── middleware.ts
├── next.config.js
└── package.json
```

## Getting Started

```bash
# Install dependencies
npm install

# Configure environment variables
cp .env.example .env

# Start database
docker-compose up -d

# Run migrations
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed

# Start development server
npm run dev

# Access application
# http://localhost:3000
```

## Features

### Authentication
- ✅ Email/password login
- ✅ User registration
- ✅ OAuth (Google, GitHub)
- ✅ Route protection via middleware

### Tasks
- ✅ Create tasks
- ✅ List tasks (with filters)
- ✅ Edit tasks
- ✅ Delete tasks
- ✅ Mark as completed
- ✅ Priorities
- ✅ Tags/Categories
- ✅ Due date

### UI/UX
- ✅ Responsive design
- ✅ Dark/Light mode
- ✅ Smooth animations
- ✅ Loading states
- ✅ Toast notifications
- ✅ Form validation

## Environment Variables

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/taskmanager"

NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

GITHUB_ID="your-github-id"
GITHUB_SECRET="your-github-secret"
```

## Database Schema

```prisma
model User {
  id        String   @id @default(cuid())
  name      String
  email     String   @unique
  password  String?
  image     String?
  tasks     Task[]
  createdAt DateTime @default(now())
}

model Task {
  id          String    @id @default(cuid())
  title       String
  description String?
  completed   Boolean   @default(false)
  priority    Priority  @default(MEDIUM)
  dueDate     DateTime?
  userId      String
  user        User      @relation(fields: [userId])
  tags        Tag[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}
```

## Testing

```bash
# Run tests
npm test

# E2E tests with Playwright
npm run test:e2e
```

## License

MIT
