# TASKORA backend + your existing frontend

## What is in your uploaded frontend
The actual UI is `index.html` + `style.css` + `script.js` (Vanilla JavaScript served by Vite on port 3000). `src/App.tsx` is empty and is not used by the current `index.html`. The current script saves tasks, categories, preferences and focus totals in `localStorage`.

## Database setup (recommended: separate app user, not root)
1. Open MySQL Workbench and connect to your local MySQL instance.
2. Open a new SQL tab and run `schema.sql` after replacing `CHANGE_THIS_TO_A_PASSWORD_YOU_CHOOSE` with a password you choose.
3. The SQL creates `taskora_db` and a dedicated `taskora_app` user. It does not change your root password.
4. In this backend folder, copy `.env.example` to `.env` (make sure the filename is exactly `.env`, not `.env.txt`).
5. Set `DB_USER=taskora_app`, `DB_PASSWORD=the same password you chose in schema.sql`, and set a JWT_SECRET with at least 32 characters. Do not share `.env` or commit it.

## Start the backend
In this folder:
```bash
npm install
npm run dev
```
Check `http://localhost:5000/api/health`; expected JSON is `{"status":"ok","database":"connected"}`.

## Start the frontend
In the original frontend folder, open another terminal:
```bash
npm install
npm run dev
```
Vite is configured for `http://localhost:3000`.

## API contract
- `POST /api/auth/register` JSON `{ "name":"...", "email":"...", "password":"..." }`
- `POST /api/auth/login` JSON `{ "email":"...", "password":"..." }`
- `GET /api/auth/me` (Bearer token)
- `PUT /api/auth/change-password` JSON `{ "currentPassword":"...", "newPassword":"..." }` (Bearer token)
- `GET/POST /api/tasks`; `PUT/DELETE /api/tasks/:id`
- `GET/POST/PUT/DELETE /api/categories`; `PUT/DELETE /api/categories/:id`
- `GET/PUT /api/settings`
- `GET/POST /api/focus`
- `GET /api/analytics`

All routes except register, login and health require `Authorization: Bearer <token>`. Each user's tasks/categories/settings/focus data is scoped to their account.

## Frontend integration pattern
Create `api.js` in the frontend root:
```js
const API_BASE = 'http://localhost:5000/api';
export function saveToken(token) { localStorage.setItem('taskora_token', token); }
export function getToken() { return localStorage.getItem('taskora_token'); }
export async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'API request failed');
  return data;
}
```
Example register:
```js
const result = await api('/auth/register', {
  method: 'POST',
  body: JSON.stringify({ name, email, password })
});
saveToken(result.token);
```
Example login:
```js
const result = await api('/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email, password })
});
saveToken(result.token);
```
Example load tasks:
```js
const { tasks } = await api('/tasks');
```
Example create task:
```js
const { task } = await api('/tasks', {
  method: 'POST',
  body: JSON.stringify({ id, title, description, deadline, priority, status, categoryId, createdAt, completedAt })
});
```

## Important frontend work still required
The backend is separate on purpose so you can integrate it yourself. Your current frontend does not yet contain login/register screens and its `loadFromStorage()` / `saveTasks()` / `saveCategories()` / `savePreferences()` / `saveFocusLog()` functions use localStorage. To use MySQL, replace those storage operations with async API calls and add login/register UI that calls `/api/auth/register` and `/api/auth/login`. Keep the existing visual design; add the auth screen as a separate entry state or modal. Load initial user data after login (`/tasks`, `/categories`, `/settings`, `/focus`) and update the UI state. The browser may store the JWT token; never store database credentials in frontend code.

## Notes
- Existing demo/seed tasks in localStorage are not automatically migrated. You can manually POST them to `/api/tasks` after signing in, or write a one-time import.
- This is a local development backend. Before public deployment, use HTTPS, secure secret management, rate limiting and stronger operational controls.
