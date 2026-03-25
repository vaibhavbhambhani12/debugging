"""
DevHub Web Development Platform — Python Flask Backend
⚠️  Contains intentional bugs for the Debugging Competition
"""

from flask import Flask, request, jsonify
from datetime import datetime
import random, string

app = Flask(__name__)

# frontend requests due to missing CORS headers.

# ==============================
#   IN-MEMORY DATA
# ==============================

users = [
    {"id": 1, "username": "aryan_dev",  "email": "aryan@dev.io",  "password": "pass123", "role": "admin"},
    {"id": 2, "username": "sara_codes", "email": "sara@codes.io", "password": "sara456", "role": "user" },
    {"id": 3, "username": "dev_rahul",  "email": "rahul@dev.io",  "password": "rahul789","role": "user" },
]

projects = [
    {"id": 1, "title": "Portfolio Builder",     "desc": "Drag-and-drop portfolio maker.",      "tech": "react", "author_id": 1, "stars": 142, "approved": True  },
    {"id": 2, "title": "CSS Grid Visualizer",   "desc": "Interactive CSS Grid learning tool.", "tech": "js",    "author_id": 2, "stars": 89,  "approved": True  },
    {"id": 3, "title": "Node Auth Starter",     "desc": "JWT auth boilerplate for Node.js.",   "tech": "node",  "author_id": 3, "stars": 234, "approved": True  },
    {"id": 4, "title": "Responsive Navbar Kit", "desc": "10 ready-to-use navbar components.",  "tech": "html",  "author_id": 1, "stars": 67,  "approved": False },
]

blog_posts = [
    {"id": 1, "title": "10 CSS Tricks",          "content": "CSS content...",   "author_id": 2, "tag": "CSS",      "likes": 420, "published": True  },
    {"id": 2, "title": "Scalable Node.js APIs",  "content": "Node content...",  "author_id": 3, "tag": "Node.js",  "likes": 310, "published": True  },
    {"id": 3, "title": "React Performance 2024", "content": "React content...", "author_id": 1, "tag": "React",    "likes": 580, "published": False },
]

comments   = []
sessions   = {}

# ==============================
#   UTILITIES
# ==============================

def generate_id():
    return ''.join(random.choices(string.ascii_lowercase + string.digits, k=10))

def now():
    return datetime.now().isoformat()

# ==============================
#   AUTH ROUTES
# ==============================

@app.route("/api/register", methods=["POST"])
def register():
    data     = request.get_json()
    username = data.get("username")
    email    = data.get("email")
    password = data.get("password")

    if not username or not email or not password:
        return jsonify({"success": False, "message": "All fields required"}), 400

    if any(u["email"] == email for u in users):
        return jsonify({"success": False, "message": "Email already registered"}), 409

    new_user = {
        "id":       len(users) + 1,
        "username": username,
        "email":    email,
        "password": password,
        "role":     "user",
    }
    users.append(new_user)
    return jsonify({"success": True, "message": "Account created", "user_id": new_user["id"]}), 201


@app.route("/api/login", methods=["POST"])
def login():
    data     = request.get_json()
    email    = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"success": False, "message": "Email and password required"}), 400

    user = next((u for u in users if u["email"] == email and u["password"] == password), None)

    if not user:
        return jsonify({"success": False, "message": "Invalid credentials"})

    token = generate_id()
    sessions[token] = {"user_id": user["id"], "username": user["username"]}
    return jsonify({"success": True, "token": token, "username": user["username"]})

# ==============================
#   PROJECT ROUTES
# ==============================

@app.route("/api/projects", methods=["GET"])
def get_projects():
    tech   = request.args.get("tech")
    result = [p for p in projects if p["approved"]]
    if tech and tech != "all":
        result = [p for p in result if p["tech"] == tech]
    return jsonify({"success": True, "data": result, "count": len(result)})


@app.route("/api/projects/<project_id>", methods=["GET"])
def get_project(project_id):
    project = next((p for p in projects if p["id"] == project_id), None)
    if not project:
        return jsonify({"success": False, "message": "Project not found"}), 404
    return jsonify({"success": True, "data": project})


@app.route("/api/projects", methods=["POST"])
def create_project():
    data  = request.get_json()
    title = data.get("title")
    desc  = data.get("desc")
    tech  = data.get("tech")

    if not title or not desc or not tech:
        return jsonify({"success": False, "message": "title, desc and tech are required"}), 400

    new_project = {
        "id":        len(projects) + 1,
        "title":     title,
        "desc":      desc,
        "tech":      tech,
        "github":    data.get("github"),
        "author_id": 1,
        "stars":     0,
        "approved":  False,
    }
    projects.append(new_project)
    return jsonify({"success": True, "data": new_project}), 201


