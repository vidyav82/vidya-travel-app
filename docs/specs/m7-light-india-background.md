# Spec: Light theme with an India places background

**Milestone:** M7 · **Status:** Approved

<!-- Sections 1–3 were drafted by the AI from your request. Change anything that isn't what you meant. -->

## 1. Why
As a family planning a trip, I want a bright, light page with famous places in India in the background, so that the planner feels welcoming and easy to read, in the daytime and on a phone outdoors.

## 2. Done when
- [ ] When I open the home page, I see a light background showing well-known places in India (for example the Taj Mahal, Mysore Palace, India Gate and the Kerala backwaters).
- [ ] All text, cards, buttons, form fields and the budget tracker are easy to read on the light background. Every text colour passes WCAG AA contrast.
- [ ] The page stays light even if my phone or laptop is set to dark mode.
- [ ] On a phone, the background still looks good and the page loads quickly. Images are compressed, and the form shows before the pictures finish loading.
- [ ] Each photo's credit and licence is shown in a small "Photo credits" line at the bottom of the page.

## 3. Not now
- A dark/light switch
- A different background for each destination
- Animated or video backgrounds

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **Pictures (your decision needed):** we can't copy random photos from the internet; the site is public, so every picture needs a licence that allows it. Two options:
  1. **Chosen:** 4 photos from Wikimedia Commons that are public domain or CC BY / CC BY-SA, credited on the page. You pick the photos, or I suggest them and you check them.
  2. Your own photos.

  Either way:
  - each photo is resized to about 1600 px wide and saved as WebP under about 250 KB in `public/backgrounds/`
  - credits are listed in `public/backgrounds/CREDITS.md`
- **Look (as built):** the four photos sit in a 2×2 grid across the top of the page (a single row of four cropped the wide photos too much), behind the cream overlay.
- **Look (as planned):**
  - The photos sit in a soft collage or a slow fade at the top of the page, behind a white-to-cream overlay (about 75–85% opaque), so the text always reads clearly.
  - Saffron, marigold and teal accents, picked from the rangoli colours.
  - Cards become white at 85% opacity with a light blur, slate-coloured text, and amber-600 buttons with white text.
- **Files:**
  - `app/globals.css`:
    - replace `.bg-palace-night` with `.bg-india-day` (the background images, overlay and cream base colour)
    - remove the `prefers-color-scheme: dark` block so the page is always light
  - `components/ui.ts`: switch the shared classes (card, input, buttons, tags, notice, error) to light colours. Inputs use `[color-scheme:light]`.
  - `app/page.tsx`:
    - use the new background, with dark text colours
    - the changelog cards
    - a "Photo credits" footer
    - the M7 changelog entry, and change M0's "Night-sky landing page" wording only if you want
  - components with their own dark colours: the budget tracker, the option cards, `safety-tip-button.tsx`, `itinerary-view.tsx`, and the chat from M6 if it's built first. They swap `text-white/…` and `amber-200` for light-theme colours. There are about 50 places to change.
  - `components/rangoli.tsx`: lower the opacity, or switch the white strokes to a darker colour, so it still shows on a light background.
- **Data shapes / model call:** none. This spec doesn't touch the AI or the data.

## 5. Tasks
- [x] Choose and add the licensed photos (compressed) to `public/backgrounds/` with `CREDITS.md`
- [x] Add the `.bg-india-day` background and make the page always light in `globals.css`
- [x] Switch the shared classes in `components/ui.ts` to the light theme
- [x] Update the components and page that have their own dark colours, and tone down the rangoli
- [x] Add the "Photo credits" footer and the M7 changelog entry
- [ ] Check contrast and look on a phone-sized screen (contrast checked: all text passes AA; phone look still to check on a real phone)

## 6. Check
- [ ] Every line in "Done when" is true
- [x] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass
