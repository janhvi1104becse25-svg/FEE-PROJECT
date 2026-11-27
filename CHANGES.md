# Everything added in the upgrade

## Frontend (React)
**New components:** InputField, Toast, Modal (+ConfirmModal), PageState, Pagination, SmartMatches
**New hooks:** useForm, useAsync, useDebounce, useLiveNotifications
**New utils/services:** validators.js, mockService.js (Java API + mock fallback), notificationStore.js

**CE-2 upgrades**
1. Reusable InputField + validation (Login, Register, Forgot Password, Add Skill, Edit Profile, Request form)
2. Toast notifications (no alert/confirm)
3. Modals: delete/remove/reject/cancel confirm + Request Exchange form
4. Loading spinner + error message + "Try again" on all 11 data pages (`?error=1` to demo)
5. Browse: level + type filter, sort (Newest, A-Z, Z-A), 400 ms debounced search, pagination (6/page), clear filters, `?q=` prefill
6. Request Exchange works: validated modal, saved, Exchanges > Sent tab, cancel, duplicate blocked

**Advanced features**
7. Smart Match on Dashboard (match %, reasons, link to Browse)
8. Live notifications: teacher auto-reply toast, sidebar unread badge, Sent -> Active
9. "Java API online / Demo mode" badge in navbar
10. Exchanges: Sent status badges (waiting / accepted / declined), Active tab shows accepted requests
11. Dashboard recent activity shows request status

**Data:** skills 5 -> 15 (level, type, teacher, date, description)

## Backend (core Java, `backend/`)
Person, Student, Skill, Rating, Badge (enum), Leaderboard, SearchSuggester, ExchangeRequest, Notification, Store, MatchService, ResponderService, Json, Main,
ApiException / ValidationException / DuplicateRequestException.
Endpoints: /health, /skills, /matches, /requests (GET/POST/DELETE), /notifications, /suggest, /ratings (GET/POST), /leaderboard, /badges.
Concepts: enum + EnumSet, PriorityQueue, TreeMap, OOP, exceptions, collections, streams+lambdas, multithreading (ScheduledExecutorService, synchronized), file handling.
Run: `backend/run.bat` (Windows) or `backend/run.sh`.

## New in this round (frontend + Java)
- Search type-ahead dropdown on Browse (keyboard + mouse), served by `SearchSuggester`
- "Rate teacher" modal with star picker on accepted exchanges; Java returns any newly unlocked badge -> toast
- Dashboard: Top Teachers leaderboard + "Your badges" (earned / locked)

## Tested
38 browser checks (CE-2) + 18 (Java backend, Smart Match, live notifications, offline) + 18 (suggestions, ratings, badges, leaderboard), all passing.

