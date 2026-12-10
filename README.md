# Blog Management Application

You can create, view, edit and delete blog posts. Each post has a title, a description, a cover image and a publish date, and everything is stored in MySQL.

| Layer    | Tech                                                |
| -------- | --------------------------------------------------- |
| Frontend | React 19 + Vite, React Router                        |
| Backend  | Node.js + Express (REST API), Multer for uploads     |
| Database | MySQL (via `mysql2` connection pool)                 |

## Features

- **Full CRUD:** add, edit and delete posts. Every change is written to MySQL.
- **Homepage:** lists all posts, newest publish date first. The latest post is featured, and there is an instant search box.
- **Post detail page:** shows the full image, date, reading time and the description with its paragraphs kept.
- **Image upload:** choose a JPG/PNG/WEBP/GIF image up to 2 MB. The form shows the current image when editing. Files get random names on the server, and old images are deleted when a post's image is replaced or the post is deleted.
- **Form validation on both sides:**
  - Client: required fields, length checks, valid date, and image type/size checks. Field errors appear when the form is submitted.
  - Server: the same rules are enforced again (`422` with per-field errors, which the form shows next to each field).
- **UX details:** loading skeletons, empty/error/404 states, a delete confirmation dialog, toast notifications and a responsive layout.

## How the app works

1. The pages in `frontend/src/pages/` show the post list, details, and forms.
2. `PostForm.jsx` collects the title, description, publish date, and image, then checks the input.
3. `frontend/src/api/posts.js` sends the form to the REST API.
4. The Express backend checks the data again, saves the image in `backend/uploads/`, and saves the post in MySQL.

## Project structure

```
blog-management-app/
├── database/
│   └── schema.sql              # MySQL database + posts table
├── backend/
│   ├── .env.example
│   ├── uploads/                # uploaded images (served at /uploads)
│   └── src/
│       ├── server.js           # app setup, CORS, static files, startup
│       ├── config/db.js        # MySQL connection pool
│       ├── routes/postRoutes.js
│       ├── controllers/postController.js
│       └── middleware/
│           ├── upload.js       # Multer config (type/size limits, file names)
│           ├── validatePost.js # server-side validation
│           └── errorHandler.js
└── frontend/
    ├── .env.example
    └── src/
        ├── api/posts.js        # fetch wrapper for the REST API
        ├── styles/global.css   # shared colors, fonts, reset and buttons
        ├── components/         # components and their CSS files
        ├── pages/              # pages and their CSS files
        ├── context/ToastContext.jsx + ToastContext.css
        └── utils/              # validation + date/text formatting
```

Component and page styles live beside the code they style, so each stylesheet is easier to find and update.

## Prerequisites

- Node.js 18 or newer
- MySQL 8 (or MariaDB 10.6+)

## Setup

### 1. Create the database

```bash
mysql -u root -p < database/schema.sql
```

In PowerShell, run `Get-Content .\database\schema.sql | mysql -u root -p` instead.

This creates the `blog_management` database and the `posts` table.

### 2. Start the backend

```bash
cd backend
cp .env.example .env        # then set DB_USER / DB_PASSWORD for your MySQL
npm install
npm run dev                 # or: npm start
```

The API runs on **http://localhost:5000**. You should see `Connected to MySQL`.

### 3. Start the frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open **http://localhost:5173**.

> On Windows, use `Copy-Item .env.example .env` in PowerShell or `copy .env.example .env` in Command Prompt instead of `cp`.

## Environment variables

**backend/.env**

| Variable            | Default                  | Description                    |
| ------------------- | ------------------------ | ------------------------------ |
| `PORT`              | `5000`                   | API port                       |
| `CLIENT_URL`        | `http://localhost:5173`  | Frontend origin allowed by CORS |
| `DB_HOST`           | `localhost`              | MySQL host                     |
| `DB_PORT`           | `3306`                   | MySQL port                     |
| `DB_USER`           | `root`                   | MySQL user                     |
| `DB_PASSWORD`       |                          | MySQL password                 |
| `DB_NAME`           | `blog_management`        | Database name                  |
| `MAX_IMAGE_SIZE_MB` | `2`                      | Upload size limit              |

**frontend/.env**

| Variable       | Default                      | Description      |
| -------------- | ---------------------------- | ---------------- |
| `VITE_API_URL` | `http://localhost:5000/api`  | API base URL     |

## REST API

Base URL: `http://localhost:5000/api`

| Method | Endpoint      | Body                                        | Description          |
| ------ | ------------- | ------------------------------------------- | -------------------- |
| GET    | `/posts`      | –                                           | List all posts       |
| GET    | `/posts/:id`  | –                                           | Get one post         |
| POST   | `/posts`      | `multipart/form-data`: title, description, publish_date, image (required) | Create a post |
| PUT    | `/posts/:id`  | `multipart/form-data`: title, description, publish_date, image (optional) | Update a post |
| DELETE | `/posts/:id`  | –                                           | Delete a post and its image |
| GET    | `/health`     | –                                           | Health check         |

### Validation rules

| Field          | Rule                                                  |
| -------------- | ----------------------------------------------------- |
| `title`        | required, 3–200 characters                            |
| `description`  | required, 10–20,000 characters                        |
| `publish_date` | required, a real date in `YYYY-MM-DD` format          |
| `image`        | required on create, optional on update; JPG/PNG/WEBP/GIF, ≤ 2 MB |

### Example responses

```json
// 201 Created
{
  "success": true,
  "message": "Post created",
  "data": {
    "id": 1,
    "title": "First post",
    "description": "This is the first blog post body.",
    "image": "1733650000000-a1b2c3d4e5f6.jpg",
    "image_url": "http://localhost:5000/uploads/1733650000000-a1b2c3d4e5f6.jpg",
    "publish_date": "2026-12-08",
    "created_at": "2026-12-08 14:55:46",
    "updated_at": "2026-12-08 14:55:46"
  }
}

// 422 Unprocessable Entity
{
  "success": false,
  "message": "Validation failed",
  "errors": { "title": "Title is required", "image": "Image is required" }
}
```

Other status codes: `400` (invalid id, wrong file type, file too large), `404` (post not found), `500` (server error).

### Try it with curl

```bash
curl -X POST http://localhost:5000/api/posts \
  -F "title=Hello world" \
  -F "description=My first post from the API." \
  -F "publish_date=2026-12-08" \
  -F "image=@/path/to/photo.jpg"
```

## Design decisions

- **Images on disk, file name in MySQL.** The database stays small, and Express serves the files as static assets. If the database write fails, the uploaded file is removed so no orphan files are left behind.
- **Validation in both places.** The client gives instant feedback. The server is the source of truth, and its field errors are mapped back onto the form.
- **Parameterised SQL queries** (`?` placeholders) everywhere, which prevents SQL injection.
- **`dateStrings: true`** in the MySQL pool, so publish dates come back exactly as stored with no timezone shifts.
