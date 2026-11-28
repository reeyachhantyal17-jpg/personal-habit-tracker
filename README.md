# Personal Habit Tracker

A browser-based senior project built with HTML, CSS, and JavaScript.

## Run locally

1. Download and unzip the project.
2. Open the folder in Visual Studio Code.
3. Open `index.html` in a browser (or use VS Code's Live Server extension).
4. Click **Add Habit**, enter a name and daily/weekly frequency, then save.
5. Click **Mark Done** to record completion. Open **History** or **Progress** to view results.
6. Use **Export JSON** to save a backup; **Import JSON** restores a backup and replaces existing data after confirmation.

## How it works

- Habits: `{ id, name, frequency, createdAt }`
- Completions: `{ habitId, date }`
- Stored under the browser localStorage key `personalHabitTracker.v1`.
- Daily habits allow one completion per local calendar day.
- Weekly habits allow one completion per Monday–Sunday week.
- Streaks count consecutive daily/weekly periods, starting in the current period or the preceding period if the current one is not yet completed.
- Data remains in the same browser/origin, unless browser site data is cleared. Export backups regularly.
- The dashboard counts all active habits as due for the current period; weekly habits count as complete for the whole week after one completion.

## Evidence to collect for your Development paper

1. Screenshot of the dashboard with three habits (two marked complete).
2. Screenshot of browser Developer Tools > Application > Local Storage showing the saved data.
3. Screenshot of the Progress tab showing streaks.
4. Screenshot of the JavaScript `save`, `toggle`, or `streak` function in VS Code.
5. Test the app with 100 habits and record actual elapsed times before claiming the one-second target is met.

## GitHub Pages

Create a GitHub repository, upload `index.html`, `styles.css`, and `app.js` to the repository root, then open Settings > Pages and choose Deploy from a branch, main, /(root). Wait for the published URL.

## Limitations

No accounts, server database, automatic synchronization, or cloud backups. Storage is limited by browser quota. This is an educational project; test functionality before making performance or accessibility claims.
