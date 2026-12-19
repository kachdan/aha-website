# Putting the site on Squarespace

The live site stays on Squarespace. This folder holds everything that gets pasted in. It is built by `npm run build`, so never edit these files by hand: change `src/` and build again.

```
squarespace/
  header.html        The site header with the menu. Replaces Squarespace's own header.
  footer.html        The site footer. Replaces Squarespace's own footer.
  request.html       The "Request service" pop-up. Goes on every page, after the footer, except Contact: that page has the steps built in.
  blocks/<page>/     One code block per section, numbered in page order.
```

## The plan

1. **Save the "before" numbers.** Done on December 17, 2026. See `09_2026_Redesign/Baseline 2026-12-17` on Dan's Mac.
2. **Victor reviews the preview** on GitHub Pages at the walkthrough. Answers from that call go into `src/site.mjs` and `src/content/`.
3. **Back up the live pages.** Duplicate each page that will change into Not Linked, named "(backup)", and take a full-page screenshot.
4. **Load the stylesheet once.** Settings, Developer Tools, Code Injection, Header:

   ```html
   <link rel="preload" href="https://kachdan.com/aha-website/assets/fonts/archivo-variable.woff2" as="font" type="font/woff2" crossorigin>
   <link rel="preload" href="https://kachdan.com/aha-website/assets/fonts/source-sans-3-variable.woff2" as="font" type="font/woff2" crossorigin>
   <link rel="stylesheet" href="https://kachdan.com/aha-website/assets/aha.css">
   ```

   And in Code Injection, Footer:

   ```html
   <script src="https://kachdan.com/aha-website/assets/site.js" defer></script>
   ```

5. **Build each new page hidden first.** Make the page in Not Linked. For each section, add a Code block and paste the matching file from `blocks/<page>/`, in number order. Stretch each block to full width.
6. **Pilot one page end to end**, check it on a phone and a computer, then do the rest.
   Squarespace has no slot for a custom header, so how `header.html` and `footer.html` go in gets settled on the pilot page: a code block at the top and bottom of each page with Squarespace's own header and footer hidden, or a small script that adds them.
7. **Switch over in one evening.** Swap the menu, header and footer, set up redirects from the old addresses (the list of 26 is in the baseline Analytics export), then check every page.

## Rules

- Edit pages in place, never build a copy and swap. The page keeps its address, its search history and its settings.
- Keep Squarespace doing what it does better: the contact form (it sends to the office), images, and the page settings.
- The contact form in `blocks/contact/` is for looks only. On the live site, use a native Squarespace form styled with these classes, and relabel its button "Request a call back".
- Nothing goes live without Dan's go.

## Fine tuning

The stylesheet only styles our own markup (`.aha-sqs`), so it never changes Squarespace's own content. Squarespace's type scale may still win over some of our sizes inside code blocks. That gets tuned on the pilot page, by adding rules at the end of `src/styles/aha.css` under a new "Inside Squarespace" section.
