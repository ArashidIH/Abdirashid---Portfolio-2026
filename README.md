# Abdirashid I. — Portfolio

Responsive portfolio for Abdirashid I., using a forest-green, emerald and white gradient identity.

## Included
- Existing portfolio sections and responsive layout
- Updated green gradient visual system
- Eight featured projects, including PAWLI
- PAWLI project link: https://wg02x6-yg.myshopify.com/
- Project inquiry form connected to the Express API
- Email notification to the owner and visitor confirmation through Resend
- API health endpoint: /api/health

## Run locally
Requires Node.js 20+.

```bash
npm install
cp .env.example .env
# Configure RESEND_API_KEY, EMAIL_FROM and OWNER_EMAIL in .env
npm start
```

## Email configuration
1. Verify a sending domain with Resend.
2. Create a Resend API key.
3. Set RESEND_API_KEY, EMAIL_FROM and OWNER_EMAIL as environment variables.
4. Never commit .env or expose the Resend key in browser JavaScript.

## Deploy
This is a Node.js application. GitHub Pages alone cannot run the Express email API.
A Render Blueprint is included in render.yaml. Connect this repository to Render and add the three email environment variables in the Render dashboard. The static site and API will then run on the same origin.

## GitHub Pages note
The portfolio source is in the repository root. For the working request form and email notifications, deploy the Node.js service using Render (or another Node.js host), not GitHub Pages alone.
