# Library Manager WordPress Plugin

A complete WordPress plugin for managing a library of books with REST API and React admin interface.

## ✨ Features

**Full CRUD Operations**
- Create, Read, Update, Delete books
- Beautiful React admin interface
- Real-time updates

**REST API** (`/wp-json/library/v1/`)
- List books with pagination
- Filter by status, author, year
- Proper HTTP status codes
- Secure with nonces and permissions

**Database**
- Auto-creates table on activation
- Stores: Title, Author, Description, Year, Status
- Timestamps for auditing

**Security**
- WordPress nonce verification
- Permission checks (edit_posts capability)
- Input sanitization
- Prepared statements

## Installation

### 1. Upload Plugin
```bash
# Option A: Via WordPress Admin
1. Go to Plugins → Upload Plugin
2. Choose library-manager folder
3. Click Install

# Option B: Manual
1. Copy library-manager/ to wp-content/plugins/
2. Go to Plugins → Activate "Library Manager"
```

### 2. Database Setup
- Database table is created automatically on activation
- Table: `wp_library_books`

### 3. Access Admin
- Go to WordPress Admin
- Click **Library Manager** in sidebar
- Start managing books!

## Development

### Build React
```bash
cd admin
npm install
npm run build
```

### Development Mode
```bash
cd admin
npm run dev
```

## 📖 REST API Documentation

### Base URL
```
https://yoursite.com/wp-json/library/v1
```

### GET /books
List all books with optional filtering and pagination.

**Query Parameters:**
- `page` (int, optional) - Page number, default: 1
- `per_page` (int, optional) - Items per page, default: 20, max: 100
- `status` (string, optional) - Filter by status: available, borrowed, unavailable
- `author` (string, optional) - Filter by author name
- `year` (int, optional) - Filter by publication year

**Example:**
```bash
curl "https://yoursite.com/wp-json/library/v1/books?status=available&page=1"
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "title": "React Guide",
      "author": "John Doe",
      "description": "Learn React basics",
      "publication_year": 2024,
      "status": "available",
      "created_at": "2024-12-04 10:00:00",
      "updated_at": "2024-12-04 10:00:00"
    }
  ],
  "page": 1,
  "per_page": 20
}
```

---

### GET /books/{id}
Get a single book by ID.

**Example:**
```bash
curl "https://yoursite.com/wp-json/library/v1/books/1"
```

**Response (200 OK):**
```json
{
  "id": 1,
  "title": "React Guide",
  "author": "John Doe",
  "description": "Learn React basics",
  "publication_year": 2024,
  "status": "available",
  "created_at": "2024-12-04 10:00:00",
  "updated_at": "2024-12-04 10:00:00"
}
```

**Error (404 Not Found):**
```json
{
  "error": "Not found"
}
```

---

### POST /books
Create a new book.

**Requirements:**
- User must have `edit_posts` capability
- Nonce required in header: `X-WP-Nonce`

**Request Body:**
```json
{
  "title": "React Guide",
  "author": "John Doe",
  "description": "Learn React basics",
  "publication_year": 2024,
  "status": "available"
}
```

**Example:**
```bash
curl -X POST "https://yoursite.com/wp-json/library/v1/books" \
  -H "X-WP-Nonce: your-nonce" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "React Guide",
    "author": "John Doe",
    "description": "Learn React",
    "publication_year": 2024,
    "status": "available"
  }'
```

**Response (201 Created):**
```json
{
  "id": 1,
  "title": "React Guide",
  "author": "John Doe",
  "description": "Learn React",
  "publication_year": 2024,
  "status": "available",
  "created_at": "2024-12-04 10:00:00",
  "updated_at": "2024-12-04 10:00:00"
}
```

**Validation Errors (400 Bad Request):**
```json
{
  "error": "title required"
}
```

---

### PUT /books/{id}
Update an existing book.

**Requirements:**
- User must have `edit_posts` capability
- Nonce required in header: `X-WP-Nonce`

**Request Body:**
```json
{
  "title": "React Advanced",
  "status": "borrowed"
}
```

**Example:**
```bash
curl -X PUT "https://yoursite.com/wp-json/library/v1/books/1" \
  -H "X-WP-Nonce: your-nonce" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "React Advanced"
  }'
```

