# 📚 EduNova - Complete Project Index & Architecture

## 🎯 Project Overview

**EduNova** is a comprehensive e-learning platform designed for the Tunisian educational ecosystem. It's a full-stack web application built with React.js (frontend) and Node.js/Express (backend), using MySQL as the database. The platform provides a complete learning management system with three distinct user roles: Students, Teachers, and Administrators.

### Key Features

- 🎓 **Multi-role System**: Admin, Teacher (Enseignant), Student (Étudiant)
- 📖 **Course Management**: Create, upload, and manage educational content
- 📝 **Quiz System**: Interactive assessments with automatic grading
- 💬 **Messaging System**: Real-time communication between users
- 🔔 **Notifications**: Automated alerts for deadlines and events
- 🤖 **AI Assistant**: Integrated AI chatbot for learning support
- 🌓 **Theme Support**: Light/Dark mode with persistence
- 👤 **Avatar System**: Dynamic user avatars with DiceBear
- 📊 **Analytics Dashboard**: Comprehensive statistics and insights
- 🔐 **Authentication**: JWT-based auth with Google OAuth support

---

## 🏗️ Architecture Overview

### Technology Stack

**Frontend:**

- React 18.3.1
- React Router v6.26.2
- Axios for API calls
- React Icons
- PDF.js for document viewing
- SweetAlert2 for notifications
- Framer Motion for animations

**Backend:**

- Node.js with Express 5.1.0
- MySQL2 (v3.15.3) with connection pooling
- JWT for authentication
- Bcrypt.js for password hashing
- Multer for file uploads
- Nodemailer for email services
- Helmet & CORS for security
- Morgan for HTTP logging

**Database:**

- MySQL 8+
- Connection pooling for performance
- UTF8MB4 character set for multilingual support

---

## 📁 Project Structure

```
EduNova/
├── Backend/                          # Node.js/Express Backend
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                # MySQL connection pool configuration
│   │   ├── middlewares/
│   │   │   ├── authmiddleware.js    # JWT authentication middleware
│   │   │   └── adminMiddleware.js   # Admin role verification
│   │   ├── modules/                 # Feature-based modules
│   │   │   ├── admin/              # Admin management
│   │   │   │   ├── admin.controller.js
│   │   │   │   └── admin.routes.js
│   │   │   ├── ai/                 # AI assistant integration
│   │   │   │   ├── ai.controller.js
│   │   │   │   └── ai.routes.js
│   │   │   ├── assignment/         # Quiz & assignments
│   │   │   │   ├── assignment.controller.js
│   │   │   │   └── assignment.routes.js
│   │   │   ├── auth/               # Authentication
│   │   │   │   ├── auth.controller.js
│   │   │   │   └── auth.routes.js
│   │   │   ├── course/             # Course management
│   │   │   │   ├── course.controller.js
│   │   │   │   ├── course.routes.js
│   │   │   │   └── dashboard.controller.js
│   │   │   ├── messaging/          # Messaging system
│   │   │   │   ├── messaging.controller.js
│   │   │   │   └── messaging.routes.js
│   │   │   ├── notifications/      # Notification system
│   │   │   │   ├── notifications.routes.js
│   │   │   │   └── notifications.service.js
│   │   │   ├── profile/            # User profiles
│   │   │   │   └── profile.routes.js
│   │   │   ├── student/            # Student features
│   │   │   │   ├── student.controller.js
│   │   │   │   └── student.routes.js
│   │   │   ├── teacher/            # Teacher features
│   │   │   │   ├── teacher.controller.js
│   │   │   │   └── teacher.routes.js
│   │   │   └── user/               # User management
│   │   │       ├── user.controller.js
│   │   │       ├── user.routes.js
│   │   │       └── user.schema.js  # User model/schema
│   │   ├── routes/
│   │   │   ├── statistics.js       # Statistics endpoints
│   │   │   └── statistics-safe.js  # Safe statistics endpoints
│   │   └── utils/
│   │       ├── email.js            # Email service utilities
│   │       └── generateToken.js    # JWT token generation
│   ├── uploads/                    # Uploaded files (PDFs, documents)
│   ├── server.js                   # Express server entry point
│   ├── package.json
│   ├── .env                        # Environment variables (not in git)
│   └── .env.example                # Environment template
│
├── Frontend/                        # React Frontend
│   ├── public/                     # Static assets
│   ├── src/
│   │   ├── components/             # Reusable components
│   │   │   ├── AdminLayout.jsx     # Admin layout wrapper
│   │   │   ├── AIAssistantBubble.jsx  # Floating AI assistant
│   │   │   ├── LandingChatbot.jsx  # Landing page chatbot
│   │   │   ├── AuthHeader.jsx      # Authentication header
│   │   │   ├── UserAvatar.jsx      # User avatar component
│   │   │   ├── ThemeToggle.jsx     # Dark/Light mode toggle
│   │   │   ├── NotificationDropdown.jsx  # Notification bell
│   │   │   ├── InstantMessaging.jsx  # Chat component
│   │   │   ├── CreateCourseModal.jsx  # Course creation modal
│   │   │   ├── Footer.jsx          # Page footer
│   │   │   └── QuizDebugger.jsx    # Quiz debugging tool
│   │   ├── pages/                  # Page components
│   │   │   ├── admin/              # Admin pages
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── AdminProfile.jsx
│   │   │   │   ├── UserManagement.jsx
│   │   │   │   ├── AdminCourses.jsx
│   │   │   │   ├── AdminQuiz.jsx
│   │   │   │   ├── AdminQuizDetail.jsx
│   │   │   │   ├── AdminQuizCreate.jsx
│   │   │   │   ├── AdminQuizAnalytics.jsx
│   │   │   │   ├── AdminMessaging.jsx
│   │   │   │   ├── AdminStatistics.jsx
│   │   │   │   ├── AdminSettings.jsx
│   │   │   │   └── AdminAIAssistant.jsx
│   │   │   ├── teacher/            # Teacher pages
│   │   │   │   ├── TeacherDashboard.jsx
│   │   │   │   ├── TeacherProfile.jsx
│   │   │   │   ├── TeacherCourses.jsx
│   │   │   │   ├── TeacherCourseDetail.jsx
│   │   │   │   ├── TeacherAssignments.jsx
│   │   │   │   ├── TeacherAssignmentDetail.jsx
│   │   │   │   ├── TeacherAssignmentCreate.jsx
│   │   │   │   ├── CreateQuiz.jsx
│   │   │   │   ├── QuizResults.jsx
│   │   │   │   ├── TeacherPlanning.jsx
│   │   │   │   ├── TeacherQuestions.jsx
│   │   │   │   ├── TeacherResources.jsx
│   │   │   │   ├── TeacherMessaging.jsx
│   │   │   │   ├── TeacherNotifications.jsx
│   │   │   │   ├── TeacherStatistics.jsx
│   │   │   │   ├── TeacherStudents.jsx
│   │   │   │   ├── TeacherAIAssistant.jsx
│   │   │   │   └── TeacherTodos.jsx
│   │   │   ├── student/            # Student pages
│   │   │   │   ├── StudentDashboard.jsx
│   │   │   │   ├── StudentProfile.jsx
│   │   │   │   ├── StudentCourses.jsx
│   │   │   │   ├── StudentCourseDetail.jsx
│   │   │   │   ├── CourseViewer.jsx  # PDF viewer with flashcards
│   │   │   │   ├── StudentQuizzes.jsx
│   │   │   │   ├── TakeQuiz.jsx
│   │   │   │   ├── StudentMessaging.jsx
│   │   │   │   ├── StudentNotifications.jsx
│   │   │   │   ├── StudentDownloads.jsx
│   │   │   │   ├── StudentAskQuestion.jsx  # AI assistant
│   │   │   │   └── StudentTodos.jsx
│   │   │   ├── auth/               # Authentication pages
│   │   │   │   ├── LoginPage.jsx
│   │   │   │   ├── forgetPass.jsx
│   │   │   │   ├── ResetPassword.jsx
│   │   │   │   └── VerifyEmail.jsx
│   │   │   └── shared/             # Shared pages
│   │   │       ├── LandingPage.jsx  # Public landing page
│   │   │       ├── CoursesList.jsx
│   │   │       └── CourseDetail.jsx
│   │   ├── services/               # API service layer
│   │   │   ├── auth.js             # Authentication API
│   │   │   ├── courseService.js    # Course API
│   │   │   ├── adminService.js     # Admin API
│   │   │   ├── assignmentService.js  # Assignment/Quiz API
│   │   │   ├── dashboardService.js  # Dashboard API
│   │   │   ├── messagingService.js  # Messaging API
│   │   │   ├── notificationService.js  # Notification API
│   │   │   └── quizService.js      # Quiz API
│   │   ├── contexts/               # React contexts
│   │   │   ├── ThemeContext.jsx    # Theme management
│   │   │   └── NotificationContext.jsx  # Notification state
│   │   ├── hooks/                  # Custom React hooks
│   │   │   └── useUserProfile.js
│   │   ├── config/
│   │   │   └── api.js              # API configuration
│   │   ├── styles/
│   │   │   └── global-header.css   # Global styles
│   │   ├── utils/
│   │   │   ├── avatarUtils.js      # Avatar generation
│   │   │   ├── debugAdmin.js       # Admin debugging
│   │   │   └── debugAuth.js        # Auth debugging
│   │   ├── App.js                  # Main app component
│   │   ├── App.css                 # App styles
│   │   ├── index.js                # React entry point
│   │   └── index.css               # Global styles
│   ├── package.json
│   └── .env                        # Frontend environment variables
│
├── DOCUMENTATION_EDUNOVA.md         # Technical documentation
├── README.md                        # Project README
└── package-lock.json

```

