# Devam Hospital
Next.js App Router site with independently coded navigation, hero, CSS waves, SVG icons, cards, pages and location metadata.

## Run
1. Extract the provided image archive at the project root (public/images/).
2. Run npm install and npm run dev.
3. For local administration run npm run setup:admin; for production set NEXT_PUBLIC_SITE_URL in .env.local to the confirmed HTTPS domain.
4. Run npm run build and npm start.

## Launch verification
Confirm doctor names, qualifications and schedules before publishing individual profiles. Appointment requests are stored by the configured reception system; reception must contact the patient before confirming a request. Verify photo permissions, especially where people are visible, and replace enhanced illustrations with approved real photography if appropriate. Confirm phone, facility and address details with the hospital.

## Local SEO
Hospital JSON-LD, geocoordinates, consistent name/address/phone, per-page metadata, robots and sitemap are implemented. Verify the Google Business Profile and Google Search Console; submit sitemap.xml once the production domain is configured. Search placement is not guaranteed. No invented ratings, patient counts or bed counts.


## Appointment administration (Node.js 22 recommended)
Run `npm run setup:admin` once from the project root. It creates a random password and separate encryption/session keys in .env.local and creates a private data directory outside the project. Save the printed password securely, restart Next.js and open /admin. The public request form is at /appointment. No default password is committed.

Run `npm run test:appointments` on Node.js 22 for validation and storage lifecycle tests. For production set the confirmed HTTPS NEXT_PUBLIC_SITE_URL, ensure .env.local is private and configure APPOINTMENT_DATA_DIR to an absolute persistent private path outside the repo, public root and webserver document root. Secure access, restrict filesystem permissions, back up the encrypted data and keys separately, set retention rules and test restoration. This encrypted file store is designed for one persistent Node.js process only; do not run multiple PM2 workers, replicas or serverless deployments. Move to a transactional database before scaling. The admin is a single reception login with an eight-hour signed cookie; logout clears that cookie locally and changing the password/secret invalidates existing sessions. Rate limits are process-local. Configure HTTPS, reverse proxy request limits and monitoring, and review privacy/security and staff access before real patient use. No SMS, email or WhatsApp notifications are sent; staff must check the dashboard and contact patients before confirming. Requests are preferred visit times, not reserved slots. Doctor options are restricted to supplied/verified entries; confirm actual availability. The admin also supports doctor roster and photo management plus gallery image management. General page content editing, additional staff accounts and OPD scheduling are not included.
