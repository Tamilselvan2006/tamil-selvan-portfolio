# Tamil Selvan D — Portfolio

Responsive portfolio built with HTML, CSS and vanilla JavaScript, with a Vercel serverless contact API.

## Included
- White + purple + yellow theme, responsive layout and dark/light mode
- About, skills, projects, internships, certificates, achievements and contact sections
- Project filters, detail dialogs and downloadable resume
- Contact form posts to `/api/contact` and sends an email notification through Gmail SMTP

## Preview locally
Open `index.html` or use VS Code Live Server to preview the design. The contact API requires a running backend or Vercel deployment.

## Enable email notifications (Gmail + Vercel)
1. Use the Gmail account where you want to receive portfolio enquiries. The current portfolio contact email is `tamil2006selva@gmail.com`; change `OWNER_EMAIL` if you prefer another inbox.
2. Turn on 2-Step Verification for that Google account.
3. Create a Google App Password from Google Account → Security → 2-Step Verification → App passwords. Use the generated 16-character app password; never use your normal Gmail password. If App passwords is unavailable, use another SMTP provider.
4. Push this project folder to GitHub and import it into Vercel. Set the project root to the folder containing `index.html`, `package.json` and `api/`.
5. In Vercel → Project Settings → Environment Variables, add: `OWNER_EMAIL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`. For Gmail use `smtp.gmail.com`, `587`, `false`; set `SMTP_USER` and `MAIL_FROM` to the Gmail sender address, `SMTP_PASS` to the App Password, and `OWNER_EMAIL` to the inbox that should receive messages.
6. Redeploy after saving the variables.
7. Open the live portfolio, submit a test message, and confirm it arrives in the `OWNER_EMAIL` inbox. Check Spam if it does not appear.

The form and API use the same Vercel domain, so no separate API URL or CORS configuration is needed. The form reports success only after the SMTP send succeeds.

## Local backend (optional)
Run `npm install` inside `backend/`, copy `backend/.env.example` to `backend/.env`, fill in the Gmail SMTP values, then run `npm start`. Use the Vercel API for production deployment.

## Security
Never put App Passwords or SMTP credentials in frontend JavaScript or commit `.env` files to GitHub. Add production secrets only as Vercel Environment Variables.

## Personalization
- Resume PDF is in `assets/`.
- CGPA displayed is 8.5, as confirmed.
- Verify public contact details and profile links before publishing.
