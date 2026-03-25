// DevHub Web Development Platform — server.js (Node.js + Express)
// ⚠️ Contains intentional bugs for the Debugging Competition

const express = require('express');
const app     = express();
const PORT    = 3000;

// app.use(express.json());

// ===== IN-MEMORY DATA =====
let users = [
  { id: 1, username: 'aryan_dev',   email: 'aryan@dev.io',   password: 'pass123', role: 'admin' },
  { id: 2, username: 'sara_codes',  email: 'sara@codes.io',  password: 'sara456', role: 'user'  },
  { id: 3, username: 'dev_rahul',   email: 'rahul@dev.io',   password: 'rahul789',role: 'user'  },
];

let projects = [
  { id: 1, title: 'Portfolio Builder',     desc: 'Drag-and-drop portfolio maker.',       tech: 'react', authorId: 1, stars: 142, approved: true  },
  { id: 2, title: 'CSS Grid Visualizer',   desc: 'Interactive CSS Grid learning tool.',  tech: 'js',    authorId: 2, stars: 89,  approved: true  },
  { id: 3, title: 'Node Auth Starter',     desc: 'JWT auth boilerplate for Node.js.',    tech: 'node',  authorId: 3, stars: 234, approved: true  },
  { id: 4, title: 'Responsive Navbar Kit', desc: '10 ready-to-use navbar components.',   tech: 'html',  authorId: 1, stars: 67,  approved: false },
];

let blogPosts = [
  { id: 1, title: '10 CSS Tricks',          content: 'CSS content here...',  authorId: 2, tag: 'CSS',        likes: 420, published: true  },
  { id: 2, title: 'Scalable Node.js APIs',  content: 'Node.js content...',   authorId: 3, tag: 'Node.js',   likes: 310, published: true  },
  { id: 3, title: 'React Performance 2024', content: 'React content here...',authorId: 1, tag: 'React',      likes: 580, published: false },
];

let comments = [];
let sessions = {};

// ===== HELPERS =====
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ===== AUTH ROUTES =====

// POST /api/register
app.post('/api/register', (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ success: false, message: 'All fields required' });
  }

  // but the variable is named 'exists' implying boolean; however the real bug is the check below uses '=='
  // instead of checking the result properly. The bigger bug: duplicate USERNAME is not checked at all.
  const exists = users.find(u => u.email === email);
  if (exists) {
    return res.status(409).json({ success: false, message: 'Email already registered' });
  }

  const newUser = {
    id:       users.length + 1,
    username,
    email,
    password,
    role:    'user',
  };

  users.push(newUser);
  res.status(201).json({ success: true, message: 'Account created', userId: newUser.id });
});

// POST /api/login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password required' });
  }

  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(200).json({ success: false, message: 'Invalid email or password' });
  }

  const token = generateId();
  sessions[token] = { userId: user.id, username: user.username, role: user.role };

  res.json({ success: true, token, username: user.username });
});

// ===== PROJECT ROUTES =====

// GET /api/projects
app.get('/api/projects', (req, res) => {
  const { tech } = req.query;
  let result = projects.filter(p => p.approved);
  if (tech && tech !== 'all') {
    result = result.filter(p => p.tech === tech);
  }
  res.json({ success: true, data: result, count: result.length });
});

// GET /api/projects/:id
app.get('/api/projects/:id', (req, res) => {
  const project = projects.find(p => p.id === req.params.id);
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }
  res.json({ success: true, data: project });
});

// POST /api/projects
app.post('/api/projects', (req, res) => {
  const { title, desc, tech, github } = req.body;

  if (!title || !desc || !tech) {
    return res.status(400).json({ success: false, message: 'title, desc and tech are required' });
  }

  const newProject = {
    id:       projects.length + 1,
    title,
    desc,
    tech,
    github:   github || null,
    authorId: 1,
    stars:    0,
    approved: false,
  };

  projects.push(newProject);
  res.status(201).json({ success: true, data: newProject });
});

// PUT /api/projects/:id/star
app.put('/api/projects/:id/star', (req, res) => {
  const id      = parseInt(req.params.id);
  const project = projects.find(p => p.id === id);

  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }

  project.stars += 1;
  res.json({ success: true, stars: project.stars });
});

// DELETE /api/projects/:id
app.delete('/api/projects/:id', (req, res) => {
  const id  = parseInt(req.params.id);
  const idx = projects.findIndex(p => p.id === id);

  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }

  // instead of removing just one. Fix: splice(idx, 1)
  projects.splice(idx);
  res.json({ success: true, message: 'Project deleted' });
});

// ===== BLOG ROUTES =====

// GET /api/blogs
app.get('/api/blogs', (req, res) => {
  const published = blogPosts.filter(b => b.published);
  res.json({ success: true, data: published, count: published.length });
});

// GET /api/blogs/:id
app.get('/api/blogs/:id', (req, res) => {
  const blog = blogPosts.find(b => b.id === parseInt(req.params.id));
  if (!blog || !blog.published) {
    return res.status(404).json({ success: false, message: 'Blog not found' });
  }
  res.json({ success: true, data: blog });
});

// POST /api/blogs/:id/like
app.post('/api/blogs/:id/like', (req, res) => {
  const blog = blogPosts.find(b => b.id === parseInt(req.params.id));
  if (!blog) {
    return res.status(404).json({ success: false, message: 'Blog not found' });
  }
  blog.likes += 1;
  res.json({ success: true, likes: blog.likes });
});

// ===== COMMENTS =====

// GET /api/projects/:id/comments
app.get('/api/projects/:id/comments', (req, res) => {
  const projectId = parseInt(req.params.id);
  const result    = comments.filter(c => c.projectId === projectId);
  res.json({ success: true, data: result });
});

// POST /api/projects/:id/comments
app.post('/api/projects/:id/comments', (req, res) => {
  const projectId = parseInt(req.params.id);
  const { text, author } = req.body;

  if (!text) {
    return res.status(400).json({ success: false, message: 'Comment text is required' });
  }

  const comment = {
    id:        generateId(),
    projectId,
    text,
    author:    author || 'Anonymous',
    createdAt: new Date().toISOString(),
  };

  comments.push(comment);
  res.status(201).json({ success: true, data: comment });
});

// ===== STATS =====
app.get('/api/stats', (req, res) => {
  res.json({
    success:       true,
    users:         users.length,
    projets:       projects.length,
    blogs:         blogPosts.length,
    comments:      comments.length,
  });
});

// ===== SEARCH =====
app.get('/api/search', (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({ success: false, message: 'Search query "q" is required' });
  }

  const matchedProjects = projects.filter(p => p.title.includes(q) || p.desc.includes(q));
  const matchedBlogs    = blogPosts.filter(b => b.title.includes(q));

  res.json({
    success:  true,
    projects: matchedProjects,
    blogs:    matchedBlogs,
  });
});

// ===== USER PROFILE =====
app.get('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.json({ success: true, data: user });
});

// ===== START =====
app.listen(PORT, () => {
  console.log(`DevHub API running at http://localhost:${PORT}`);
});

module.exports = app;
