from pathlib import Path
import sqlite3

from flask import Flask, jsonify, render_template, request

BASE_DIR = Path(__file__).resolve().parent
DATABASE = BASE_DIR / "team_availability.db"

app = Flask(__name__)


def get_connection():
    """Open a SQLite connection and return rows as dictionaries."""
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    """Create the users table and add sample members on first run."""
    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                department TEXT NOT NULL,
                available INTEGER NOT NULL DEFAULT 0
                    CHECK (available IN (0, 1))
            )
            """
        )
        count = connection.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        if count == 0:
            sample_members = [
                ("Aarav", "Design", 1),
                ("Diya", "Development", 1),
                ("Kabir", "Marketing", 0),
                ("Meera", "Development", 1),
                ("Ishaan", "Support", 0),
                ("Ananya", "Design", 1),
            ]
            connection.executemany(
                "INSERT INTO users (name, department, available) VALUES (?, ?, ?)",
                sample_members,
            )


def serialize_user(row):
    return {
        "id": row["id"],
        "name": row["name"],
        "department": row["department"],
        "available": bool(row["available"]),
    }


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/api/users")
def get_users():
    try:
        with get_connection() as connection:
            rows = connection.execute(
                "SELECT id, name, department, available FROM users ORDER BY id"
            ).fetchall()
        users = [serialize_user(row) for row in rows]
        available_count = sum(user["available"] for user in users)
        return jsonify({
            "users": users,
            "summary": {
                "total": len(users),
                "available": available_count,
                "unavailable": len(users) - available_count,
            },
        }), 200
    except sqlite3.Error:
        app.logger.exception("Could not read team members")
        return jsonify({"error": "Unable to load team members. Please try again."}), 500


@app.patch("/api/users/<int:user_id>/availability")
def update_availability(user_id):
    if not request.is_json:
        return jsonify({"error": "Request must use JSON content type."}), 415

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or "available" not in payload:
        return jsonify({"error": 'JSON body must contain an "available" field.'}), 400

    available = payload["available"]
    if type(available) is not bool:
        return jsonify({"error": '"available" must be true or false.'}), 400

    try:
        with get_connection() as connection:
            cursor = connection.execute(
                "UPDATE users SET available = ? WHERE id = ?",
                (int(available), user_id),
            )
            if cursor.rowcount == 0:
                return jsonify({"error": "Team member not found."}), 404
            row = connection.execute(
                "SELECT id, name, department, available FROM users WHERE id = ?",
                (user_id,),
            ).fetchone()
        return jsonify({"user": serialize_user(row), "message": "Availability saved."}), 200
    except sqlite3.Error:
        app.logger.exception("Could not update availability")
        return jsonify({"error": "Unable to save this change. Please try again."}), 500


if __name__ == "__main__":
    initialize_database()
    app.run(debug=True)
