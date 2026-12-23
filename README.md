# Hawkwood Capital website

Static copy of hawkwoodcapital.ca, rebuilt from the live ShoutCMS site on December 18, 2026.
No CMS and no build step: every page is a plain `.html` file that can be edited directly.

## Layout

- `index.html` is the home page. Every other page is `<name>.html` and is served at `/<name>` (for example `about.html` at `/about`).
- `assets/site.css` holds all styling, `assets/site.js` the menu, slider, tabs and animated figures.
- `assets/fonts/` holds the fonts (Fraunces, Inter, Poppins, Font Awesome Free, slick).
- `uploads/` holds the photos, banners and logos, at the same paths the old site used.

## Common edits

- Team list: `team.html`.
- Facts and figures on the About page: `about.html`, the `data-count` numbers and the "Data above is as at" line.
- New news article: copy an existing article page, change the text, then add an entry to `newsroom.html` and to "Latest News" in `index.html`.
- New transaction: copy an existing transaction page, add the photo under `uploads/`, then add an entry to `recent-transactions.html` and to "Recent Transactions" in `index.html`.
- Header menu and footer are repeated in every page, so a menu change has to be made in all `.html` files.

## Things that depend on other services

- Home page video: Vimeo (video 1055355743).
- Contact page map: Google Maps embed.
- Apply Now form: Mortgage Automator embed.
- Investor and borrower logins: investors.hawkwoodcapital.ca and lending.hawkwoodcapital.ca (Mortgage Automator portals).
- Newsletter pop-up on the home page: Mailchimp connected-site script.
