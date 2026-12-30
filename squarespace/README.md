# Putting the site on Squarespace

The live site stays on Squarespace 7.0 (Marquee family, Shift template). This folder holds everything that gets pasted in. `npm run build` makes `pages/` and `settings.json`, so never edit those by hand: change `src/` and build again.

```
squarespace/
  page-header.html   Goes in every new page's settings: Advanced, Page Header Code Injection.
  pages/<page>.html  The whole page in one paste: header, content, footer and the request pop-up.
  site-header.html   Business facts for search engines. Goes in the site's own Code Injection, Header, at the switch.
  settings.json      Each page's address, search title and search description.
```

## Building a page
1. New pages (not on the old site yet): Pages, Not Linked, +, Blank. Name it, then in its settings check the address and turn "Enable Page" off. Visitors get "not found". Signed in, you see it at `/address?noredirect`.
2. Settings, SEO: title and description from `settings.json`.
3. Edit the page, add one Code block (HTML), and paste `pages/<page>.html`. Save.
4. Last, Settings, Advanced: paste `page-header.html`. It loads the stylesheet and hides Squarespace's own header and footer on that page only. Put in first, it hides the empty page's starter block and the page can't be edited.
5. Home, About, Reviews, Services, Financing and Contact already exist and are live. Their hidden copies are ready. At the switch, either paste into the live page, or move the address to the copy. Both keep the same address.
6. To change a page later: Edit, double-click the page, select all in the code box, paste, Save.

## Status, December 30, 2026
- All fifteen pages are built, checked on desktop and phone width, and turned off for visitors. Nine have their final address. Home, About, Reviews, Services, Financing and Contact are hidden copies at /new-home, /new-about and so on.
- Dan decided no backups of the old pages.

## Switchover night
- Turn on the new pages, edit the old ones in place, set Home.
- SEO title format: Squarespace shows "Heating and Cooling of Atlanta, GA" as every page's title, even with an SEO title set. Fix the format in the site's SEO settings that night, since it changes live pages too.
- Keep the Google Ads, Analytics and call tracking code already in Code Injection. That snippet has the number as 404-732-6500 and our pages show dots, so check that call tracking still swaps it.
- Old public leftovers to decide on: Products, Customer Survey, /intro-1 and /intro-copy.
- 26 redirects from the old addresses (the list is in the baseline Analytics export).
- Check every page.

## Microsoft Clarity
It loads from `src/scripts/site.js`, on alternativeheatingair.com only, and stays off until `clarityId` is filled in. Don't also paste Clarity's code into Squarespace: it would record twice and could start before the form is hidden.

## Rules
- Nothing goes live without Dan's go.
- The request form sends through the Google script in `google-script/`, not a Squarespace form.
- When something shared changes (phone, menu, footer), build and paste every page again. Style and script changes need no pasting.
