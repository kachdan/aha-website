# Putting the site on Squarespace

The live site stays on Squarespace 7.0 (Marquee family, Shift template). This folder holds everything that gets pasted in. `npm run build` makes `pages/` and `settings.json`, so never edit those by hand: change `src/` and build again.

```
squarespace/
  page-header.html   Goes in every new page's settings: Advanced, Page Header Code Injection.
  pages/<page>.html  The whole page in one paste: header, content, footer and the request pop-up.
  site-header.html   Business facts for search engines, plus backup icon sizes. In the site's own Code Injection, Header.
  settings.json      Each page's address, search title and search description.
```

## Changing a page
1. Change `src/`, build, test, push.
2. Style and script changes show up on the live site by themselves within about ten minutes.
3. Wording or layout changes: Pages, pick the page, Edit, double-click the page, select all in the code box, paste `pages/<page>.html`, Save.
4. Anything shared (phone, menu, footer, form questions) means pasting every page again.
5. `site-header.html` goes in Code Injection, Header, after the Google tags. Leave the tags alone.

## Adding a page
Not Linked, +, Blank. Paste the page into one Code block (HTML), Save. Then paste `page-header.html` in its Advanced settings. Do the header last: put in first, it hides the empty page's starter block and the page can't be edited.

## Status: live since December 30, 2026
- Fifteen pages plus our not-found page (`page-not-found`, picked as the site's 404). The plan allows 20 pages turned on at once.
- Old pages were deleted December 30. Squarespace keeps them under Deleted Pages for 30 days, until about January 29, 2027.
- 19 redirects in Settings, Developer Tools, URL Mappings.
- Call tracking uses 404.732.6500, with dots, because it has to match the number on the pages.
- The `msvalidate.01` line at the top of Code Injection, Header, keeps Bing verified. Leave it there.
- The footer year updates itself from today's date.

## Microsoft Clarity
It loads from `src/scripts/site.js`, on alternativeheatingair.com only, and has been on since December 31, 2026 (project 101qdw7wh32, in the service@ account). Don't also paste Clarity's code into Squarespace: it would record twice and could start before the form is hidden.

## Rules
- The request form sends through the Google script in `google-script/`, not a Squarespace form.
