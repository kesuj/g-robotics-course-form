# G.Robotics course registration form

One registration form for every G.Robotics course. Entries go to a Google Sheet.

## Add or change a course

Edit `src/config.ts` only. Each course is one entry in `COURSES`:

```ts
{
  id: "drone-basics",            // used in links: ?course=drone-basics
  title: "Drone Basics",
  summary: "How drones fly, and how to build and tune one.",
  duration: "5 days",            // optional
  fee: "Rs. 5,000",              // optional, shown only when set
  starts: "Starts 5 January",    // optional
  learn: ["...", "..."],         // optional
  takeHome: ["...", "..."],      // optional
  minAge: 12,                    // optional
  open: true,                    // false = collects "notify me" requests
}
```

Share `https://<your-site>/?course=drone-basics` to open the form with that course chosen.
Add `&src=tiktok` (or any word) to a link to record where the person came from.

## What the form collects

Name, age, phone, email (optional), course, preferred time, education, school or college, and a message.
If the age is under 18 it also asks for a parent or guardian's name and phone. These limits are in `AGE` in `src/config.ts`.

## Google Sheet setup (needed once)

The form sends more fields than the first version did. Update the Apps Script so they are saved:

1. Open the Apps Script project behind the form's link (script.google.com > My Projects).
2. Replace the code with `apps-script/Code.gs` from this repo and save.
   If the script is a separate project (not opened from the sheet), put the spreadsheet's ID in `SHEET_ID` at the top.
3. Deploy > Manage deployments > edit > Version: New version > Deploy.

The link in `SCRIPT_URL` stays the same. Entries appear in a sheet tab named "Registrations".

## Run locally

```
npm install
npm start
```

## Open it from a folder (no server)

`public/index.html` is only a template and shows a blank page on its own. To get a page that opens by double-click:

```
npm install
npm run build
```

then open `build/index.html`. The same `build` folder is what Vercel publishes.