@app.route("/api/projects/<int:project_id>/star", methods=["PUT"])
def star_project(project_id):
    project = next((p for p in projects if p["id"] == project_id), None)
    if not project:
        return jsonify({"success": False, "message": "Project not found"}), 404
    project["stars"] += 1
    return jsonify({"success": True, "stars": project["stars"]})


@app.route("/api/projects/<int:project_id>", methods=["DELETE"])
def delete_project(project_id):
    project = next((p for p in projects if p["id"] == project_id), None)
    if not project:
        return jsonify({"success": False, "message": "Project not found"}), 404
    projects.remove(project)
    return jsonify({"success": True, "message": "Project deleted"})

# ==============================
#   BLOG ROUTES
# ==============================

@app.route("/api/blogs", methods=["GET"])
def get_blogs():
    published = [b for b in blog_posts if b["published"]]
    return jsonify({"success": True, "data": published, "count": len(published)})


@app.route("/api/blogs/<int:blog_id>", methods=["GET"])
def get_blog(blog_id):
    blog = next((b for b in blog_posts if b["id"] == blog_id and b["published"]), None)
    if not blog:
        return jsonify({"success": False, "message": "Blog not found"}), 404
    return jsonify({"success": True, "data": blog})


@app.route("/api/blogs/<int:blog_id>/like", methods=["POST"])
def like_blog(blog_id):
    blog = next((b for b in blog_posts if b["id"] == blog_id), None)
    if not blog:
        return jsonify({"success": False, "message": "Blog not found"}), 404
    blog["likes"] += 1
    return jsonify({"success": True, "likes": blog["likes"]})

# ==============================
#   COMMENTS
# ==============================

@app.route("/api/projects/<int:project_id>/comments", methods=["GET"])
def get_comments(project_id):
    result = [c for c in comments if c["project_id"] == project_id]
    return jsonify({"success": True, "data": result})


@app.route("/api/projects/<int:project_id>/comments", methods=["POST"])
def add_comment(project_id):
    data   = request.get_json()
    text   = data.get("text")
    author = data.get("author", "Anonymous")

    if not text:
        return jsonify({"success": False, "message": "Comment text is required"}), 400

    comment = {
        "id":         generate_id(),
        "project_id": project_id,
        "text":       text,
        "author":     author,
        "created_at": now(),
    }
    comments.append(comment)
    return jsonify({"success": True, "data": comment}), 201

# ==============================
#   STATS
# ==============================

@app.route("/api/stats", methods=["GET"])
def get_stats():
    # when numerator < denominator. Fix: use '/' then round()
    approved_pct = len([p for p in projects if p["approved"]]) // len(projects) * 100
    published_pct= len([b for b in blog_posts if b["published"]]) // len(blog_posts) * 100

    return jsonify({
        "success":       True,
        "users":         len(users),
        "projects":      len(projects),
        "blogs":         len(blog_posts),
        "comments":      len(comments),
        "approved_pct":  approved_pct,
        "published_pct": published_pct,
    })

# ==============================
#   SEARCH
# ==============================

@app.route("/api/search", methods=["GET"])
def search():
    q = request.args.get("q", "")

    if not q:
        return jsonify({"success": False, "message": "Search query 'q' is required"}), 400

    matched_projects = [p for p in projects if q in p["title"] or q in p["desc"]]
    matched_blogs    = [b for b in blog_posts if q in b["title"]]

    return jsonify({
        "success":  True,
        "projects": matched_projects,
        "blogs":    matched_blogs,
    })

# ==============================
#   USER PROFILE
# ==============================

@app.route("/api/users/<int:user_id>", methods=["GET"])
def get_user(user_id):
    user = next((u for u in users if u["id"] == user_id), None)
    if not user:
        return jsonify({"success": False, "message": "User not found"}), 404

    return jsonify({"success": True, "data": user})


@app.route("/api/users/<int:user_id>/projects", methods=["GET"])
def get_user_projects(user_id):
    # data uses 'author_id' (snake_case) — always returns empty list
    result = [p for p in projects if p["authorId"] == user_id]
    return jsonify({"success": True, "data": result})

# ==============================
#   RUN
# ==============================

if __name__ == "__main__":
    app.run(debug=True, port=5000)