---

## 🗄️ Database Schema

### Core Tables

#### **users**

Primary user table storing all user accounts

```sql
- id (INT, PK, AUTO_INCREMENT)
- email (VARCHAR, UNIQUE)
- password_hash (VARCHAR)
- first_name (VARCHAR)
- last_name (VARCHAR)
- role (ENUM: 'admin', 'enseignant', 'etudiant')
- is_verified (BOOLEAN)
- is_active (BOOLEAN)
- verification_token (VARCHAR)
- verification_token_expires (DATETIME)
- reset_password_token (VARCHAR)
- reset_password_expires (DATETIME)
- created_at (DATETIME)
- updated_at (DATETIME)
- last_login (DATETIME)
```

#### **profile**

Extended user profile information

```sql
- id (INT, PK, AUTO_INCREMENT)
- email (VARCHAR, FK -> users.email)
- phone (VARCHAR)
- address (TEXT)
- age (INT)
- profile_image (LONGTEXT)  # Base64 encoded
- level (VARCHAR)           # For students
- enrollment_year (INT)     # For students
- specialty (VARCHAR)       # For teachers
- years_experience (INT)    # For teachers
```

#### **courses**

Course catalog

```sql
- id (INT, PK, AUTO_INCREMENT)
- title (VARCHAR)
- description (TEXT)
- teacherId (INT, FK -> users.id)
- category (VARCHAR)
- level (VARCHAR)
- duration (INT)
- status (ENUM: 'draft', 'published', 'archived')
- createdAt (DATETIME)
- updatedAt (DATETIME)
```

#### **course_contents**

Course materials (PDFs, videos, links)

```sql
- id (INT, PK, AUTO_INCREMENT)
- course_id (INT, FK -> courses.id)
- title (VARCHAR)
- type (ENUM: 'pdf', 'video', 'link', 'document')
- file_path (VARCHAR)
- url (TEXT)
- order_index (INT)
- created_at (DATETIME)
```

#### **course_enrollments**

Student course registrations

```sql
- id (INT, PK, AUTO_INCREMENT)
- student_id (INT, FK -> users.id)
- course_id (INT, FK -> courses.id)
- status (ENUM: 'active', 'inactive', 'completed')
- progress (DECIMAL)
- enrolled_at (DATETIME)
- completed_at (DATETIME)
```

