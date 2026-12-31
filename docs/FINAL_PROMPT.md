# Final build prompt

You are upgrading an existing frontend demo (React, TypeScript, Vite) into a complete
pharmacy website for Uttar Pradesh. I will show it to pharmacy owners to win orders.

First read AGENTS.md, docs/blueprint.md and the whole codebase. Report what exists, what is
broken and what is missing from this prompt. Then continue. Extend the existing code; do not
start again. This prompt replaces the earlier ownership split: you may edit every file.

## Rules

- Frontend only. No server, no real login. Owner edits are saved in localStorage.
- All sample data is invented. Show "Demo website with sample data" on every page.
- No cart, order, buy or WhatsApp order buttons. No discounts or offers. No product photos.
- No cure claims, uses, dosage or side effect text for any medicine.
- No cookies, analytics, patient data, prescriptions, or supplier Aadhaar and phone numbers.
- Never write "government approved", "verified" or "100% compliant".
- English and Hindi on every visitor page. Works at 360px. Opens without login.

## A. Required by UP FSDA order 838 (1 October 2026)

A1. A public website anyone can open.
A2. Pharmacy name.
A3. Drug licence number or numbers, with form (20, 21, and 20F, 20B, 21B only if held).
A4. Licence holder's name.
A5. Address of the licensed premises with PIN.
A6. Appointed pharmacist's name.
A7. Pharmacist's registration number.
A8. Pharmacist's photo.
A9. Stock details, updated every week, with the last updated date.
A10. All of the above kept current.
A11. Website address shown at the counter, reachable by QR code or app.

## B. Hospital and in-patient pharmacies, additionally

B1. Price list with manufacturer, brand name, generic name, PTR and PTC.
B2. Include medicines, medical devices and nutraceuticals.
PTR is what the pharmacy paid. PTC is what the patient pays and must not exceed MRP.

## C. Good practice, not listed in the order (label these separately in the owner checklist)

Pharmacist qualification and duty hours, owner name, GSTIN, store hours, enquiry phone,
grievance officer, prescription schedule notices, PvPI helpline 1800-180-3024 with a slot
for the official QR image, privacy notice, disclaimer, update history.

## Pages

Header on every visitor page: pharmacy name, Home, Medicines, Licence, Pharmacist, About,
Contact, language switch. Bottom bar on phones. Footer: address, licence numbers, last
updated date, ADR helpline, grievance, policies, "Medicines are not sold online".

1. Home /b/:slug
   Pharmacy name and address (A2, A5), open or closed, large medicine search, stock updated
   date (A9), licence summary (A3, A4), pharmacist card with photo (A6 to A8), categories,
   services, hours, location, contact.

2. Medicines /b/:slug/stock
   All items. Search by brand or generic. Filters for category, schedule and availability.
   A to Z sorting. Columns: brand, generic, manufacturer, strength, form, pack, schedule,
   availability. Hospital only: PTR, PTC, MRP, price unit (B1, B2). Last updated date on top.

3. Medicine detail /b/:slug/medicine/:id
   Brand, generic, composition, strength, form, pack, manufacturer, category, schedule
   notice, availability, last updated, and hospital prices. No order or enquiry button.

4. Licences /b/:slug/licence
   Table: form, licence number, holder, premises, issue date, status declared by pharmacy
   (A2 to A5). Owner name and GSTIN. A line on how to confirm details with the authorities.

5. Pharmacist /b/:slug/pharmacist
   Photo, name, registration number, qualification, duty hours (A6 to A8).

6. Stock updates /b/:slug/updates
   Weekly history with date and what was added, removed or changed (A9, A10).

7. About /b/:slug/about and 8. Contact /b/:slug/contact
   Store introduction, services, timings, enquiry phone marked "not for orders", grievance
   officer. No message form.

8. Policies /policies
   Disclaimer, prescription medicines (H, H1, X), privacy, grievance, ADR, accessibility.
   Use the English and Hindi text in docs/blueprint.md exactly.

9. Counter poster /b/:slug/poster
   Printable QR code and website address (A11).

10. Owner panel /owner
    Setup form for every A, B and C field, including photo; add and edit medicines; CSV
    upload; saving updates the site, the last updated date and history. A checklist showing
    each A and B item as present or missing with a link to fix it. Reset demo.

Keep the existing showcase page at / and link the sample pharmacies from it.

## Data

One retail pharmacy and one hospital pharmacy, each with at least 40 items with invented
brands. Retail shows no PTR or PTC. Schedule X appears only with Form 20F and shows no
quantity. The demo address for QR codes comes from the deployed site URL.

## How to work

Work only on main. One small commit per logical change, Conventional Commits, no emoji, no
tool mentions, no co-author lines. Stage files by name. npm run check must pass before each
commit, then git pull --rebase and git push.

Order: data model, navigation, home, medicines, detail, licence and pharmacist, updates,
about and contact, policies, poster, owner panel, design polish, final test.

## Finish

Report a table with each item A1 to A11, B1, B2: pass or fail, and the page where it shows.
Open every route directly and after refresh. Fix failures before saying you are done.
