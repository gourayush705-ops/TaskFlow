# TaskFlow – Student Task Management Web Application

A full-stack MCA summer training project using HTML5, CSS3, JavaScript, Node.js, Express.js and SQLite.

## Features
- Create tasks with title, optional description and Low/Medium/High priority
- View total, completed and remaining task counts
- Mark tasks complete/incomplete
- Filter all, remaining and completed tasks
- Delete tasks after confirmation
- Store task data in SQLite
- Responsive layout for desktop and mobile

## Run locally
1. Install Node.js 18 or newer.
2. Open a terminal in this folder.
3. Run `npm install`
4. Run `npm start`
5. Open `http://localhost:3000`

## Deploy publicly (Render)
You will need your own GitHub and Render accounts.

1. Create a GitHub repository and upload the contents of this folder.
2. Sign in to Render and choose **New + → Web Service**.
3. Connect your GitHub repository.
4. Set:
   - Runtime: Node
   - Build Command: `npm install`
   - Start Command: `npm start`
5. Choose a Node-compatible service plan and deploy.
6. Render will provide a public URL ending in `onrender.com`.

### Important note about database storage
This project uses SQLite. On hosting services whose filesystem is temporary, tasks may be lost when the service restarts or redeploys. For persistent public use, attach a persistent disk/volume and set the environment variable `DATA_DIR` to its mounted path (for example `/var/data` on a host that supports that mount). Confirm the hosting provider's current pricing and disk requirements before choosing a plan.

## API endpoints
- `GET /api/tasks` – list all tasks
- `POST /api/tasks` – create a task
- `PATCH /api/tasks/:id` – update completion status
- `DELETE /api/tasks/:id` – delete a task

## Database table
`tasks(id, title, description, priority, completed, created_at)`

## Viva note
Describe only the features you have personally run and verified. The testing list in a report is a test plan until you execute it.