#### **assignments**

Quizzes and assignments

```sql
- id (INT, PK, AUTO_INCREMENT)
- course_id (INT, FK -> courses.id)
- teacher_id (INT, FK -> users.id)
- title (VARCHAR)
- description (TEXT)
- type (ENUM: 'quiz', 'assignment')
- due_date (DATETIME)
- total_points (DECIMAL)
- passing_score (DECIMAL)
- time_limit (INT)  # in minutes
- status (ENUM: 'draft', 'published', 'closed')
- created_at (DATETIME)
```

#### **quiz_questions**

Quiz questions

```sql
- id (INT, PK, AUTO_INCREMENT)
- assignment_id (INT, FK -> assignments.id)
- question_text (TEXT)
- question_type (ENUM: 'multiple_choice', 'true_false', 'short_answer')
- options (JSON)  # Array of options
- correct_answer (TEXT)
- points (DECIMAL)
- order_index (INT)
```

#### **quiz_submissions**

Student quiz attempts

```sql
- id (INT, PK, AUTO_INCREMENT)
- assignment_id (INT, FK -> assignments.id)
- student_id (INT, FK -> users.id)
- answers (JSON)
- score (DECIMAL)
- submitted_at (DATETIME)
- graded_at (DATETIME)
```

#### **messages**

Messaging system

```sql
- id (INT, PK, AUTO_INCREMENT)
- sender_id (INT, FK -> users.id)
- receiver_id (INT, FK -> users.id)
- conversation_id (INT)
- message (TEXT)
- is_read (BOOLEAN)
- created_at (DATETIME)
```

#### **notifications**

User notifications

```sql
- id (INT, PK, AUTO_INCREMENT)
- user_id (INT, FK -> users.id)
- type (ENUM: 'deadline', 'message', 'grade', 'announcement')
- title (VARCHAR)
- message (TEXT)
- is_read (BOOLEAN)
- link (VARCHAR)
- created_at (DATETIME)
```

#### **badges**

Student achievement badges

```sql
- id (INT, PK, AUTO_INCREMENT)
- student_id (INT, FK -> users.id)
- badge_type (VARCHAR)
- badge_name (VARCHAR)
- description (TEXT)
- earned_at (DATETIME)
```

#### **sessions**

Planning/scheduling sessions

```sql
- id (INT, PK, AUTO_INCREMENT)
- course_id (INT, FK -> courses.id)
- teacher_id (INT, FK -> users.id)
- title (VARCHAR)
- description (TEXT)
- session_date (DATETIME)
- duration (INT)  # in minutes
- location (VARCHAR)
- type (ENUM: 'lecture', 'lab', 'exam')
```

---

## 🔐 Authentication & Authorization

### JWT Authentication Flow

1. **Registration** (`POST /api/auth/register`)

   - User submits email, password, name, role
   - Password hashed with bcrypt (10 rounds)
   - Verification email sent with token
   - User stored with `is_verified: false`

2. **Email Verification** (`GET /api/auth/verify-email/:token`)

   - Token validated (24-hour expiry)
   - User account activated
   - `is_verified` set to `true`

3. **Login** (`POST /api/auth/login`)

   - Credentials validated
   - JWT token generated with payload: `{ id, email, role }`
   - Token expires in 24 hours
   - Last login timestamp updated

4. **Google OAuth** (`POST /api/auth/google`)

   - Google credentials validated
   - Auto-create account if new user
   - Auto-verify email
   - JWT token generated

5. **Password Reset** (`POST /api/auth/reset-password`)
   - Reset email sent with token (1-hour expiry)
   - Token validated on reset page
   - New password hashed and stored

### Authorization Middleware

**authMiddleware.js**

- Extracts JWT from `Authorization: Bearer <token>` header
- Verifies token signature
- Attaches user data to `req.user`
- Returns 401 for invalid/expired tokens

**adminMiddleware.js**

- Checks if `req.user.role === 'admin'`
- Returns 403 for non-admin users

### Protected Routes Pattern

```javascript
router.get("/protected", authMiddleware, (req, res) => {
  // req.user contains: { id, email, role }
  const userId = req.user.id;
  const userRole = req.user.role;
});
```

---

## 🛣️ API Endpoints

### Authentication Routes (`/api/auth`)

```
POST   /register              # Create new account
POST   /login                 # Login with credentials
POST   /google                # Google OAuth login
POST   /logout                # Logout (client-side token removal)
POST   /reset-password        # Request password reset
POST   /reset-password/:token # Reset password with token
GET    /verify-email/:token   # Verify email address
POST   /resend-verification   # Resend verification email
```

### Profile Routes (`/api/profile`)

```
GET    /me                    # Get current user profile
PUT    /me                    # Update profile
PUT    /me/password           # Change password
POST   /me/avatar             # Upload avatar image
```

### Student Routes (`/api/student`)

```
GET    /courses               # Get enrolled courses
GET    /courses/available     # Get available courses to enroll
GET    /courses/:id           # Get course details
POST   /courses/:id/enroll    # Enroll in course
DELETE /courses/:id/enroll    # Unenroll from course
GET    /quizzes               # Get available quizzes
GET    /quizzes/:id           # Get quiz details
POST   /quizzes/:id/submit    # Submit quiz answers
GET    /badges                # Get earned badges
GET    /progress              # Get learning progress
```

### Teacher Routes (`/api/teacher`)

```
GET    /courses               # Get teacher's courses
POST   /courses               # Create new course
PUT    /courses/:id           # Update course
DELETE /courses/:id           # Delete course
POST   /courses/:id/contents  # Upload course content
DELETE /courses/:id/contents/:contentId  # Delete content
GET    /students              # Get enrolled students
GET    /students/:id          # Get student details
GET    /assignments           # Get assignments/quizzes
POST   /assignments           # Create assignment/quiz
PUT    /assignments/:id       # Update assignment
DELETE /assignments/:id       # Delete assignment
GET    /assignments/:id/submissions  # Get student submissions
POST   /assignments/:id/grade # Grade submission
GET    /statistics            # Get teaching statistics
```

