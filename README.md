# Amit Kumar portfolio

Plain HTML, CSS and JavaScript. No build step.

## Run
`npm install`, then `npm start`, then open http://localhost:3000

The contact form posts to `/api/contact` and `server.js` emails the enquiry. Opening `index.html` directly still shows the site, but the form cannot send.

## Put online (Coolify)
Deploy this repository with the Dockerfile build pack, port 3000, and set the variables from `.env.example` in the app's Environment Variables.

## Change things
- Projects: `js/projects.js`
- Where enquiries are emailed: `MAIL_TO` environment variable
- Text: `index.html`
- Colours and spacing: `css/style.css`
- Photo: `images/amit-kumar-portrait.jpg`
