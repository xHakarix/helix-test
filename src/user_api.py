"""User management API — intentionally vulnerable for SAST testing."""
import sqlite3
import os
import subprocess
from flask import Flask, request, jsonify, make_response

app = Flask(__name__)
DB_PATH = "users.db"

# CWE-798: Hardcoded credentials
ADMIN_PASSWORD = "supersecret123"
API_KEY = "sk-live-abc123def456"

def get_db():
    return sqlite3.connect(DB_PATH)

@app.route("/api/users", methods=["GET"])
def search_users():
    query = request.args.get("q", "")
    db = get_db()
    # CWE-89: SQL Injection — user input concatenated into query
    cursor = db.execute(f"SELECT * FROM users WHERE name LIKE '%{query}%'")
    results = [dict(zip(["id", "name", "email"], row)) for row in cursor.fetchall()]
    return jsonify(results)

@app.route("/api/users/<int:user_id>", methods=["GET"])
def get_user(user_id):
    db = get_db()
    cursor = db.execute(f"SELECT * FROM users WHERE id = {user_id}")
    row = cursor.fetchone()
    if not row:
        return jsonify({"error": "Not found"}), 404
    return jsonify(dict(zip(["id", "name", "email", "password_hash"], row)))

@app.route("/api/run-report", methods=["POST"])
def run_report():
    report_name = request.json.get("name", "")
    # CWE-78: OS Command Injection — user input passed to shell
    output = subprocess.check_output(f"generate-report {report_name}", shell=True)
    return jsonify({"output": output.decode()})

@app.route("/api/upload", methods=["POST"])
def upload_file():
    filename = request.json.get("filename", "")
    content = request.json.get("content", "")
    # CWE-22: Path Traversal — no validation on filename
    filepath = os.path.join("/var/uploads", filename)
    with open(filepath, "w") as f:
        f.write(content)
    return jsonify({"saved": filepath})

@app.route("/api/login", methods=["POST"])
def login():
    password = request.json.get("password", "")
    # CWE-209: Information Exposure Through Error Message
    if password != ADMIN_PASSWORD:
        return jsonify({"error": f"Invalid password. Expected length: {len(ADMIN_PASSWORD)}"}), 401
    # CWE-614: Cookie without Secure flag
    resp = make_response(jsonify({"token": "admin-session-token"}))
    resp.set_cookie("session", "admin-session-token", httponly=False)
    return resp

@app.route("/api/debug")
def debug_info():
    # CWE-200: Information Exposure — leaks environment
    return jsonify({
        "env": dict(os.environ),
        "db_path": DB_PATH,
        "api_key": API_KEY,
    })

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0")
