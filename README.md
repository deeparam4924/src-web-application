# Neuro & Spine Surgeon — Static Website

A responsive multi-page HTML/CSS/JavaScript website for Dr. Shankara Ram Choudhary.

## Pages
- `index.html` — home and overview with a looping, auto-advancing treatment carousel
- `about.html` — doctor profile and credentials
- `services.html` — service directory
- Individual service pages: `brain-tumor-surgery.html`, `minimally-invasive-spine-surgery.html`, `endoscopic-spine-surgery.html`, `stroke-management.html`, `trauma-emergency-neurosurgery.html`, `spine-fixation-decompression.html`, `chronic-back-pain-treatment.html`, `peripheral-nerve-surgery.html` and `ube-spine-surgery.html`
- `photos.html` — category-filtered photo grid and full-size viewer
- `videos.html` — featured video and preview grid with on-demand playback
- `blog.html` — general patient education articles
- `conditions.html` — conditions and care information
- `clinic.html` — locations and visiting schedules
- `contact.html` — contact options and appointment portal link
- `assets/favicon.svg` — navy-and-teal browser tab icon
- `assets/styles.css` — readable responsive stylesheet source, minified for deployment
- `assets/fonts/` — self-hosted Manrope WOFF2 subsets and OFL license
- `assets/script.js` — mobile navigation, service submenu, scroll-reveal animations, automatic treatment carousel, social profile links, footer year and appointment portal link
- `service-worker.js` — caches the stylesheet, script and local fonts for repeat visits; video and page content are not cached
- `partials/site-footer.html` — shared footer source included in every static page at build time
- `scripts/build_site.py` — assembles the deployable static site and injects the shared footer
- `assets/home.mp4` — optimized 5 MB, 480p homepage and featured video, muted autoplay
- `assets/paras-hospital-udaipur.jpg` — hospital image in the homepage Hospital Affiliation section
- The shared footer uses a lazy-loaded map for Dr. Choudhary's Udaipur listing.
- `assets/symptom-*.png` — supplied illustrations used in the homepage symptom guide and service cards
- `assets/treatment-*.png` — supplied illustrations for brain tumor, spine surgery, stroke, trauma, back pain and peripheral nerve treatment cards
- `google-apps-script/` — server-side appointment portal source

## Run locally
Build the static site, then serve the generated folder:
`python3 -m pip install -r scripts/requirements-build.txt`
`python3 scripts/build_site.py`
`python3 -m http.server 8000 --bind 0.0.0.0 --directory _site`

Edit `partials/site-footer.html` to update the shared footer. The build replaces each page's existing footer with this partial before publishing.
The deployment build writes `assets/styles.min.css` and points the generated pages to it. GitHub Pages controls HTTP cache headers; the service worker provides a stale-while-revalidate cache for the small, static CSS, JavaScript and font assets.

On this Mac, open `http://localhost:8000`. To preview it on a phone or another device connected to the same Wi-Fi, find this Mac's local IP with `ipconfig getifaddr en0`, then open `http://<Mac-IP>:8000` on that device (for example, `http://192.168.1.25:8000`). Keep the server running and allow incoming connections if macOS Firewall prompts you. This only shares the site on your local network; it does not publish it to the public internet.

## Gallery media uploads
The gallery is built from `assets/gallery-manifest.json`, which is generated from numbered media files:
- Photos appear in a grid with filters for All, Hospital, Surgery, Events, Awards and Patients. Clicking a photo opens a full-size preview.
- Current photo folder filters are: `shankar` → Hospital, `clinical_cases` → Surgery, `news_paper` → Events, `awards` → Awards and `consulting` → Patients.
- Put photos in these category folders under `assets/images/`, such as `assets/images/clinical_cases/cc_13.jpeg`. Numbered filenames must end in an underscore and number (for example, `cc_13.jpeg`, `np_9.png`, or `event_2.webp`).
- Put videos in `assets/videos/`, optionally inside category folders, using the same numbered filename pattern (for example, `v_7.mp4` or `education/lesson_1.mp4`). The Videos page features `assets/home.mp4`, which starts muted when visible; other gallery videos play on demand.
- Add video posters with the same filename stem as the video, such as `assets/images/video_preview/v_7.jpg` for `assets/videos/v_7.mp4`. For videos in a category folder, mirror that folder under `assets/images/video_preview/`.
- After adding or renaming media locally, regenerate the manifest with `python3 scripts/generate_gallery_manifest.py`. On pushes to `main`, the Gallery Manifest workflow regenerates and commits it automatically; GitHub Actions must be enabled with repository workflow permissions set to read and write contents.

## Publish with GitHub Pages
Push the site files to the `main` branch of `deeparam4924/src-web-application`, then open the repository's **Settings → Pages** and select **Deploy from a branch**, `main`, and `/(root)`. After GitHub finishes publishing, the site URL will be `https://deeparam4924.github.io/src-web-application/`.

GitHub Pages serves the static website only. The Google Apps Script appointment portal must be configured and deployed separately; online appointment requests remain unavailable until then.

## Before publishing
1. Verify the supplied qualification and hospital details. Confirm exact hospital addresses and clinic email (not yet provided). The Udaipur clinic phone is 9998216097; Bhinmal and Sanchore visits use 9610180297.
2. Confirm that all patient, clinical-case, staff and doctor photos/videos have permission for public display; remove anything without documented authorization and check media metadata for private details. Verify the map destinations.
3. Update the telephone and WhatsApp URLs in `contact.html`.
4. Udaipur calls and WhatsApp messages use 9998216097; Bhinmal and Sanchore calls and WhatsApp messages use 9610180297. The basic contact enquiry form does not send or store data. Real appointment submissions use the separate Apps Script portal only after it has been configured and deployed.
5. Review the Google Apps Script deployment and privacy requirements below before enabling online requests.
6. Review all medical claims and listed conditions with the surgeon. The content is general information and is not a substitute for individual medical advice.
7. Check local professional advertising rules and applicable medical registration/disclaimer requirements before launch.

