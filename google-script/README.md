# Request form script

Takes the website's "Request service" form, keeps each request in a Google Sheet, emails the office, and emails the customer a copy.

## Set it up (signed in as service@alternativeheatingair.com)
1. Make a Google Sheet named "Website requests". Open Extensions, then Apps Script.
2. Paste in `Code.gs`. In Project Settings, turn on "Show appsscript.json", then paste in `appsscript.json`.
3. Pick `testRequest`, press Run, and allow access. It asks for this one Sheet, for sending email, and for adding messages to this mailbox (it can't read any).
4. Check the service inbox: one office alert, one customer copy. Check the Sheet: one row.
5. Deploy, New deployment, Web app. Execute as: Me. Who has access: Anyone. Copy the web app address (it ends in `/exec`).
6. Put that address in `request.endpoint` in `src/site.mjs`, build, test, push.

## Changing it later
Edit the script, then Deploy, Manage deployments, edit, New version. The address stays the same. A new deployment would get a new address and the website would keep using the old one.

## Good to know
- Requests that look like spam still reach the office, marked "Possible spam", and get no customer copy.
- The office alert is placed straight in the inbox, because Gmail keeps mail from service@ to itself out of it. If that fails, it goes as a normal email.
- If neither works, the website asks the customer to call.
- The Sheet holds customer names and phone numbers. Don't share it by link.
