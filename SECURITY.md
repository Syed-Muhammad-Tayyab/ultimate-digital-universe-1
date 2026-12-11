# Security Policy

**Ultimate Digital Universe — Developed by Syed Muhammad Tayyab**

## Reporting a vulnerability
Please **do not open a public issue**. Report privately through
[GitHub Security Advisories](https://github.com/Syed-Muhammad-Tayyab/ultimate-digital-universe/security/advisories/new).
Include steps to reproduce and the impact. You will get a reply within 7 days.

## Built-in protections
| Area | Protection |
|---|---|
| Authentication | bcrypt password hashes · JWT in an `httpOnly`, `SameSite` cookie · role-based access (super admin, admin, editor, user) |
| Requests | Helmet security headers + strict Content-Security-Policy · CORS allow-list · origin check on writes |
| Abuse | Rate limits on API, login and write routes |
| Input | Zod validation on every write · HTML stripped from text · parameterised SQL only |
| Links | `/go/` gateway only redirects to stored official URLs or admin-approved store templates (no open redirect) · SSRF guard in the link checker |
| Uploads | Image type and size checks · stored on Vercel Blob / Cloudinary / disk with random names |
| Supply chain | `npm audit` in CI · Dependabot updates |

## Supported versions
Only the latest `main` branch receives security fixes.