No build step or framework is required.


## Supplied visiting schedule
- Second Saturday of each month, 10:00 AM–12:00 PM: Bhupendra Multispeciality Hospital, Bhinmal
- Second Saturday of each month, 12:00 PM–2:00 PM: Bhinmal Hospital
- Second Sunday of each month, 10:00 AM–2:00 PM: Shims Hospital, Sanchore

Confirm all dates and times with the respective hospitals before patients travel.


Doctor portraits: `assets/s_1.jpeg` is used on the homepage and `assets/images/shankar/s_1.jpeg` on the About page. Replace them only with approved updated portraits.


Design update: refined typography, deep navy/teal palette, soft gradients, elevated cards and accessible focus states. The homepage now presents the doctor profile, qualifications, fellowship and academic contributions, three expertise areas, nine service links, a symptom guide, Paras Hospital affiliation and a three-question FAQ preview. All nine FAQs are available on `faq.html`, linked from the Q&A navigation. The shared responsive footer includes doctor information, quick links, phone and social links, and a lazy-loaded map for Dr. Choudhary's Udaipur listing. The patient-stories section is an honest empty state; no fictional testimonials or recovery claims are displayed.

Homepage video: `assets/home.mp4` autoplays muted and loops without a preview poster. Its source is attached after the first page paint, and the Videos page defers loading until the featured player nears the viewport. Other gallery clips play on demand.


Appointment schedule: Paras Hospital appointments are arranged by request; Bhupendra Multispeciality Hospital, Bhinmal is the second Saturday of each month, 10:00 AM–12:00 PM; Bhinmal Hospital is the second Saturday of each month, 12:00 PM–2:00 PM; Shims Hospital, Sanchore is the second Sunday of each month, 10:00 AM–2:00 PM. Requested slots are not confirmed until the clinic contacts the patient.


## Google Apps Script appointment portal (not live until configured)

The secure portal source is in `google-apps-script/`. It uses Apps Script HTML Service for the UI, MSG91 for SMS OTP, and Google Sheets for requests. It stores only the patient's name, mobile number, location, date/time, consent timestamp, request ID and request status; it does not collect a visit reason. The website's online booking button remains on the clinic phone number until a valid deployed `/exec` URL is added to `assets/appointment-config.js`.

To configure it:
1. Sign in to your Google account and create a new Apps Script project.
2. Add `google-apps-script/Code.gs` as `Code.gs` and `google-apps-script/Index.html` as an HTML file named `Index`.
3. In Apps Script, run the private `initializeAppointmentSheet_` function once from the editor and authorize it. It creates the request sheet in the signed-in Google account and records its ID in Script Properties. The sheet URL is available in the execution log.
4. In MSG91, complete account setup and any required Indian DLT sender/template registrations. In Apps Script Project Settings → Script Properties, set `MSG91_AUTH_KEY` and `MSG91_TEMPLATE_ID`. Never put these credentials in website files, chat, or a public repository.
5. Deploy the Apps Script project as a Web app, executing as the owner. The portal must be accessible to anyone so patients can submit; restrict access to the Sheet itself. Test OTP delivery, verification, schedule validation and sheet writes with your own phone before publishing.
6. Put the deployed web app URL (the `/exec` URL, not `/dev`) in `assets/appointment-config.js` as `window.APPOINTMENT_PORTAL_URL`. Republish the static website.
7. Review privacy notice, consent wording and a retention schedule before taking real patient requests. Do not store diagnoses or treatment details in the booking Sheet. MSG91 and Google will process the data required to deliver OTP and store requests under their account terms.

For a private Sheet-write test without sending OTPs, set `APPOINTMENT_SHEET_ID` to the ID of your existing spreadsheet and `APPOINTMENT_TEST_MODE` to `true` in Script Properties, then run `initializeAppointmentSheet_`. Deploy a separate test web app with access set to **Only myself**. The test form hides OTP controls and writes rows marked `TEST-REQ` / `TEST REQUEST — NOT CONFIRMED`. Never use test mode on a deployment accessible to anyone. After testing, remove or set `APPOINTMENT_TEST_MODE` to `false`; configure MSG91 before making the production deployment public.

This repository cannot sign in to the supplied Google account, create or share a Sheet, register MSG91, send live OTPs, or deploy the service. Until those account-side steps are completed, the website directs visitors to call or message the clinic using its location-specific contact options; no demo OTP is accepted and no live booking is claimed.


## Reference-inspired homepage update
This is an original implementation using Dr. Choudhary's existing brand and verified details, not a copy of the reference site's branding or claims. Medical topics are general navigation only; emergency guidance directs patients to local emergency services.


## Visual direction update
The layout and visual hierarchy are inspired by the reference website's specialist-neurosurgery presentation: prominent doctor introduction, clear credentials, treatment-category cards, symptom-led navigation, hospital affiliation, FAQs and appointment actions. This build uses its own blue/teal palette and content. Do not reuse the reference doctor's credentials, procedure claims, testimonials or outcome claims for Dr. Choudhary. Verify all clinical and hospital details before publication.