**Response (200 OK):**
```json
{
  "id": 1,
  "title": "React Advanced",
  "author": "John Doe",
  "description": "Learn React",
  "publication_year": 2024,
  "status": "available",
  "created_at": "2024-12-04 10:00:00",
  "updated_at": "2024-12-04 10:00:00"
}
```

---

### DELETE /books/{id}
Delete a book.

**Requirements:**
- User must have `edit_posts` capability
- Nonce required in header: `X-WP-Nonce`

**Example:**
```bash
curl -X DELETE "https://yoursite.com/wp-json/library/v1/books/1" \
  -H "X-WP-Nonce: your-nonce"
```

**Response (204 No Content):**
```
(Empty response body)
```

**Error (404 Not Found):**
```json
{
  "error": "Not found"
}
```

---

## 📊 Database Schema

```sql
CREATE TABLE wp_library_books (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description LONGTEXT,
  author VARCHAR(255),
  publication_year INT,
  status ENUM('available','borrowed','unavailable') DEFAULT 'available',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);
```

## 🎨 UI Features

### Admin Dashboard
- **Book List View**
  - Display all books in cards
  - Color-coded status badges
  - Edit and Delete buttons
  - Pagination ready

- **Add Book Form**
  - Title, Author, Description, Year, Status
  - Form validation
  - Success notifications

- **Edit Book Form**
  - Auto-loads book data
  - Update any field
  - Cancel option

- **Status Colors**
  - 🟢 Available (Green)
  - 🟡 Borrowed (Yellow)
  - 🔴 Unavailable (Red)

## 🔒 Security

✅ **Input Sanitization**
- `sanitize_text_field()` for text
- `intval()` for numbers
- `wp_kses_post()` for descriptions

✅ **Output Escaping**
- All output properly escaped
- No XSS vulnerabilities

✅ **Permissions**
- `edit_posts` capability required for mutations
- Admin-only menu access

✅ **Nonces**
- CSRF protection via wp_create_nonce
- Verified on all POST/PUT/DELETE

✅ **Database**
- All queries use prepared statements
- Protection against SQL injection

## 📁 Plugin Structure

```
library-manager/
├── library-manager.php           # Main plugin file
├── admin/
│   ├── src/
│   │   ├── App.jsx              # Main React component
│   │   ├── index.jsx            # React entry
│   │   └── components/
│   │       ├── BookList.jsx     # Book list display
│   │       ├── BookForm.jsx     # Add/Edit form
│   │       └── Header.jsx       # Header component
│   ├── build/                   # Production build
│   ├── package.json
│   └── vite.config.js
├── includes/
│   ├── class-library-activator.php      # DB setup
│   ├── class-library-admin.php          # Admin UI
│   ├── class-library-deactivator.php    # Cleanup
│   └── class-library-rest.php           # REST API
├── assets/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── admin.js
└── README.md
```

## 🐛 Troubleshooting

### Plugin not activating
- Check WordPress version compatibility (5.0+)
- Ensure database user has CREATE TABLE permissions

### Books not appearing
- Clear browser cache
- Check REST API is enabled
- Verify user has `edit_posts` capability

### React app not loading
- Check browser console for errors
- Verify build files exist in `admin/build/`
- Clear WordPress cache

## 📝 API Testing

### Using WordPress CLI
```bash
wp api plugin list library

wp rest-api post /library/v1/books --data '{
  "title": "Test Book",
  "author": "Test Author",
  "publication_year": 2024,
  "status": "available"
}'
```

### Using cURL
```bash
# Get all books
curl https://yoursite.com/wp-json/library/v1/books

# Create book (need nonce)
curl -X POST https://yoursite.com/wp-json/library/v1/books \
  -H "X-WP-Nonce: your-nonce" \
  -H "Content-Type: application/json" \
  -d '{"title": "Book", "author": "Author"}'
```

## 📄 License

WordPress Plugin - Use freely in your projects.

## 👨‍💻 Support

For issues or questions, check:
- SETUP_GUIDE.md
- CRUD_GUIDE.md
- REQUIREMENTS_CHECKLIST.md

## ✅ Requirements Fulfilled

- ✅ Database with proper schema
- ✅ REST API with all endpoints
- ✅ React admin interface
- ✅ Pagination and filtering
- ✅ Security (nonces, permissions, sanitization)
- ✅ Error handling
- ✅ Production-ready build

---

**Version:** 1.0.0  
**Last Updated:** December 2024  
**Status:** ✅ Production Ready
