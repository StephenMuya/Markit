# Markit Back-End — Complete Walkthrough
### Written for an Express.js developer learning Python/FastAPI for the first time

---

## Table of Contents

1. [The Python Ecosystem vs Node.js — The Rosetta Stone](#1-the-python-ecosystem-vs-nodejs--the-rosetta-stone)
2. [Project Structure](#2-project-structure)
3. [The Virtual Environment (`.venv`)](#3-the-virtual-environment-venv)
4. [How to Start the Server](#4-how-to-start-the-server)
5. [How to Run the Tests](#5-how-to-run-the-tests)
6. [File-by-File Breakdown](#6-file-by-file-breakdown)
   - [requirements.txt](#requirementstxt)
   - [app/\_\_init\_\_.py](#appinitpy)
   - [app/config.py](#appconfigpy)
   - [app/database.py](#appdatabasepy)
   - [app/main.py](#appmainpy)
   - [app/models/](#appmodels)
   - [app/schemas/](#appschemas)
   - [app/exceptions/handlers.py](#appexceptionshandlerspy)
   - [app/core/security.py](#appcoresecuritypy)
   - [app/core/dependencies.py](#appcoredependenciespy)
   - [app/services/auth\_service.py](#appservicesauth_servicepy)
   - [app/services/user\_service.py](#appservicesuser_servicepy)
   - [app/routers/health.py](#approutershealthpy)
   - [app/routers/auth.py](#approutersauthpy)
   - [app/routers/users.py](#approutersuserspy)
   - [alembic/ — Database Migrations](#alembic--database-migrations)
   - [tests/](#tests)
7. [The Request Lifecycle — End to End](#7-the-request-lifecycle--end-to-end)
8. [Common Gotchas Coming from Express.js](#8-common-gotchas-coming-from-expressjs)
9. [Complete API Reference](#9-complete-api-reference)

---

## 1. The Python Ecosystem vs Node.js — The Rosetta Stone

If you've built backends in Express, everything here has a direct parallel. Here's the full mapping:

| Concept | Node.js / Express | Python / FastAPI (this project) |
|---|---|---|
| **Web framework** | `express` | `fastapi` |
| **Server runner** | `node index.js` or `nodemon` | `uvicorn` (like nodemon for Python) |
| **Package manager** | `npm` | `pip` |
| **Package file** | `package.json` | `requirements.txt` |
| **Package lock file** | `package-lock.json` | (none by default; `pip freeze` generates one) |
| **Installed packages folder** | `node_modules/` | `.venv/` (virtual environment) |
| **Environment variables** | `dotenv` package | `python-dotenv` + `pydantic-settings` |
| **Request body parsing** | `express.json()` | Automatic via Pydantic schemas |
| **Route handlers** | `app.post('/login', (req, res) => {...})` | `@router.post("/login")` decorator |
| **Middleware** | `app.use(middleware)` | `app.add_middleware(...)` |
| **Body validation** | `express-validator` or `zod` | `pydantic` (built into FastAPI) |
| **ORM** | `sequelize`, `prisma`, `typeorm` | `SQLAlchemy` |
| **Database migrations** | `sequelize-cli`, `prisma migrate` | `Alembic` |
| **Async DB driver** | `pg` (postgres) | `asyncpg` |
| **Password hashing** | `bcrypt` npm package | `bcrypt` Python package |
| **JWT** | `jsonwebtoken` | `python-jose` |
| **Rate limiting** | `express-rate-limit` | `slowapi` |
| **Testing framework** | `jest`, `supertest` | `pytest`, `httpx` |
| **HTTP test client** | `supertest` | `httpx.AsyncClient` with `ASGITransport` |
| **`async/await`** | Native JS | Native Python (same concept, same keywords) |
| **`export default`** | `module.exports = router` | No exports needed — Python uses direct imports |

> **Key difference**: FastAPI is *much* more opinionated than Express. Where Express makes you wire everything manually (JSON parsing, validation, error responses), FastAPI handles all of that automatically if you follow its conventions. Less boilerplate.

---

## 2. Project Structure

```
backend/
├── alembic/                  ← Database migration scripts (like Prisma migrate)
│   ├── env.py                ← Alembic configuration (tells it where the DB is)
│   ├── script.py.mako        ← Template for new migration files
│   └── versions/             ← Each file = one DB migration
│       └── 2026_07_d1e7..._initial_schema.py
├── alembic.ini               ← Alembic config file (like .sequelizerc)
├── app/                      ← The actual application (like src/ in Express)
│   ├── __init__.py           ← Marks this folder as a Python package (see below)
│   ├── config.py             ← All environment variables in one place
│   ├── database.py           ← DB engine, session factory, get_db dependency
│   ├── main.py               ← App entry point — equivalent to index.js or app.js
│   ├── core/
│   │   ├── dependencies.py   ← get_current_user — like Express auth middleware
│   │   └── security.py       ← bcrypt hashing + JWT functions
│   ├── exceptions/
│   │   └── handlers.py       ← Custom errors + global error handlers
│   ├── models/               ← Database table definitions (like Sequelize models)
│   │   ├── user.py
│   │   ├── password_reset.py
│   │   └── email_verification.py
│   ├── routers/              ← Route handlers (like Express Router files)
│   │   ├── auth.py
│   │   ├── health.py
│   │   └── users.py
│   ├── schemas/              ← Request/response shapes (like Zod schemas)
│   │   ├── auth.py
│   │   └── user.py
│   └── services/             ← Business logic (like your service layer)
│       ├── auth_service.py
│       └── user_service.py
├── tests/                    ← Test files (like __tests__/ in Jest)
│   ├── conftest.py           ← Shared fixtures (like jest.setup.js)
│   ├── test_auth.py
│   ├── test_token_refresh.py
│   └── test_email_verification.py
├── pytest.ini                ← Test runner config (like jest.config.js)
└── requirements.txt          ← Dependencies (like package.json dependencies)
```

---

## 3. The Virtual Environment (`.venv`)

In Node.js, `npm install` puts packages into `node_modules/` inside your project.

In Python, packages are installed **globally** by default — which causes version conflicts when
you have multiple projects. The solution is a **virtual environment**: an isolated copy of Python
with its own packages, scoped to this project only.

```bash
# The .venv folder already exists in this project.
# To activate it (Windows PowerShell):
.venv\Scripts\Activate.ps1

# Once activated, your terminal prompt changes to show (.venv)
# All python and pip commands now use the venv's Python, not the global one.

# To deactivate:
deactivate
```

> **Analogy**: A virtual environment is like having a separate `node_modules/` per project,
> but for the entire Python interpreter too.

---

## 4. How to Start the Server

```bash
# From the backend/ directory, with the venv activated:
uvicorn app.main:app --reload --port 8080
```

**Breaking this down:**
- `uvicorn` — the server, equivalent to running `node` or `nodemon`
- `app.main` — the Python module path: the `app/` folder, then `main.py`
- `:app` — the variable name of the FastAPI instance inside `main.py` (it's called `app = FastAPI(...)`)
- `--reload` — like `nodemon`, auto-restarts on file changes
- `--port 8080` — same as `app.listen(8080)`

**The server will be at:** `http://localhost:8080`

**Free interactive docs (Swagger UI):** `http://localhost:8080/docs`
This is auto-generated by FastAPI — every endpoint is documented and testable in the browser
with no extra work.

**Alternative JSON schema:** `http://localhost:8080/redoc`

---

## 5. How to Run the Tests

```bash
# From the backend/ directory:
python -m pytest tests/ -v
```

- `-v` means "verbose" — shows each test name and PASS/FAIL
- Tests use an **in-memory SQLite database** so you don't need a running Postgres instance

```bash
# Run a single file:
python -m pytest tests/test_auth.py -v

# Run a single test by name:
python -m pytest tests/test_auth.py::test_register_and_login -v
```

---

## 6. File-by-File Breakdown

---

### `requirements.txt`

**Express equivalent:** `package.json` (the `"dependencies"` section)

```
fastapi==0.136.1            ← The web framework (like express)
uvicorn[standard]==0.46.0   ← The ASGI server (like node itself)
sqlalchemy[asyncio]==2.0.51 ← The ORM (like sequelize/prisma)
asyncpg==0.31.0             ← PostgreSQL async driver (like pg for Node)
aiosqlite==0.20.0           ← SQLite async driver (only used in tests)
alembic==1.18.5             ← Database migrations (like sequelize-cli / prisma migrate)
python-jose[cryptography]   ← JWT (like jsonwebtoken)
bcrypt==5.0.0               ← Password hashing (like bcrypt npm package)
python-dotenv==1.2.1        ← Loads .env files
pydantic[email]==2.12.5     ← Validation (like zod)
pydantic-settings==2.14.0   ← Typed env variable loading
python-multipart==0.0.27    ← Needed for form data (like multer)
slowapi==0.1.9              ← Rate limiting (like express-rate-limit)
httpx==0.28.1               ← Async HTTP client (used in tests, like supertest)
pytest==9.0.2               ← Test runner (like jest)
pytest-asyncio==1.4.0       ← Async test support
email-validator==2.3.0      ← Required by pydantic's EmailStr type
```

**To install all dependencies:**

```bash
pip install -r requirements.txt
```

---

### `app/__init__.py`

**Express equivalent:** Nothing — Express doesn't need this.

Every folder that Python should treat as an importable **package** (a module with sub-modules)
needs an `__init__.py` file. It can be completely empty — it just signals to Python:
"this folder is a package, not just a bunch of files."

Think of it like: in Node, `require('./app/database')` works because of how the filesystem works.
In Python, `from app.database import Base` works because `app/__init__.py` exists, making `app`
importable.

---

### `app/config.py`

**Express equivalent:** A file that loads and exports `process.env` variables (like a `config.js`
using `dotenv`)

```python
class Settings(BaseSettings):
    DB_HOST: str = "localhost"
    DB_PORT: int = 5432
    SECRET_KEY: str = "change-me-in-production"
    ...
```

`pydantic-settings` reads these from your `.env` file and automatically converts them to the
correct types. Note `DB_PORT: int` — it reads the string `"5432"` from `.env` and converts it to
an integer for you. If a required variable is missing, it crashes at **startup** with a clear
error — not silently at runtime.

The `settings` object at the bottom is a singleton, like `module.exports = config` in Node —
you import it once and use it everywhere:

```python
from app.config import settings
print(settings.SECRET_KEY)
```

---

### `app/database.py`

**Express equivalent:** Your database connection file (e.g. `db/connection.js` using `pg.Pool`)

Three things live here:

**1. The engine** — the connection pool to the database:
```python
engine = create_async_engine(settings.async_database_url, ...)
```
Equivalent to `new Pool({ connectionString: process.env.DATABASE_URL })` in `pg`.

**2. The session factory** — creates individual database sessions per request:
```python
AsyncSessionLocal = async_sessionmaker(bind=engine, ...)
```
A "session" in SQLAlchemy is a unit of work — it tracks all the ORM objects you've read/written
within one request, and flushes them to the database when you commit. It's roughly equivalent to
a single `client` you'd get from `pool.connect()` in `pg`, but much more powerful.

**3. The `get_db` dependency** — yields a fresh session per request:
```python
async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()
```

The `yield` keyword here is Python's way of pausing a generator function. Think of it as:
everything before `yield` is "open the session", the `yield` hands the session to the route,
and everything after `yield` (the `finally` block) runs as cleanup when the request is done.

Every route that needs database access declares `db: AsyncSession = Depends(get_db)` in its
arguments, and FastAPI automatically calls this, gives the route the session, then closes it.

---

### `app/main.py`

**Express equivalent:** `app.js` or `index.js`

This is where everything is assembled. Key parts:

**The lifespan function (startup/shutdown hooks):**
```python
@asynccontextmanager
async def lifespan(app: FastAPI):
    # --- STARTUP CODE (runs before first request) ---
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)  # creates DB tables

    yield  # ← the app runs here while the server is alive

    # --- SHUTDOWN CODE (runs on Ctrl+C / SIGTERM) ---
    await engine.dispose()
```

Express equivalent:
```javascript
app.listen(PORT, () => { /* startup */ })
process.on('SIGTERM', () => { pool.end() /* shutdown */ })
```

**CORS middleware:**
```python
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"])
```
Equivalent to `app.use(cors({ origin: 'http://localhost:5173' }))`.

**Exception handlers:**
```python
app.add_exception_handler(DuplicateResourceError, duplicate_resource_handler)
```
Equivalent to `app.use((err, req, res, next) => {...})` error middleware in Express, but each
exception class gets its own dedicated handler instead of one catch-all.

**Routers:**
```python
app.include_router(auth.router, prefix="/api/auth")
```
Equivalent to `app.use('/api/auth', authRouter)`.

**Rate limiter:**
```python
limiter = Limiter(key_func=get_remote_address, default_limits=["200/minute"])
app.state.limiter = limiter
```
Sets a global 200 req/min cap, with tighter 10/min limits on sensitive auth endpoints (applied
via decorators on the individual route functions).

---

### `app/models/`

**Express equivalent:** Sequelize model files or Prisma schema definitions

These files define **database table structure** using Python classes — called an ORM
(Object-Relational Mapping). Instead of writing raw SQL `CREATE TABLE`, you write Python classes
and SQLAlchemy generates the SQL.

#### Example: `user.py`
```python
class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    email_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    ...
```

**Breaking this down:**

- `Base` — the parent class all models inherit from (defined in `database.py`). Like `Model` in Sequelize or the implicit base in Prisma.
- `__tablename__` — the actual SQL table name
- `Mapped[uuid.UUID]` — a Python type hint telling SQLAlchemy (and your IDE) what Python type this column contains at runtime
- `mapped_column(...)` — defines the SQL column (type, constraints, defaults)
- `UUID(as_uuid=True)` — stores as native Postgres UUID type, not a string; Python receives it as a `uuid.UUID` object

The three models in this project:

| File | Table | Purpose |
|---|---|---|
| `user.py` | `users` | Core user identity, credentials, lock status |
| `password_reset.py` | `password_reset_tokens` | 6-digit reset codes (hashed, 15-min expiry) |
| `email_verification.py` | `email_verification_tokens` | 6-digit verify codes (hashed, 15-min expiry) |

---

### `app/schemas/`

**Express equivalent:** Zod schemas or TypeScript interfaces for request/response shapes

**This is where FastAPI is most different from Express.** You define a Python class, FastAPI
automatically:

1. Parses the JSON request body
2. Validates every field (type, length, format)
3. Returns a `422 Unprocessable Entity` with detailed field-level errors if validation fails
4. Serializes your return value back to JSON

```python
class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    email: EmailStr       # ← validates email format per RFC 5322 automatically
    password: str = Field(min_length=8, max_length=128)
```

In Express you'd write:
```javascript
body('email').isEmail(),
body('password').isLength({ min: 8 }),
// ...then check validationResult(req)
```

In FastAPI you just declare the type — no separate validation step.

`BaseModel` is from `pydantic` — the validation engine. `EmailStr` is a special pydantic type
that validates email format. `Field(min_length=8)` adds constraints.

**Response schemas** with `model_config = {"from_attributes": True}`:
```python
class UserResponse(BaseModel):
    id: UUID
    full_name: str
    email: str
    model_config = {"from_attributes": True}
```

This tells pydantic: "it's OK to create this from an ORM object, not just a dict." This is how
`UserResponse.model_validate(user_orm_object)` works — it reads attributes directly off the
SQLAlchemy `User` instance and builds the response automatically.

The schemas in this project:

| Schema | Direction | Purpose |
|---|---|---|
| `RegisterRequest` | In | Sign-up form fields |
| `LoginRequest` | In | Sign-in form fields + remember_me |
| `ForgotPasswordRequest` | In | Just the email |
| `ResetPasswordRequest` | In | Email + 6-digit code + new password |
| `VerifyEmailRequest` | In | Email + 6-digit verification code |
| `RefreshTokenRequest` | In | A refresh token string |
| `TokenResponse` | Out | access_token + refresh_token + user |
| `UserResponse` | Out | Public user profile (no password_hash) |
| `MessageResponse` | Out | Generic `{ message: "..." }` |
| `UpdateProfileRequest` | In | Optional full_name for PATCH |
| `ProfileResponse` | Out | Full profile including last_login_at |

---

### `app/exceptions/handlers.py`

**Express equivalent:** Custom error classes + `app.use((err, req, res, next) => {...})` error middleware

```python
# Define the error class:
class DuplicateResourceError(Exception):
    def __init__(self, message: str = "Resource already exists"):
        self.message = message

# Raise it anywhere in your code:
raise DuplicateResourceError("Email is already registered")

# Define the handler (registered in main.py):
async def duplicate_resource_handler(request: Request, exc: DuplicateResourceError):
    return JSONResponse(status_code=409, content={"detail": exc.message})
```

The five custom exceptions in this project:

| Exception | HTTP Status | When raised |
|---|---|---|
| `DuplicateResourceError` | 409 Conflict | Email already registered |
| `InvalidCredentialsError` | 401 Unauthorized | Bad email/password |
| `AccountLockedError` | 423 Locked | Too many failed attempts |
| `InvalidResetTokenError` | 400 Bad Request | Wrong/expired reset code |
| `InvalidVerificationTokenError` | 400 Bad Request | Wrong/expired verify code |

---

### `app/core/security.py`

**Express equivalent:** `utils/auth.js` with bcrypt and jsonwebtoken

Four functions:

**`hash_password(password)`**
```python
salt = bcrypt.gensalt(rounds=12)
return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")
```
Equivalent to `await bcrypt.hash(password, 12)` in Node. The `.encode("utf-8")` converts the
Python string to bytes (bcrypt requires bytes, not strings). The `.decode("utf-8")` converts
the result back to a string for database storage.

**`verify_password(plain, hashed)`**
```python
return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
```
Equivalent to `await bcrypt.compare(plain, hashed)`. Returns `True` or `False`.

**`create_access_token(user_id)`**
```python
payload = {"sub": user_id, "exp": expires, "type": "access"}
return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")
```
Equivalent to `jwt.sign({ sub: userId }, SECRET, { expiresIn: '30m' })`.

**`decode_token(token)`**
```python
return jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
```
Equivalent to `jwt.verify(token, SECRET)`. Raises `JWTError` if invalid or expired — the caller
catches this and returns 401.

---

### `app/core/dependencies.py`

**Express equivalent:** Auth middleware (`authMiddleware.js`)

This is FastAPI's **dependency injection** system in action. In Express:

```javascript
// auth middleware
const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  const payload = jwt.verify(token, SECRET)
  req.user = await User.findById(payload.sub)
  next()
}

// apply to a route
router.get('/me', protect, async (req, res) => {
  res.json(req.user)
})
```

In FastAPI:

```python
# dependency (plays the role of middleware)
async def get_current_user(
    credentials = Depends(_bearer_scheme),  # extracts Bearer token from header
    db = Depends(get_db),                   # injects DB session
) -> User:
    token = credentials.credentials
    payload = decode_token(token)           # raises JWTError if bad
    user_id = UUID(payload["sub"])
    user = await db.execute(select(User).where(User.id == user_id))
    return user.scalar_one_or_none()

# apply to a route
@router.get("/me")
async def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)
```

`Depends(get_current_user)` tells FastAPI: "before calling this route function, run
`get_current_user` first, inject its return value." If the dependency raises an
`HTTPException`, the route never runs and the error is returned immediately. Dependencies can
depend on other dependencies — `get_current_user` itself uses `Depends(get_db)` and FastAPI
resolves the whole tree automatically.

---

### `app/services/auth_service.py`

**Express equivalent:** `services/authService.js`

This is the business logic layer — routers call these functions and stay thin. The pattern is
identical to a Node service layer:

```
router → validates request shape → calls service → service does DB work → returns result
```

Key functions and their logic:

**`register(body, db)`**
1. `SELECT` user by email — if found, raise `DuplicateResourceError`
2. `INSERT` new user with bcrypt-hashed password
3. Call `send_verification_email()` (non-blocking — failure won't abort registration)
4. Return `TokenResponse` with access + refresh JWTs

**`login(body, db)`**
1. `SELECT` user by email — if not found, raise `InvalidCredentialsError`
2. Check `account_locked` — if true, raise `AccountLockedError`
3. `bcrypt.checkpw` — if wrong, increment `failed_login_attempts`, maybe lock, raise error
4. If correct: reset counter, update `last_login_at`, `COMMIT`, return tokens

**`forgot_password(body, db)`**
1. `SELECT` user — if not found, return silently (no error — prevents user enumeration)
2. Generate `secrets.randbelow(1_000_000)` — cryptographically secure 6-digit integer
3. Store SHA-256 hash of the code (not the code itself) in `password_reset_tokens`
4. Return plain code for the caller to email/log

**`reset_password(body, db)`**
1. `SELECT` user by email
2. `SELECT` a valid reset token matching SHA-256 of the submitted code, not expired, not used
3. Update `password_hash`, mark token `used = True`, `COMMIT`

**`send_verification_email(user, db)`** — same pattern as `forgot_password` but for
`email_verification_tokens`

**`verify_email(body, db)`**
1. `SELECT` user by email
2. If already verified — return (idempotent, no error)
3. `SELECT` valid verification token matching the code's SHA-256 hash
4. Set `email_verified = True`, `email_verified_at = now()`, mark token used, `COMMIT`

**`refresh_access_token(body, db)`**
1. Decode the refresh JWT — raise `InvalidCredentialsError` on bad token
2. Check `payload["type"] == "refresh"` — reject access tokens used here
3. `SELECT` user by `payload["sub"]`
4. Return a fresh `TokenResponse` pair

**Why SHA-256 for codes but bcrypt for passwords?**

- Passwords must be **slow** to crack — bcrypt is intentionally ~100ms per check (work factor 12)
- Reset/verify codes are short-lived (15 min), single-use, and randomly generated — SHA-256 is
  sufficient and much faster. There is no value in making code lookups slow since the entropy is
  enforced by expiry + single-use, not hashing strength.

---

### `app/services/user_service.py`

**Express equivalent:** `services/userService.js`

A thin CRUD helper with two reusable query functions:
- `get_user_by_id(user_id, db)` — fetches user by UUID primary key
- `get_user_by_email(email, db)` — fetches user by email

These exist so any future service can look up users without repeating the `select(...).where(...)`
query inline every time.

---

### `app/routers/health.py`

**Express equivalent:** `routes/health.js`

A single `GET /api/health` endpoint returning `{ "status": "ok", "timestamp": "..." }`. Used to
verify the server is running. First thing to test after starting:

```bash
curl http://localhost:8080/api/health
```

---

### `app/routers/auth.py`

**Express equivalent:** `routes/auth.js`

Eight endpoints, all under `/api/auth/` (the prefix is applied in `main.py`):

| Endpoint | Auth | Rate limit | What it does |
|---|---|---|---|
| `POST /register` | None | 10/min | Creates account, returns tokens |
| `POST /login` | None | 10/min | Authenticates, returns tokens |
| `POST /logout` | Bearer | Global | Logs the event (client discards tokens) |
| `GET /me` | Bearer | Global | Returns current user profile |
| `POST /forgot-password` | None | 10/min | Generates reset code |
| `POST /reset-password` | None | Global | Sets new password |
| `POST /verify-email` | None | Global | Confirms email code |
| `POST /refresh` | None | Global | Issues new access token from refresh token |

**Rate limiting syntax — important note:**
```python
@router.post("/login")
@limiter.limit("10/minute")
async def login(request: Request, body: LoginRequest, db = Depends(get_db)):
    ...
```

The `request: Request` parameter is **required by slowapi** — it reads the client IP from it.
In FastAPI you normally don't need `request` directly (unlike Express's `req`). You only need
it when a library needs raw HTTP request access.

**Decorator order matters in Python:** `@router.post(...)` must come first (outermost),
`@limiter.limit(...)` second (innermost). Python applies decorators bottom-up.

---

### `app/routers/users.py`

**Express equivalent:** `routes/users.js`

Two endpoints under `/api/users/`:

**`GET /me`** — returns the full `ProfileResponse` (includes `last_login_at`, unlike `/api/auth/me`)

**`PATCH /me`** — partial update (only fields present in the body are changed):
```python
@router.patch("/me")
async def update_profile(
    body: UpdateProfileRequest,
    db = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if body.full_name is not None:
        current_user.full_name = body.full_name
    await db.commit()          # ← saves the change to the database
    await db.refresh(current_user)  # ← re-reads the row to get server-generated values
    return ProfileResponse.model_validate(current_user)
```

`await db.commit()` — saves all pending changes. Like `await user.save()` in Mongoose, or an
explicit `UPDATE` in Sequelize.

`await db.refresh(current_user)` — re-reads the row after commit, so the returned object has
any server-side values (e.g. `updated_at` set by Postgres's `now()` trigger).

---

### `alembic/` — Database Migrations

**Express equivalent:** Sequelize migrations or `prisma migrate`

Alembic tracks which migrations have been applied (in a special `alembic_version` table) and
runs new ones in order.

**Key commands:**

```bash
# Apply all pending migrations (like: prisma migrate deploy)
alembic upgrade head

# Roll back the most recent migration
alembic downgrade -1

# Generate a new migration by diffing your ORM models vs the live DB
# (requires a running Postgres connection)
alembic revision --autogenerate -m "add_watchlists_table"

# Create a blank migration to write by hand (no DB connection needed)
alembic revision -m "some_change"

# Show full migration history
alembic history

# Show which migration the DB is currently at
alembic current
```

The initial migration at `alembic/versions/2026_07_d1e70326440b_initial_schema.py` creates all
three tables when you run `alembic upgrade head` on a fresh database.

> **Dev vs Production note:** In `main.py`'s lifespan, `Base.metadata.create_all` auto-creates
> tables without migrations — convenient for development but not safe for production because it
> can't apply schema *changes*, only create new tables. For production, comment out `create_all`
> and use `alembic upgrade head` instead, so every schema change is tracked and reversible.

---

### `tests/`

**Express equivalent:** `__tests__/` with Jest + Supertest

**`conftest.py`** — equivalent to `jest.setup.js` or a `beforeEach` block. Defines shared
test fixtures. The `async_client` fixture:

1. Creates a fresh in-memory SQLite database (no Postgres needed)
2. Runs `Base.metadata.create_all` to build all tables
3. Overrides the app's `get_db` dependency so routes use SQLite instead of Postgres
4. Yields an HTTPX async client (like Supertest for Python)
5. Cleans up: clears overrides, disposes the engine

Each test gets a **completely fresh database** — no state leaks between tests.

**`@pytest_asyncio.fixture`** — marks a function as an async test fixture. The `yield` splits
setup (code before it) from teardown (code after it). Equivalent to `beforeEach` + `afterEach`.

**`@pytest.mark.asyncio`** — tells pytest this test is async. Like `it('name', async () => {})`
in Jest — the `async` is moved to a decorator.

**Side-by-side comparison:**

```python
# Python (pytest)
@pytest.mark.asyncio
async def test_register(async_client: AsyncClient):
    res = await async_client.post(
        "/api/auth/register",
        json={"name": "Test", "email": "t@t.com", "password": "Pass1234!"},
    )
    assert res.status_code == 201
    assert "access_token" in res.json()
```

```javascript
// JavaScript (Jest + Supertest)
it('registers a user', async () => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test', email: 't@t.com', password: 'Pass1234!' })
  expect(res.status).toBe(201)
  expect(res.body.access_token).toBeDefined()
})
```

---

## 7. The Request Lifecycle — End to End

Tracing a `POST /api/auth/login` from network to database and back:

```
1. HTTP request arrives at uvicorn
   └─ uvicorn passes it to FastAPI

2. FastAPI matches the URL to login() in routers/auth.py

3. slowapi checks rate limit (10/minute for this IP)
   └─ if exceeded → 429 Too Many Requests, stops here

4. FastAPI reads the JSON body and validates it against LoginRequest
   └─ email must be valid format, password must be present
   └─ if invalid → 422 Unprocessable Entity with field-level errors, stops here

5. FastAPI resolves dependencies:
   └─ Depends(get_db) → creates an AsyncSession from the connection pool

6. login() calls auth_service.login(body, db)

7. auth_service.login():
   a. SELECT * FROM users WHERE email = body.email
   b. Not found        → raise InvalidCredentialsError → 401 response
   c. account_locked   → raise AccountLockedError → 423 response
   d. bcrypt.checkpw(body.password, user.password_hash)
   e. Wrong password   → increment failed_login_attempts, maybe lock, raise error → 401
   f. Correct password → reset counter, set last_login_at, COMMIT

8. create_access_token(user_id)  → jwt.encode({sub, exp:+30min, type:'access'}, SECRET)
   create_refresh_token(user_id) → jwt.encode({sub, exp:+7days, type:'refresh'}, SECRET)

9. TokenResponse(access_token, refresh_token, user=UserResponse) is returned

10. FastAPI serializes TokenResponse to JSON via pydantic
    └─ automatically strips any field not declared in the schema (e.g. password_hash)

11. JSON response sent back through uvicorn to the client
```

---

## 8. Common Gotchas Coming from Express.js

**1. `async def` is required — always**
In JavaScript, `async` makes any function return a Promise. In Python, you must declare
`async def` for any function that uses `await`. A regular `def` that does I/O will block the
entire event loop.

**2. `await` is mandatory, not optional**
`result = await db.execute(...)` — forgetting `await` gives you a coroutine object, not the
result. It won't crash immediately, but using the coroutine as data will cause subtle bugs.

**3. No `req` / `res` objects by default**
In Express, `(req, res, next)` is always there. In FastAPI, the request body comes from the
schema parameter, the response is whatever you `return`. You only need `request: Request` for
raw HTTP access (like when slowapi needs the client IP).

**4. Type hints are how FastAPI works — not optional**
FastAPI reads the type hints on your function parameters to know what to inject and how to
validate. Without them, it doesn't know `body` should be parsed as `LoginRequest`:
```python
# FastAPI reads these types:
async def login(body: LoginRequest, db: AsyncSession = Depends(get_db)):
#               ^^^^               ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
#        parse JSON body           inject DB session (don't call manually)
```

**5. `None` instead of `null` / `undefined`**
Python has only `None` where JS has both `null` and `undefined`. There is no `undefined` in
Python — a variable either exists or doesn't.

**6. `True` / `False` not `true` / `false`**
Python booleans are capitalized. `true` is a `NameError` in Python.

**7. f-strings are template literals**
```python
f"Hello {name}"   # Python
`Hello ${name}`   # JavaScript
```

**8. Dictionaries vs Pydantic models**
JSON bodies arrive as Pydantic model instances (access with `body.email`, not `body["email"]`).
Plain `dict` objects use `data["email"]`. The difference matters when you're reading request data.

**9. `select(User).where(User.email == email)` is not a Python comparison**
SQLAlchemy overloads the `==` operator. `User.email == email` does not compare in Python — it
returns an SQL `WHERE` clause object. The actual comparison happens inside the database.

**10. You must `await db.commit()` to save changes**
SQLAlchemy sessions are explicit. If you mutate a model object and forget to commit, the change
is lost when the session closes. There is no auto-save.

**11. Decorators stack bottom-up**
```python
@router.post("/login")    # ← applied second (outermost)
@limiter.limit("10/min")  # ← applied first (innermost)
async def login(...):
```
Python applies decorators from the bottom decorator upward. The route registration must be
outermost — always put `@router.*` first.

---

## 9. Complete API Reference

**Base URL:** `http://localhost:8080`
**Interactive docs:** `http://localhost:8080/docs` (Swagger UI — try endpoints in the browser)
**Auth header format:** `Authorization: Bearer <access_token>`

### Health

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| GET | `/api/health` | None | — | `{ status, timestamp }` |

### Auth

| Method | Path | Auth | Rate limit | Body | Response |
|---|---|---|---|---|---|
| POST | `/api/auth/register` | None | 10/min | `{ name, email, password }` | `{ access_token, refresh_token, token_type, user }` |
| POST | `/api/auth/login` | None | 10/min | `{ email, password, remember_me? }` | `{ access_token, refresh_token, token_type, user }` |
| POST | `/api/auth/logout` | Bearer | 200/min | — | `{ message }` |
| GET | `/api/auth/me` | Bearer | 200/min | — | `{ id, full_name, email, email_verified, created_at }` |
| POST | `/api/auth/forgot-password` | None | 10/min | `{ email }` | `{ message }` |
| POST | `/api/auth/reset-password` | None | 200/min | `{ email, reset_code, new_password }` | `{ message }` |
| POST | `/api/auth/verify-email` | None | 200/min | `{ email, verification_code }` | `{ message }` |
| POST | `/api/auth/refresh` | None | 200/min | `{ refresh_token }` | `{ access_token, refresh_token, token_type, user }` |

### Users

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| GET | `/api/users/me` | Bearer | — | `{ id, full_name, email, email_verified, created_at, last_login_at }` |
| PATCH | `/api/users/me` | Bearer | `{ full_name? }` | `{ id, full_name, email, email_verified, created_at, last_login_at }` |

### Error Response Shape

All errors return JSON in this shape:
```json
{
  "detail": "Human-readable error message",
  "path": "/api/auth/login"
}
```

Validation errors (422) return pydantic's format:
```json
{
  "detail": [
    { "loc": ["body", "email"], "msg": "value is not a valid email address", "type": "value_error" }
  ]
}
```