### Admin Routes (`/api/admin`)

```
GET    /stats                 # Dashboard statistics
GET    /users                 # Get all users (paginated)
GET    /users/:id             # Get user details
POST   /users                 # Create user
PUT    /users/:id             # Update user
DELETE /users/:id             # Delete user
POST   /users/:id/toggle-status  # Activate/deactivate user
GET    /courses               # Get all courses
GET    /courses/:id           # Get course details
POST   /courses               # Create course
PUT    /courses/:id           # Update course
DELETE /courses/:id           # Delete course
GET    /quizzes               # Get all quizzes
GET    /quizzes/:id           # Get quiz details
DELETE /quizzes/:id           # Delete quiz
POST   /quizzes/:id/toggle-status  # Activate/deactivate quiz
GET    /recent-activity       # Get recent platform activity
GET    /pending-registrations # Get pending user approvals
```

### Messaging Routes (`/api/messaging`)

```
GET    /conversations         # Get user conversations
GET    /conversations/:id/messages  # Get conversation messages
POST   /messages              # Send message
PUT    /messages/:id/read     # Mark message as read
POST   /conversations         # Create new conversation
```

### Notification Routes (`/api/notifications`)

```
GET    /                      # Get user notifications
PUT    /:id/read              # Mark notification as read
PUT    /read-all              # Mark all as read
DELETE /:id                   # Delete notification
```

### Course Routes (`/api/courses`)

```
GET    /                      # Get all courses (public)
GET    /:id                   # Get course details
POST   /                      # Create course (teacher/admin)
PUT    /:id                   # Update course (teacher/admin)
DELETE /:id                   # Delete course (teacher/admin)
POST   /:id/contents          # Upload content
GET    /:id/contents          # Get course contents
DELETE /:id/contents/:contentId  # Delete content
```

### Statistics Routes (`/api/statistics`)

```
GET    /dashboard             # Get dashboard stats
GET    /enrollments-by-day    # Enrollment statistics
GET    /top-courses           # Most popular courses
GET    /user-distribution     # User role distribution
GET    /quiz-performance      # Quiz statistics
```

### AI Assistant Routes (`/api/ai`)

```
POST   /chat                  # Send message to AI
POST   /generate-flashcards   # Generate flashcards from content
POST   /explain-concept       # Get concept explanation
```

---

## 🎨 Frontend Architecture

### Component Hierarchy

```
App.js (Root)
├── ThemeProvider (Context)
│   └── NotificationProvider (Context)
│       └── Router
│           ├── Public Routes
│           │   ├── LandingPage
│           │   ├── LoginPage
│           │   ├── ForgotPassword
│           │   └── ResetPassword
│           ├── Student Routes (Protected)
│           │   ├── StudentDashboard
│           │   ├── StudentCourses
│           │   ├── CourseViewer (PDF + Flashcards)
│           │   ├── StudentQuizzes
│           │   ├── TakeQuiz
│           │   └── StudentMessaging
│           ├── Teacher Routes (Protected)
│           │   ├── TeacherDashboard
│           │   ├── TeacherCourses
│           │   ├── CreateQuiz
│           │   ├── TeacherStudents
│           │   ├── TeacherStatistics
│           │   └── TeacherMessaging
│           └── Admin Routes (Protected)
│               ├── AdminDashboard
│               ├── UserManagement
│               ├── AdminCourses
│               ├── AdminStatistics
│               └── AdminMessaging
```

### State Management

**Local Storage:**

- `token`: JWT authentication token
- `user`: User object `{ id, email, first_name, last_name, role }`
- `edunova-theme`: Theme preference ('light' or 'dark')

**React Context:**

- **ThemeContext**: Global theme state (light/dark mode)
- **NotificationContext**: Real-time notification management

**Component State:**

- Local state with `useState` for component-specific data
- Custom hooks for reusable logic (`useUserProfile`)

### Routing Strategy

**Role-Based Access Control:**

```javascript
// Example: Student-only route
<Route
  path="/etudiant/courses"
  element={
    user?.role === "etudiant" ? (
      <StudentCourses />
    ) : (
      <Navigate to="/login" replace />
    )
  }
/>
```

**Route Aliases:**

- `/etudiant` → Student dashboard
- `/enseignant` → Teacher dashboard
- `/admin` → Admin dashboard
- Multiple aliases for compatibility (e.g., `/teacher-dashboard`, `/enseignant/dashboard`)

### Service Layer Pattern

All API calls are abstracted into service modules:

```javascript
// Example: courseService.js
export const courseService = {
  async getAll() {
    const token = getToken();
    const res = await fetch(`${API_URL}/courses`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },

  async create(courseData) {
    /* ... */
  },
  async update(id, courseData) {
    /* ... */
  },
  async delete(id) {
    /* ... */
  },
};
```

### Styling Approach

- **CSS Modules**: Component-specific styles (e.g., `LoginPage.css`)
- **Global CSS Variables**: Theme colors defined in `:root` and `[data-theme="dark"]`
- **Responsive Design**: Mobile-first approach with media queries
- **CSS Grid & Flexbox**: Modern layout techniques

**Theme Variables:**

```css
:root {
  --bg-primary: #ffffff;
  --text-primary: #1a1a1a;
  --accent-color: #4f46e5;
}

[data-theme="dark"] {
  --bg-primary: #1a1a1a;
  --text-primary: #ffffff;
  --accent-color: #818cf8;
}
```

---

## 🔧 Backend Architecture

### Modular Structure

The backend follows a **feature-based modular architecture**:

```
modules/
├── auth/           # Authentication logic
├── user/           # User management
├── course/         # Course operations
├── student/        # Student-specific features
├── teacher/        # Teacher-specific features
├── admin/          # Admin operations
├── messaging/      # Chat system
├── notifications/  # Notification system
└── ai/             # AI integration
```

Each module contains:

- **Controller**: Business logic and request handling
- **Routes**: Express route definitions
- **Schema** (optional): Data models

### Database Connection

**Connection Pooling:**

```javascript
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
  enableKeepAlive: true,
});
```

