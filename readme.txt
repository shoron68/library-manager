Library Manager — WordPress Plugin (Admin React UI + REST API)

Overview:
This plugin provides a lightweight library/book management system for WordPress. It adds a custom admin page with a React-based interface for managing books (create, read, update, delete) and exposes a REST API under the `library/v1` namespace for programmatic access.

Key Features:
- React admin UI (Vite-built) for simple book management.
- Full CRUD via WordPress REST API routes: list, get, create, update, delete.
- Server-side input sanitization and nonce-based protection for REST requests.
- Lightweight: stores data in a custom database table (`wp_library_books`).

Contents of repository:
- `library-manager.php` — main plugin bootstrap file.
- `includes/` — PHP class files for activator, admin UI, REST controller, deactivator.
- `admin/` — React source and build files (Vite config, `src/`, `build/`).
- `assets/` — optional CSS/JS used by admin pages.

Installation (manual)
1. Copy the `library-manager` plugin folder into your WordPress `wp-content/plugins/` directory.
2. Ensure the `admin/build/static/js/index.js` bundle exists (run build step locally if needed).
3. Activate the plugin in WordPress admin (Plugins → Library Manager).
4. Visit the plugin page under the admin menu (Library Manager).

Developer: Build React admin
1. Open terminal in `admin/`.
2. Install deps: `npm install` (if not already done).
3. Build production bundle: `npm run build`.
4. When developing, use `npm run dev` (Vite) and update `wp_enqueue_script` to point to dev server or copy assets.

REST API (base)
All API endpoints are available under `/wp-json/library/v1`.
Common endpoints:
- GET `/wp-json/library/v1/books` — list books
- POST `/wp-json/library/v1/books` — create book (JSON body)
- GET `/wp-json/library/v1/books/{id}` — get single book
- PUT `/wp-json/library/v1/books/{id}` — update book
- DELETE `/wp-json/library/v1/books/{id}` — delete book

Client usage
- The admin React app expects a localized global `lmSettings` object with `restUrl` (e.g. `/wp-json/library/v1`) and `nonce` (WP REST nonce).
- All fetch calls include the `X-WP-Nonce` header for authenticated operations.

Validation & UX
- The admin UI validates required fields (title, author, publication year) before submitting.
- After creating a new book, the add form clears automatically so you can add another entry quickly.

Security & Hardening
- Server validates and sanitizes inputs (`sanitize_text_field`, `wp_kses_post`, `intval`) and uses prepared statements where applicable.
- REST endpoints include permission callbacks and use nonces to protect against CSRF.

Troubleshooting
- If you get 404 on REST routes: ensure plugin is activated and permalinks are set to a non-Plain structure (visit Settings → Permalinks and re-save).
- If `window.lmSettings` is undefined in the admin UI, verify `wp_localize_script` is called after `wp_enqueue_script` and that the correct script handle is enqueued.
- Rebuild the React admin bundle after changes: run `npm run build` in `admin/`.

Contributing
- Feel free to open issues or PRs. Keep changes small and focused. Run `npm run build` before committing frontend changes.

License
- This project does not include a license file by default. Add a `LICENSE` file to specify terms.

Contact
- For questions or help with integration, edit files under `includes/` or the React source under `admin/src/`.

---
Generated README (plain text) — quick reference for using and developing the Library Manager plugin.
