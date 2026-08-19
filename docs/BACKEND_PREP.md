# Backend Preparation Notes

## Scope
Apply the backend to the current landing page and auth flow first. The frontend already provides the contract through:
- `frontend/src/features/landing/LandingPage.jsx`
- `frontend/src/features/auth/SignIn.jsx`
- `frontend/src/features/navigation/Navbar.jsx`
- `frontend/src/App.jsx`

The backend should support the landing-page auth experience cleanly before expanding into the full data pipeline.

## How We Should Prepare
1. Define the auth flow first.
   - Decide whether to use cookie-based sessions or token-based auth.
   - For this app, cookie sessions are usually simpler for a web-first frontend because the sign-in modal lives inside the landing page and smooth state handling matters.
   - Make sure sign-in, sign-up, forgot password, and reset password are all part of one auth service.

2. Create the database foundations.
   - Add a users table.
   - Add password reset tokens or reset sessions.
   - Add login/session records if persistent sessions are needed.
   - Keep audit fields such as created_at, updated_at, last_login_at, and email_verified_at.

3. Define the backend API contract to match the frontend modal.
   - The landing page should not need much backend, except maybe public stats, featured content, or waitlist capture.
   - The auth modal needs endpoints for login, registration, password reset request, password reset confirmation, logout, and current session lookup.
   - If users should stay signed in after refresh, add a `/me` or `/session` endpoint.

4. Add security controls before launch.
   - Password hashing.
   - Rate limiting for auth endpoints.
   - Email verification if accounts matter.
   - Reset-token expiration.
   - CSRF protection if cookies are used.
   - Audit logs for sensitive auth actions.

5. Wire the frontend to backend services in small steps.
   - First connect sign-in.
   - Then connect sign-up.
   - Then connect forgot password.
   - Then connect session restoration.
   - Finally connect protected areas like search or saved items.

## Backend Operations Needed
1. User registration.
   - Create account.
   - Validate email and password.
   - Store hashed password.
   - Optionally send verification email.

2. User login.
   - Validate credentials.
   - Create session or issue token.
   - Return authenticated user profile.

3. Session management.
   - Get current user.
   - Refresh or extend session.
   - Logout.
   - Invalidate sessions on password change or manual logout.

4. Password reset flow.
   - Request reset email.
   - Generate secure reset token.
   - Verify token.
   - Set new password.
   - Invalidate old sessions.

5. Account verification.
   - Send verification email.
   - Confirm email token.
   - Mark account verified.

6. Public landing-page support.
   - Optional featured signals.
   - Optional summary metrics.
   - Optional waitlist or contact form capture.

7. Validation and security operations.
   - Rate limit auth endpoints.
   - Log auth attempts.
   - Enforce password policy.
   - Track suspicious activity.
   - Block brute-force patterns.

8. Admin and support operations.
   - Resend verification.
   - Manually disable or reactivate accounts.
   - Review login audit history.
   - Handle account deletion or data export if needed.

## Best Order To Build
1. Auth database tables.
2. Login and registration endpoints.
3. Session lookup and logout.
4. Forgot password and reset password.
5. Email verification.
6. Landing-page public endpoints if needed.
7. Logging, rate limiting, and audit trails.
8. Frontend integration with the modal flow.

## Notes
This is the right backend surface for the current product stage. It keeps the focus on the landing page and auth flow first, then leaves room to expand into the larger real-estate intelligence backend later.