**Query Pattern:**

```javascript
const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
```

### Middleware Stack

**Order matters:**

1. **Helmet**: Security headers
2. **CORS**: Cross-origin resource sharing
3. **Body Parser**: JSON/URL-encoded parsing
4. **Morgan**: HTTP request logging
5. **Custom Middleware**: Authentication, authorization
6. **Route Handlers**: Application routes
7. **404 Handler**: Catch-all for undefined routes
8. **Error Handler**: Global error handling

### File Upload System

**Multer Configuration:**

- Files stored in `Backend/uploads/`
- Supports PDF, DOC, PPT, images, videos
- File size limit: 500MB
- Files served via `/uploads/:filename` route
- Download endpoint: `/download/:filename`

**PDF Viewing:**

- Special headers for iframe embedding
- CORS configured for localhost development
- Content-Security-Policy allows frame embedding

### Email System

**Nodemailer Integration:**

- SMTP configuration via environment variables
- Email templates for:
  - Email verification
  - Password reset
  - Welcome messages
  - Notifications

### Security Features

1. **Password Hashing**: Bcrypt with 10 salt rounds
2. **JWT Tokens**: 24-hour expiration
3. **Helmet**: Security headers (XSS, clickjacking protection)
4. **CORS**: Restricted to allowed origins
5. **Input Validation**: SQL injection prevention via parameterized queries
6. **Rate Limiting**: (Can be added with express-rate-limit)

---

## 🎓 User Roles & Permissions

### 1. Student (Étudiant)

**Capabilities:**

- ✅ Browse and enroll in courses
- ✅ View course materials (PDFs, videos, links)
- ✅ Take quizzes and assignments
- ✅ View grades and feedback
- ✅ Track learning progress
- ✅ Earn badges for achievements
- ✅ Message teachers
- ✅ Receive notifications
- ✅ Use AI assistant for learning help
- ✅ Generate flashcards from course content
- ✅ Download course materials
- ✅ Manage personal profile

**Dashboard Features:**

- Enrolled courses overview
- Upcoming deadlines
- Recent grades
- Progress tracking
- Quick access to AI assistant

### 2. Teacher (Enseignant)

**Capabilities:**

- ✅ Create and manage courses
- ✅ Upload course content (PDFs, videos, links)
- ✅ Create quizzes and assignments
- ✅ Grade student submissions
- ✅ View student progress and statistics
- ✅ Manage enrolled students
- ✅ Schedule sessions/classes
- ✅ Message students
- ✅ View teaching analytics
- ✅ Use AI assistant for content creation
- ✅ Manage resources library
- ✅ Answer student questions

**Dashboard Features:**

- Course management overview
- Student performance statistics
- Upcoming sessions calendar
- Recent student activity
- Quick quiz creation
- Message center

### 3. Administrator (Admin)

**Capabilities:**

- ✅ Full user management (CRUD operations)
- ✅ Approve/reject user registrations
- ✅ Manage all courses (view, edit, delete)
- ✅ Manage all quizzes and assignments
- ✅ View platform-wide statistics
- ✅ Monitor system activity
- ✅ Configure platform settings
- ✅ Access all messaging conversations
- ✅ Generate reports and analytics
- ✅ Manage user roles and permissions
- ✅ System configuration

**Dashboard Features:**

- Platform statistics (users, courses, enrollments)
- User distribution charts
- Recent activity feed
- Pending approvals
- System health monitoring
- Quick actions panel

---

## 📊 Key Features Deep Dive

### 1. Course Management System

**Course Structure:**

- Title, description, category, level
- Multiple content types: PDFs, videos, external links
- Organized by order index
- Status: draft, published, archived

**Content Upload:**

- Drag-and-drop file upload
- Automatic file type detection
- Preview generation for PDFs
- YouTube link embedding

**Enrollment System:**

- One-click enrollment
- Progress tracking (percentage)
- Completion certificates (future feature)
- Enrollment history

### 2. Quiz & Assessment System

**Quiz Types:**

- Multiple choice questions
- True/False questions
- Short answer questions

**Features:**

- Time limits
- Automatic grading
- Partial credit support
- Instant feedback
- Retry options
- Grade history
- Performance analytics

**Teacher Tools:**

- Question bank
- Randomized question order
- Answer shuffling
- Detailed result analysis
- Export results to PDF

### 3. Messaging System

**Features:**

- One-on-one conversations
- Real-time message updates
- Read/unread status
- Message history
- User search
- Conversation filtering

**Implementation:**

- RESTful API (polling-based)
- Can be upgraded to WebSocket for real-time
- Notification integration

### 4. Notification System

**Notification Types:**

- Deadline reminders (24h before due)
- Session reminders (1h before start)
- New message alerts
- Grade posted notifications
- Course enrollment confirmations
- System announcements

**Features:**

- Automatic generation
- Mark as read/unread
- Delete notifications
- Notification bell with count
- Grouped by type

**Background Jobs:**

- Hourly check for upcoming deadlines
- Hourly check for upcoming sessions
- Automatic notification creation

### 5. AI Assistant Integration

**Capabilities:**

- Answer course-related questions
- Generate flashcards from PDF content
- Explain complex concepts
- Provide study tips
- Quiz preparation help

**Implementation:**

- API integration (configurable endpoint)
- Context-aware responses
- Course content indexing
- Natural language processing

**UI Components:**

- Floating chat bubble
- Full-page assistant interface
- Landing page chatbot
- Context-specific help

### 6. Statistics & Analytics

**Student Analytics:**

- Course completion rate
- Quiz performance trends
- Time spent learning
- Badge achievements
- Progress over time

**Teacher Analytics:**

- Student engagement metrics
- Course popularity
- Quiz difficulty analysis
- Average scores
- Completion rates

**Admin Analytics:**

- Platform growth metrics
- User distribution by role
- Course enrollment trends
- Top performing courses
- Active users statistics
- Revenue metrics (if applicable)

### 7. Theme System

**Features:**

- Light and dark modes
- Persistent preference (localStorage)
- Smooth transitions
- CSS variable-based
- System-wide consistency

