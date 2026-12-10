https://paw-prints-rosy.vercel.app

# Paw Prints — Pet Care & Health Records

Paw Prints is a MERN application for pet profiles, health history, symptom-reference screening, vaccination records, vet appointments, medical documents, community posts, care information and emergency guidance.

> The symptom checker is a basic, rule-based reference tool. It is not an AI model, does not calculate clinical probabilities and cannot diagnose or prescribe treatment. Always use a licensed veterinarian for medical decisions.

## Stack

- Frontend: React 18, React Router, Axios, Chart.js
- Backend: Node.js, Express, MongoDB, Mongoose
- Authentication: bcrypt password hashing and JWT
- Uploads: Multer (pet images up to 5 MB; medical PDFs/images up to 10 MB)

## Requirements

- Node.js 18 or newer
- npm
- MongoDB Community Server or a MongoDB Atlas database

## Run locally

1. Create your backend environment file:

   ```bash
   cd backend
   cp .env.example .env
   ```

   On Windows PowerShell use `Copy-Item .env.example .env`.

2. Edit `backend/.env` and set a real MongoDB connection string and a long random JWT secret. Do not commit this file.

   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/pawprints
   JWT_SECRET=replace-with-a-long-random-secret
   CLIENT_ORIGIN=http://localhost:3000
   ```

3. Install and start the backend in one terminal:

   ```bash
   cd backend
   npm install
   npm run dev
   ```

4. Install and start the frontend in a second terminal:

   ```bash
   cd frontend
   npm install
   npm start
   ```

5. Open `http://localhost:3000`. Check backend health at `http://localhost:5000/api/health`.

You can also run the root `start-windows.bat` on Windows or `./start-mac-linux.sh` on macOS/Linux.

## Included modules

- Account registration, login and protected routes
- Pet profiles with image uploads and editing
- Overview dashboard and health charts
- Symptom reference screening with saved history
- Vaccination records and upcoming due-date reminders
- Vet appointment booking and cancellation
- Medical record uploads and viewing
- Community posts, comments, category filters and likes
- Care information and emergency guidance with a saved clinic phone number
- Admin dashboard, user management and appointment status management

## Admin access

Public registration always creates a standard user. To grant administrator access, update the intended user's `role` to `admin` directly in your trusted MongoDB administration tool. Never expose an admin role selector in public registration.

## Deploy frontend to Vercel

1. Push this project to a Git repository.
2. In Vercel, import the repository and set **Root Directory** to `frontend`.
3. Framework preset: Create React App. Build command: `npm run build`. Output directory: `build`.
4. Add environment variable `REACT_APP_API_URL` with the deployed backend origin only, for example `https://paw-prints-api.onrender.com` (do not add `/api`).
5. Deploy. The included `frontend/vercel.json` supports client-side React Router routes.

## Deploy backend to Render

1. Create a Web Service from the same repository and set **Root Directory** to `backend`.
2. Build command: `npm install`. Start command: `npm start`.
3. Set `MONGO_URI` to your MongoDB Atlas connection string, `JWT_SECRET` to a strong random secret, and `CLIENT_ORIGIN` to your exact Vercel site origin.
4. The health check path is `/api/health`.
5. After deployment, set the Vercel `REACT_APP_API_URL` to the Render service origin and redeploy the frontend.

`render.yaml` is included as a starting point for Render configuration. Review the generated service settings before deploying.

## Production storage note

The current Multer implementation stores uploaded files on the backend filesystem. Many hosted free web services use ephemeral filesystems, so uploaded photos and medical records may disappear after a redeploy or instance restart. For production, attach persistent storage or move uploads to durable object storage (for example, S3 or Cloudinary) before relying on long-term document retention. The database and uploaded-file storage are separate services.

## Security notes

- `.env` files and uploaded files are excluded from Git.
- Public registration cannot assign privileged roles.
- API routes verify resource ownership for user-owned pets and records.
- Upload size and accepted MIME types are restricted.
- Use HTTPS and a unique JWT secret in production.
