# SkillBridge — Student Skill Exchange Portal

A web platform where college students list skills they can teach and
skills they want to learn, then connect with peers for structured
skill-exchange sessions.

**Course:** Front End Engineering-II (25CSE0203) — BE CSE, 3rd Sem
**College:** Chitkara University Institute of Engineering & Technology

## Team
- Tarundeep — 2510991245
- Jashanjot — 2510991162
- Bhavishya Sharma — 2510991155

## Tech Stack
- React.js, React Router DOM, Axios
- Bootstrap 5, CSS3
- JavaScript (ES6+), React Hooks (useState, useEffect, useRef)
- Vite

## Running Locally
```bash
npm install
npm run dev
```
Then open the printed localhost URL (usually `http://localhost:5173`).

## Project Structure
```
src/
  components/   Shared UI (Sidebar, Navbar, DashboardLayout)
  pages/        One file per screen (Login, Dashboard, Profile, etc.)
  data/         Mock data used before backend integration
  services/     Axios instance, ready for backend API calls
  utils/        Small shared helpers (e.g. logged-in user display name)
```

## Implemented (Frontend)
- Authentication UI: Login, Register, Forgot Password
- Dashboard with stats and recent activity
- Profile module: view/edit profile, teach & learn skills, badges
- Skill module: add/edit/delete own skills, browse all skills
- Student discovery with search
- Friend system: requests, friend list, suggested students
- In-app chat: conversation list, message thread, seen/sent status
- Skill exchange workflow: incoming → active → completed → review
- Notifications with mark-as-read
- Admin dashboard: stats, user management

## Not Yet Implemented (Planned Next)
- Node.js + Express REST API
- MySQL database
- JWT authentication & bcrypt password hashing
- Cloudinary (real image upload) & EmailJS (real emails)

Currently the app runs entirely on mock data (`src/data/mockData.js`)
so the full UI/UX flow can be demoed before backend work begins.