**Implementation:**

```javascript
// ThemeContext provides:
const { theme, toggleTheme, isDark } = useTheme();

// Applied to document root:
document.documentElement.setAttribute("data-theme", theme);
```

### 8. Avatar System

**DiceBear Integration:**

- Automatic avatar generation
- Consistent per user
- Multiple avatar styles
- Gender-based variations
- Fallback to initials

---

## 🚀 Setup & Installation

### Prerequisites

- **Node.js**: v14 or higher
- **MySQL**: v8 or higher
- **npm** or **yarn**: Package manager
- **Git**: Version control

### Backend Setup

1. **Navigate to Backend directory:**

```bash
cd Backend
```

2. **Install dependencies:**

```bash
npm install
```

3. **Configure environment variables:**
   Create `.env` file based on `.env.example`:

```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=edunova
DB_PORT=3306

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_in_production

# Email (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

4. **Create database:**

```sql
CREATE DATABASE edunova CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
```

5. **Run database migrations:**
   (Execute SQL schema files to create tables)

6. **Start development server:**

```bash
npm run dev
```

Server runs on `http://localhost:5000`

### Frontend Setup

1. **Navigate to Frontend directory:**

```bash
cd Frontend
```

2. **Install dependencies:**

```bash
npm install
```

3. **Configure environment variables:**
   Create `.env` file:

```env
REACT_APP_API_URL=http://localhost:5000/api
DISABLE_ESLINT_PLUGIN=true
```

4. **Start development server:**

```bash
npm start
```

Application runs on `http://localhost:3000`

### Database Seeding (Optional)

```bash
cd Backend
npm run seed          # Seed database with sample data
npm run create-admin  # Create first admin user
npm run stats         # View database statistics
```

### Production Build

**Frontend:**

```bash
cd Frontend
npm run build
```

Creates optimized production build in `Frontend/build/`

**Backend:**

```bash
cd Backend
npm start
```

Runs server in production mode

---

## 🧪 Testing & Development

### Available Scripts

**Backend:**

```bash
npm start           # Start production server
npm run dev         # Start with nodemon (auto-reload)
npm run create-admin # Create admin user
npm run seed        # Seed database
npm run clean       # Clean database
npm run reset       # Clean and reseed
npm run stats       # Show database stats
```

**Frontend:**

```bash
npm start           # Start development server
npm run build       # Production build
npm test            # Run tests
npm run eject       # Eject from Create React App
```

### Testing Endpoints

**Using curl:**

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get profile (with token)
curl http://localhost:5000/api/profile/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Using Postman:**

1. Import API collection
2. Set base URL: `http://localhost:5000/api`
3. Login to get token
4. Add token to Authorization header for protected routes

### Debugging

**Backend Logs:**

- Morgan logs all HTTP requests
- Console logs in controllers show detailed flow
- Error stack traces in development mode

**Frontend Debugging:**

- React DevTools for component inspection
- Redux DevTools (if Redux is added)
- Browser console for API responses
- Network tab for request/response inspection

---

## 📦 Dependencies

### Backend Dependencies

**Core:**

- `express` (5.1.0) - Web framework
- `mysql2` (3.15.3) - MySQL driver with promises
- `dotenv` (17.2.3) - Environment variables
- `cors` (2.8.5) - CORS middleware
- `helmet` (8.1.0) - Security headers
- `morgan` (1.10.1) - HTTP logging

**Authentication:**

- `jsonwebtoken` (9.0.2) - JWT tokens
- `bcryptjs` (3.0.3) - Password hashing
- `google-auth-library` (10.5.0) - Google OAuth

**File Handling:**

- `multer` (2.0.2) - File uploads

**Email:**

- `nodemailer` (7.0.10) - Email sending

**Utilities:**

- `crypto` (1.0.1) - Cryptographic functions
- `node-fetch` (3.3.2) - HTTP requests

**Development:**

- `nodemon` (3.1.10) - Auto-reload server

### Frontend Dependencies

**Core:**

- `react` (18.3.1) - UI library
- `react-dom` (18.3.1) - React DOM rendering
- `react-router-dom` (6.26.2) - Routing
- `axios` (1.7.7) - HTTP client

**UI Components:**

- `react-icons` (5.3.0) - Icon library
- `sweetalert2` (11.26.3) - Beautiful alerts
- `framer-motion` (11.5.4) - Animations

**PDF Handling:**

- `pdfjs-dist` (3.11.174) - PDF rendering
- `jspdf` (4.0.0) - PDF generation
- `jspdf-autotable` (5.0.7) - PDF tables

**Authentication:**

- `@react-oauth/google` (0.12.2) - Google OAuth
- `bcryptjs` (3.0.3) - Password utilities

**Firebase:**

- `firebase` (12.5.0) - Firebase integration

**Utilities:**

- `node-fetch` (3.3.2) - Fetch polyfill
- `web-vitals` (3.5.2) - Performance metrics

**Development:**

- `react-scripts` (5.0.1) - Create React App scripts
- `@testing-library/react` (16.0.1) - Testing utilities
- `@testing-library/jest-dom` (6.5.0) - Jest matchers

---

## 🔒 Security Considerations

### Implemented Security Measures

1. **Password Security**

   - Bcrypt hashing with 10 salt rounds
   - Minimum 6 characters requirement
   - No plain text storage
   - Secure password reset flow

2. **JWT Security**

   - Signed tokens with secret key
   - 24-hour expiration
   - Token verification on every request
   - Secure token storage (localStorage)

3. **SQL Injection Prevention**

   - Parameterized queries throughout
   - No string concatenation in SQL
   - Input sanitization

4. **XSS Protection**

   - Helmet middleware
   - Content Security Policy headers
   - Input validation and sanitization

5. **CORS Configuration**

   - Restricted to allowed origins
   - Credentials support enabled
   - Preflight request handling

6. **File Upload Security**

   - File type validation
   - Size limits (500MB)
   - Secure file storage
   - Path traversal prevention

7. **Email Verification**
   - Required before login
   - Token-based verification
   - Expiring verification links

