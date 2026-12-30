# Amit Kumar portfolio

Plain HTML, CSS and JavaScript. No build step.

## Run
`npm install`, then `npm start`, then open http://localhost:3000

The contact form posts to `/api/contact`. `server.js` saves each enquiry in a SQLite database (`data/enquiries.db`) and then emails it. Set `ADMIN_PASSWORD` to see saved enquiries at `/admin`. Opening `index.html` directly still shows the site, but the form cannot send.

## Put online (Coolify)
Deploy this repository with the Dockerfile build pack, port 3000, and set the variables from `.env.example` in the app's Environment Variables. Add a persistent storage volume mounted at `/app/data` so enquiries survive redeploys.

## Change things
- Projects: `js/projects.js`
- Where enquiries are emailed: `MAIL_TO` environment variable
- Text: `index.html`
- Colours and spacing: `css/style.css`
- Photo: `images/amit-kumar-portrait.jpg`
