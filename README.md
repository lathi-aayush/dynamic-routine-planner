# Dynamic Routine Planner & Timetable Optimizer

A flexible weekly routine and timetable planning interface designed to balance intense academic preparation, technical skill development, personal wellness, and burnout prevention.

## Highlights
- **Interactive Weekly Schedule Canvas:** Intuitive drag-and-drop timeline grid for daily block scheduling.
- **Academic Deadlines:** Dedicated tracking for upcoming milestones including GATE (109-day countdown) and College Exams (30-day countdown).
- **Attendance & Commitment Guard:** Preserves non-negotiable sessions (Machine Learning and Lab practicals) while identifying flexible theory slots.
- **Burnout Mitigation:** Reserves fixed windows for daily commutes, morning prep, recovery meals, running/cardio, and guilt-free leisure.
- **Collision Detection:** Automatic overlap checking across planned commitments.
- **Cloudflare D1 Persistence:** Persistent multi-account database with individual email login isolation (`users`, `auth_sessions`, `schedules`, `snapshots`).

## Cloudflare D1 Setup & Usage

### 1. Local Development
```bash
# Initialize local D1 database schema
npm run db:init

# Start local server with bound D1 database
npm run dev
```

### 2. Multi-Account Sync
- Each user signs in using their email address.
- Routines are automatically isolated per `user_id` in the D1 database.
- Logging in as different email credentials will load and sync their respective individual timetables without cross-contamination.

### 3. Remote Cloudflare Deployment
```bash
# Create remote D1 database
npx wrangler d1 create routine-planner-db

# Initialize remote schema
npm run db:remote-init

# Deploy Pages
npm run deploy
```