### Security Best Practices

**For Production:**

1. **Environment Variables**

   - Never commit `.env` files
   - Use strong JWT_SECRET (32+ characters)
   - Rotate secrets regularly

2. **HTTPS**

   - Enable SSL/TLS certificates
   - Redirect HTTP to HTTPS
   - Secure cookie flags

3. **Rate Limiting**

   - Add express-rate-limit
   - Limit login attempts
   - API request throttling

4. **Database Security**

   - Use separate DB user with limited privileges
   - Enable MySQL SSL connections
   - Regular backups
   - Encrypted backups

5. **Session Management**

   - Implement refresh tokens
   - Token blacklisting on logout
   - Detect concurrent sessions

6. **Input Validation**

   - Validate all user inputs
   - Sanitize HTML content
   - Validate file uploads

7. **Error Handling**

   - Don't expose stack traces in production
   - Generic error messages to users
   - Detailed logging for debugging

8. **Monitoring**
   - Log suspicious activities
   - Monitor failed login attempts
   - Track API usage patterns

---

## 🌐 Deployment Guide

### Backend Deployment

**Recommended Platforms:**

- Heroku
- DigitalOcean
- AWS EC2
- Google Cloud Platform
- Railway

**Deployment Steps:**

1. **Set production environment variables**
2. **Configure production database**
3. **Set NODE_ENV=production**
4. **Use process manager (PM2)**

```bash
npm install -g pm2
pm2 start server.js --name edunova-backend
pm2 save
pm2 startup
```

5. **Configure reverse proxy (Nginx)**

