# CareCheck

CareCheck is a React + Vite hospital-area inspection application with a Node.js/Express API and MySQL persistence. Use synthetic development data only. Do not enter patient information or connect this application to HIS or medical-record systems.

## Requirements

- Node.js 20+
- MySQL 8+

## Backend setup

1. Install backend dependencies from the existing manifest:

   ```powershell
   npm --prefix backend install
   ```

2. Copy `backend\.env.example` to `backend\.env`, then configure the database connection and a dedicated, least-privilege MySQL account. Set `INITIAL_ADMIN_USERNAME`, `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_FULL_NAME`, and `INITIAL_ADMIN_PASSWORD` in this local environment file. Use a strong password that meets the password policy. Never commit `.env` or share its values.

3. Create the database schema:

   ```text
   mysql -u root -p
   SOURCE backend/database/schema.sql;
   ```

   For an existing installation created before inspection snapshots were added, run the migration once after the schema:

   ```text
   SOURCE backend/database/migrations/001_inspection_result_snapshots.sql;
   ```

4. Seed the initial Checklist and create the first Admin:

   ```powershell
   npm --prefix backend run db:seed
   npm --prefix backend run admin:bootstrap
   ```

   The bootstrap script refuses to create another Admin once one exists, and the initial Admin must change the environment-provided password at first login. Admins create Inspector and Executive accounts in User Management; there is no public signup.

## Run locally

Start each process in a separate terminal:

```powershell
npm --prefix backend run dev
npm run dev
```

Vite proxies `/api` requests to `http://127.0.0.1:3001`. Open the Vite URL and choose a portal:

- `/login/admin`
- `/login/inspector`
- `/login/executive`

Dashboards are available at `/admin/dashboard`, `/inspector/dashboard`, and `/executive/dashboard`. The API authenticates with an opaque server-side session in an HttpOnly cookie; only a hash of the session token is stored in MySQL. The backend enforces portal-role matching and role permissions independently of the frontend.

Inspection images are limited to JPEG, PNG, or WebP, checked against their file signatures and stored outside the public directory. Configure `UPLOAD_DIR` and `MAX_IMAGE_BYTES` in `backend\.env` for the deployment environment.

## Validation

```powershell
npm run lint
npm run build
npm --prefix backend test
```

Database-backed login and authorization require a configured MySQL database and a bootstrapped Admin account.
