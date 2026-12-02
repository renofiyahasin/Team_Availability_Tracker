# Team Availability Tracker

A beginner-friendly Flask + SQLite project for viewing team availability and updating it instantly with the JavaScript Fetch API.

## Features

- Dashboard with Total, Available, and Unavailable member counts
- Six sample team members added automatically on first run
- Accessible availability switches with keyboard support
- Flask JSON API and SQLite persistence
- Updates the page without refreshing
- Responsive layout for desktop and mobile
- Input validation and helpful API error responses

## Windows 11 setup (VS Code)

1. **Extract the ZIP file.**
2. Open the extracted `Team_Availability_Tracker` folder in VS Code. Make sure `app.py` is directly inside this folder.
3. Open **Terminal → New Terminal** in VS Code.
4. Create a virtual environment:

   ```powershell
   py -m venv .venv
   ```

5. Activate it:

   ```powershell
   .\.venv\Scripts\Activate.ps1
   ```

   If PowerShell blocks activation, run this command in the same terminal, then activate again:

   ```powershell
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   .\.venv\Scripts\Activate.ps1
   ```

6. Install dependencies:

   ```powershell
   py -m pip install -r requirements.txt
   ```

7. Run the application:

   ```powershell
   py app.py
   ```

8. Open this address in your browser:

   **http://127.0.0.1:5000**

Keep the terminal running while you use the dashboard. Press `Ctrl + C` in the terminal to stop the server.

## How to test the toggle and database

1. Open the dashboard. You should see six team members and the three summary cards.
2. Switch one member from Available to Unavailable (or the reverse). The status label and summary counts should update immediately, without a page refresh.
3. Refresh the browser page. The same updated status should still appear. This confirms that the change was saved in SQLite.
4. The database file `team_availability.db` is created automatically in the project folder when the app first starts. Do not delete it if you want to keep your saved availability values.

## API endpoints

- `GET /` — displays the dashboard.
- `GET /api/users` — returns all members and summary counts as JSON.
- `PATCH /api/users/<id>/availability` — saves a boolean availability value.

Example PATCH JSON body:

```json
{
  "available": true
}
```

The API accepts only a real JSON boolean (`true` or `false`), not text such as `"true"` or a number such as `1`.

## Project structure

```text
Team_Availability_Tracker/
├── app.py
├── requirements.txt
├── README.md
├── .gitignore
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── script.js
```

The SQLite database is generated automatically at runtime and is intentionally excluded from Git.
