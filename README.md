# Chandrashekar Azad Pothuri — Mechanical Design Portfolio

A responsive static portfolio served by a small Node.js/Express backend. The contact form validates input, applies rate limiting and a honeypot field, then sends enquiries to your inbox through Resend. No contact messages are stored in a database by this starter build.

## Run locally

1. Install Node.js 20 or newer.
2. In this folder run `npm install`.
3. Copy `.env.example` to `.env` and fill in the Resend settings.
4. Run `npm start` and open `http://localhost:3000`.

The site itself can be previewed without email settings; the form will report that email delivery is not configured until you add valid environment variables.

## Configure email delivery

1. Create an account at https://resend.com/.
2. Create an API key.
3. Verify a sending domain in Resend and use a sender address on that verified domain for `CONTACT_FROM_EMAIL`.
4. Set `CONTACT_TO_EMAIL` to the inbox where you want enquiries delivered.
5. Set `CONTACT_TO_EMAIL=chandrashekar23azad@gmail.com` as the receiving inbox. Keep the API key private. Never put it in frontend HTML or commit `.env` to GitHub.

## Deploy on Render

1. Create a private or public GitHub repository and upload the contents of this folder.
2. In Render, create **New → Web Service** and connect that repository.
3. Runtime: Node. Build command: `npm install`. Start command: `npm start`.
4. Add environment variables `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL` in Render's Environment settings.
5. Deploy. Render will provide an HTTPS `onrender.com` URL. Test `/api/health` and submit a real test enquiry.
6. Add a custom domain in Render only after you own the domain and can update its DNS records.

## API

- `GET /api/health` — service health check.
- `POST /api/contact` — accepts JSON `{ "name", "email", "subject", "message", "website" }`.
- Contact endpoint limit: 5 requests per IP per 15 minutes. The `website` field is a hidden honeypot.

## Before public launch

- Confirm the contact inbox and verify the Resend sender domain.
- Confirm you have permission to show any employer/client CAD work; anonymise proprietary project details as needed.
- Replace illustrative project diagrams with approved screenshots of your own CAD work.
- Check the resume download and all links on mobile and desktop.
- Add a privacy notice describing the contact information collected and how it is used.

## Notes

This backend sends enquiries by email and intentionally does not retain them in a database. A persistent enquiry dashboard, admin login, analytics or file uploads would require additional design and security work.
