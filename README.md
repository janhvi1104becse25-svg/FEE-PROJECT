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

## CE-2 upgrades

| # | Feature | Where |
|---|---------|-------|
| 1 | Reusable `InputField` + validation (email, password length, empty checks, error under each field) | `components/InputField.jsx`, `hooks/useForm.js`, `utils/validators.js` — used in Login, Register, Forgot Password, Add Skill, Edit Profile, Request Exchange |
| 2 | Toast notifications (no `alert` / `window.confirm`) | `components/Toast.jsx` (`useToast()`), provider in `main.jsx` |
| 3 | Modals: delete confirm + Request Exchange form | `components/Modal.jsx` (`Modal`, `ConfirmModal`) |
| 4 | Loading + error states on every page | `hooks/useAsync.js`, `components/PageState.jsx`, `services/mockService.js` |
| 5 | Browse page: level/type filter, sort (newest, A-Z, Z-A), debounced search, pagination | `pages/BrowseSkills.jsx`, `hooks/useDebounce.js`, `components/Pagination.jsx` |
| 6 | Request Exchange actually sends a request (saved in localStorage, shown in Exchanges → Sent, cancellable) | `pages/BrowseSkills.jsx`, `pages/Exchanges.jsx`, `services/mockService.js` |

Demo tip: add `?error=1` to any page URL (e.g. `/browse-skills?error=1`) to force the error state and test the "Try again" button.

## Java backend + advanced features

A core-Java backend lives in `backend/` (see `backend/README.md`). Start it with `backend/run.bat` (Windows) or `backend/run.sh`, then run `npm run dev` as usual. If it is not running, the app falls back to mock data automatically ("Demo mode" badge in the navbar).

| Feature | What it does | Where |
|---|---|---|
| **Smart Match** | Dashboard ranks skills by how well they fit what you want to learn, with reasons and a match %, scored by Java Streams. "Request exchange" opens Browse pre-searched. | `MatchService.java`, `components/SmartMatches.jsx` |
| **Live notifications** | After you send a request, a Java background thread (the "teacher") replies in about 8 s. A toast appears on any page, the sidebar badge updates, and Exchanges moves it to Active. | `ResponderService.java`, `services/notificationStore.js`, `hooks/useLiveNotifications.js` |
| **Java API status badge** | Navbar shows "Java API online" or "Demo mode". | `components/Navbar.jsx` |