```nginx
server {
    listen 80;
    server_name api.edunova.tn;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Frontend Deployment

**Recommended Platforms:**

- Vercel (recommended for React)
- Netlify
- AWS S3 + CloudFront
- GitHub Pages

**Build for Production:**

```bash
cd Frontend
npm run build
```

**Vercel Deployment:**

```bash
npm install -g vercel
vercel --prod
```

**Environment Variables:**

- Set `REACT_APP_API_URL` to production API URL
- Configure in platform dashboard

### Database Deployment

**Recommended Services:**

- AWS RDS
- DigitalOcean Managed Databases
- Google Cloud SQL
- PlanetScale

**Migration Steps:**

1. Export local database schema
2. Create production database
3. Import schema
4. Seed initial data (admin user)
5. Configure connection pooling
6. Enable SSL connections

### Post-Deployment Checklist

- [ ] Test all API endpoints
- [ ] Verify authentication flow
- [ ] Test file uploads
- [ ] Check email delivery
- [ ] Verify CORS configuration
- [ ] Test all user roles
- [ ] Monitor error logs
- [ ] Set up database backups
- [ ] Configure SSL certificates
- [ ] Set up monitoring (Sentry, LogRocket)
- [ ] Performance testing
- [ ] Security audit

---

## 🐛 Common Issues & Solutions

### Backend Issues

**1. Database Connection Failed**

```
Error: ER_ACCESS_DENIED_ERROR
```

**Solution:**

- Check DB credentials in `.env`
- Verify MySQL is running
- Check user permissions
- Test connection: `mysql -u root -p`

**2. Token Expired/Invalid**

```
Error: 401 Unauthorized - Token expired
```

**Solution:**

- Token expires after 24h
- Re-login to get new token
- Check JWT_SECRET matches between environments

**3. CORS Error**

```
Error: CORS policy blocked
```

**Solution:**

- Add frontend URL to CORS whitelist in `server.js`
- Check credentials: true in CORS config
- Verify Authorization header format

**4. File Upload Failed**

```
Error: File too large
```

**Solution:**

- Check file size limit in multer config
- Increase express body parser limit
- Verify disk space

### Frontend Issues

**1. API Connection Failed**

```
Error: Network Error
```

**Solution:**

- Verify backend is running
- Check `REACT_APP_API_URL` in `.env`
- Check CORS configuration
- Inspect network tab for details

**2. Login Redirect Loop**

```
Keeps redirecting to login
```

**Solution:**

- Check token storage in localStorage
- Verify token format: `Bearer <token>`
- Check authMiddleware on backend
- Clear localStorage and re-login

**3. PDF Not Loading**

```
Error: Failed to load PDF
```

**Solution:**

- Check file path in database
- Verify file exists in uploads folder
- Check CORS headers for PDF endpoint
- Verify Content-Type header

**4. Theme Not Persisting**

```
Theme resets on refresh
```

**Solution:**

- Check localStorage for 'edunova-theme'
- Verify ThemeContext initialization
- Check browser localStorage permissions

---

## 📈 Performance Optimization

### Backend Optimizations

1. **Database Connection Pooling**

   - Reuses connections
   - Reduces connection overhead
   - Configurable pool size (default: 10)

2. **Query Optimization**

   - Indexed columns (email, id)
   - Efficient JOIN queries
   - Pagination for large datasets
   - SELECT only needed columns

3. **Caching Strategy** (Future Enhancement)

   - Redis for session storage
   - Cache frequently accessed data
   - Cache invalidation on updates

4. **File Serving**
   - Static file serving with Express
   - CDN integration for uploads
   - Compression middleware (gzip)

### Frontend Optimizations

1. **Code Splitting**

   - React.lazy() for route-based splitting
   - Dynamic imports for heavy components
   - Reduces initial bundle size

2. **Image Optimization**

   - Lazy loading images
   - Responsive images
   - WebP format support
   - Avatar caching

3. **API Call Optimization**

   - Debouncing search inputs
   - Request cancellation
   - Optimistic UI updates
   - Local state caching

4. **Bundle Optimization**
   - Tree shaking unused code
   - Minification in production
   - Source map generation
   - Chunk splitting

### Monitoring & Analytics

**Recommended Tools:**

- **Backend**: PM2 monitoring, New Relic, Datadog
- **Frontend**: Google Analytics, Sentry, LogRocket
- **Database**: MySQL slow query log, Percona Monitoring
- **Performance**: Lighthouse, WebPageTest

---

## 🔄 Future Enhancements

### Planned Features

1. **Real-time Features**

   - WebSocket integration for live chat
   - Real-time notifications
   - Live quiz sessions
   - Collaborative whiteboards

2. **Advanced Learning Features**

   - Video conferencing integration (Zoom/Jitsi)
   - Interactive coding exercises
   - Peer review system
   - Discussion forums
   - Study groups

3. **Gamification**

   - Achievement system expansion
   - Leaderboards
   - Points and rewards
   - Streak tracking
   - Challenges and competitions

4. **Mobile Application**

   - React Native mobile app
   - Offline mode
   - Push notifications
   - Mobile-optimized UI

5. **Analytics Enhancement**

   - Advanced reporting
   - Predictive analytics
   - Learning path recommendations
   - Performance insights
   - Export to Excel/PDF

6. **Content Management**

   - Rich text editor for lessons
   - Video hosting integration
   - Interactive presentations
   - 3D model viewer
   - Code playground

7. **Accessibility**

   - Screen reader support
   - Keyboard navigation
   - High contrast mode
   - Text-to-speech
   - Multiple language support

8. **Payment Integration** (If Monetized)

   - Stripe/PayPal integration
   - Subscription management
   - Course marketplace
   - Certificates for purchase

9. **AI Enhancements**

   - Personalized learning paths
   - Automated grading for essays
   - Content recommendations
   - Plagiarism detection
   - Smart study schedules

10. **Administrative Tools**
    - Bulk user import/export
    - Advanced role management
    - Custom permissions
    - Audit logs
    - System health dashboard

---

## 🤝 Contributing Guidelines

### Development Workflow

1. **Fork the repository**
2. **Create feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make changes and commit**
   ```bash
   git commit -m "Add amazing feature"
   ```
4. **Push to branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open Pull Request**

### Code Standards

**JavaScript/React:**

- Use ES6+ syntax
- Functional components with hooks
- Meaningful variable names
- Comment complex logic
- Follow existing code style

**CSS:**

- Use CSS variables for theming
- Mobile-first responsive design
- BEM naming convention (optional)
- Avoid inline styles

**Git Commits:**

- Clear, descriptive messages
- Present tense ("Add feature" not "Added feature")
- Reference issue numbers when applicable

### Testing Requirements

- Write unit tests for new features
- Test all user roles
- Test error scenarios
- Cross-browser testing
- Mobile responsiveness testing

---

## 📞 Support & Contact

### Documentation

- **Main README**: `README.md`
- **Technical Docs**: `DOCUMENTATION_EDUNOVA.md`
- **Backend Dev Guide**: `Backend/README_DEV.md`
- **This Index**: `PROJECT_INDEX.md`

### Getting Help

1. **Check Documentation**: Review all README files
2. **Search Issues**: Look for similar problems
3. **Debug Logs**: Check console and server logs
4. **Test Endpoints**: Use provided test scripts
5. **Create Issue**: If problem persists

### Project Information

- **Version**: 1.0.0
- **License**: MIT (or as specified)
- **Author**: Emna Benhazem
- **Repository**: [GitHub Link]
- **Demo**: [Live Demo URL]

---

## 📝 Changelog

### Version 1.0.0 (Current)

**Features:**

- ✅ Complete authentication system
- ✅ Multi-role user management
- ✅ Course management system
- ✅ Quiz and assessment system
- ✅ Messaging system
- ✅ Notification system
- ✅ AI assistant integration
- ✅ Theme system (light/dark)
- ✅ Avatar system
- ✅ Statistics and analytics
- ✅ File upload and management
- ✅ Email verification
- ✅ Password reset
- ✅ Google OAuth login

**Technical:**

- ✅ React 18 frontend
- ✅ Express 5 backend
- ✅ MySQL database
- ✅ JWT authentication
- ✅ RESTful API
- ✅ Responsive design
- ✅ Security best practices

---

## 🎯 Project Goals & Vision

### Mission Statement

EduNova aims to democratize quality education in Tunisia by providing a free, modern, and accessible e-learning platform that leverages AI to enhance the learning experience.

### Core Values

1. **Accessibility**: Free and open to all
2. **Quality**: High-quality educational content
3. **Innovation**: Cutting-edge technology integration
4. **Community**: Collaborative learning environment
5. **Inclusivity**: Support for diverse learning styles

### Target Audience

- **Students**: High school and university students in Tunisia
- **Teachers**: Educators seeking modern teaching tools
- **Institutions**: Schools and universities needing LMS solutions

### Success Metrics

- User engagement and retention
- Course completion rates
- Student performance improvement
- Teacher satisfaction
- Platform stability and uptime

---

## 📚 Additional Resources

### Learning Resources

- **React Documentation**: https://react.dev
- **Express.js Guide**: https://expressjs.com
- **MySQL Documentation**: https://dev.mysql.com/doc
- **JWT Introduction**: https://jwt.io/introduction

### Tools & Libraries

- **Postman**: API testing
- **MySQL Workbench**: Database management
- **VS Code**: Recommended IDE
- **Git**: Version control
- **npm**: Package management

### Community

- **Stack Overflow**: Technical questions
- **GitHub Discussions**: Feature requests
- **Discord/Slack**: Community chat (if available)

---

## ✅ Quick Reference

### Default Ports

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000
- **MySQL**: localhost:3306

### Default Credentials (Development)

Create admin user with:

```bash
cd Backend
npm run create-admin
```

### Important Files

- **Backend Config**: `Backend/.env`
- **Frontend Config**: `Frontend/.env`
- **Database Schema**: Check migration files
- **API Routes**: `Backend/server.js`
- **App Routes**: `Frontend/src/App.js`

### Key Commands

```bash
# Backend
npm run dev          # Start development server
npm run create-admin # Create admin user
npm run seed         # Seed database

# Frontend
npm start            # Start development server
npm run build        # Production build
```

---

**Last Updated**: January 7, 2026  
**Document Version**: 1.0  
**Project Version**: 1.0.0

---

_This document provides a comprehensive index of the EduNova project. For specific implementation details, refer to the individual module documentation and code comments._
