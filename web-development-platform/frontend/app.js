// DevHub Web Development Platform — app.js
// ⚠️ Contains intentional bugs for the Debugging Competition

// ===== MOCK DATA =====
const projects = [
  { id: 1, title: "Portfolio Builder",      desc: "A drag-and-drop portfolio maker for developers.",         tech: "react", author: "aryan_dev",   stars: 142, github: "#", demo: "#" },
  { id: 2, title: "CSS Grid Visualizer",    desc: "Interactive tool to learn and visualize CSS Grid.",       tech: "js",    author: "sara_codes",  stars: 89,  github: "#", demo: "#" },
  { id: 3, title: "Node Auth Starter",      desc: "Production-ready JWT auth boilerplate for Node.js.",      tech: "node",  author: "dev_rahul",   stars: 234, github: "#", demo: "#" },
  { id: 4, title: "Responsive Navbar Kit",  desc: "10 ready-to-use responsive navbar components.",            tech: "html",  author: "css_wizard",  stars: 67,  github: "#", demo: "#" },
  { id: 5, title: "React Hook Library",     desc: "Collection of 30+ custom React hooks for any project.",   tech: "react", author: "hook_master", stars: 318, github: "#", demo: "#" },
  { id: 6, title: "REST API Tester",        desc: "Lightweight in-browser API testing tool.",                tech: "js",    author: "api_ninja",   stars: 195, github: "#", demo: "#" },
];

const blogPosts = [
  { id: 1, title: "10 CSS Tricks Every Developer Should Know",        tag: "CSS",        author: "sara_codes",  date: "Dec 12, 2024", reads: 4200 },
  { id: 2, title: "Building Scalable Node.js APIs with Express",      tag: "Node.js",    author: "dev_rahul",   date: "Dec 8,  2024", reads: 3100 },
  { id: 3, title: "React Performance Optimization in 2024",           tag: "React",      author: "hook_master", date: "Dec 5,  2024", reads: 5800 },
  { id: 4, title: "Understanding JavaScript Closures Once and For All",tag: "JavaScript", author: "aryan_dev",  date: "Dec 1,  2024", reads: 7200 },
  { id: 5, title: "A Complete Guide to CSS Flexbox",                  tag: "CSS",        author: "css_wizard",  date: "Nov 28, 2024", reads: 6400 },
  { id: 6, title: "Introduction to Web Accessibility (a11y)",         tag: "HTML",       author: "a11y_guru",   date: "Nov 24, 2024", reads: 2900 },
];

const stats = { users: 12400, projects: 3800, blogs: 950, comments: 28600 };

let activeFilter  = 'all';
let currentModal  = null;

// ===== INIT =====
window.addEventListener('DOMContentLoaded', () => {
  animateStats();
  renderProjects('all');
  renderBlogs();
});

// ===== ANIMATE STATS =====
function animateStats() {
  const targets = [
    { id: 'stat-users',    target: stats.users    },
    { id: 'stat-projects', target: stats.projects },
    { id: 'stat-blogs',    target: stats.blogs    },
    { id: 'stat-comments', target: stats.comments },
  ];

  targets.forEach(({ id, target }) => {
    let current  = 0;
    const step   = Math.ceil(target / 60);
    const el     = document.getElementById(id);
    const timer  = setInterval(() => {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = current.toLocaleString();
    }, 25);
  });
}

// ===== RENDER PROJECTS =====
function renderProjects(filter) {
  activeFilter = filter;

  // Update active filter button
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  // buttons don't have that attribute; onclick is used instead. Active class never updates.
  const activeBtn = document.querySelector(`.filter-btn[data-filter="${filter}"]`);
  if (activeBtn) activeBtn.classList.add('active');

  const filtered = filter === 'all' ? projects : projects.filter(p => p.tech === filter);
  const grid     = document.getElementById('projects-grid');

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="color:var(--text-muted)">No projects found for this filter.</p>`;
    return;
  }

  grid.innerHTML = filtered.map(p => `
    <div class="project-card">
      <h3>${p.title}</h3>
      <p>${p.desc}</p>
      <span class="tech-badge">${p.tech.toUpperCase()}</span>
      <div class="project-links">
        <a href="${p.github}">GitHub</a>
        <a href="${p.demo}">Live Demo</a>
      </div>
      <div style="margin-top:12px; font-size:0.8rem; color:var(--text-muted)">
        ⭐ ${p.stars} &nbsp; 👤 ${p.author}
      </div>
    </div>
  `).join('');
}

function filterProjects(filter) {
  renderProjects(filter);
}

// ===== RENDER BLOGS =====
function renderBlogs() {
  const grid = document.getElementById('blog-grid');
  grid.innerHTML = blogPosts.map(post => `
    <div class="blog-card">
      <div class="blog-card-body">
        <div class="blog-tag">${post.tag}</div>
        <h3>${post.title}</h3>
        <p>A deep dive into ${post.tag} concepts for modern web developers.</p>
        <div class="blog-meta">
          <span>👤 ${post.author}</span>
          <span>📅 ${post.date}</span>
          <span>👁 ${post.reads.toLocaleString()}</span>
        </div>
      </div>
    </div>
  `).join('');
}

// ===== SUBMIT PROJECT =====
function submitProject(event) {
  event.preventDefault();

  const title = document.getElementById('proj-title').value.trim();
  const desc  = document.getElementById('proj-desc').value.trim();
  const tech  = document.getElementById('proj-tech').value;
  const url   = document.getElementById('proj-url').value.trim();

  if (!title || !desc || !tech) {
    showToast('Please fill in all required fields.', 'error');
    return;
  }

  // so plain text like "httpfakelink" passes validation
  if (url && !/^https:\/\/github\.com\//.test(url)) {
    showToast('Please enter a valid GitHub URL.', 'error');
    return;
  }

  const newProject = {
    id:     projects.length + 1,
    title,
    desc,
    tech,
    author: 'you',
    stars:  0,
    github: url || '#',
    demo:   '#',
  };

  projects.unshift(newProject);
  renderProjects(activeFilter);
  document.getElementById('project-form').reset();
  showToast('Project submitted successfully! 🎉', 'success');
}

// ===== NEWSLETTER =====
function subscribeNewsletter() {
  const email = document.getElementById('newsletter-email').value.trim();

  if (!email) {
    showToast('Please enter your email.', 'error');
    return;
  }

  showToast(`Subscribed with ${email}! Welcome aboard. 📧`, 'success');
  document.getElementById('newsletter-email').value = '';
}

// ===== CONTACT FORM =====
function sendMessage(event) {
  event.preventDefault();

  const name  = document.getElementById('contact-name').value.trim();
  const email = document.getElementById('contact-email').value.trim();
  const msg   = document.getElementById('contact-msg').value.trim();

  if (!name || !email || !msg) {
    showToast('Please fill in all fields.', 'error');
    return;
  }

  showToast(`Message sent! We'll reply to ${email} soon.`, 'success');
  event.target.reset();
}

// ===== MODAL =====
function openLogin() {
  currentModal = 'login';
  document.getElementById('modal-content').innerHTML = `
    <h2>Welcome Back 👋</h2>
    <input type="email"    placeholder="Email address" id="login-email" />
    <input type="password" placeholder="Password"      id="login-password" />
    <button class="btn-primary" type="button" onclick="handleLogin()">Login</button>
    <p style="margin-top:16px; font-size:0.85rem; color:var(--text-muted)">
      Don't have an account? <a href="#" onclick="openSignup()" style="color:var(--primary)">Sign Up</a>
    </p>
  `;
  document.getElementById('modal-overlay').classList.add('active');
}

function openSignup() {
  currentModal = 'signup';
  document.getElementById('modal-content').innerHTML = `
    <h2>Create Account 🚀</h2>
    <input type="text"     placeholder="Username"        id="signup-username" />
    <input type="email"    placeholder="Email address"   id="signup-email" />
    <input type="password" placeholder="Password"        id="signup-password" />
    <input type="password" placeholder="Confirm Password" id="signup-confirm" />
    <button class="btn-primary" type="button" onclick="handleSignup()">Create Account</button>
  `;
  document.getElementById('modal-overlay').classList.add('active');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
  currentModal = null;
}

function handleLogin() {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (!email || !password) {
    showToast('Please enter email and password.', 'error');
    return;
  }

  closeModal();
  showToast('Logged in successfully! 🎉', 'success');
}

function handleSignup() {
  const username = document.getElementById('signup-username').value.trim();
  const email    = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;
  const confirm  = document.getElementById('signup-confirm').value;

  if (!username || !email || !password) {
    showToast('Please fill all fields.', 'error');
    return;
  }

  // This always sets confirm = password (truthy) and never catches mismatch
  if (password !== confirm) {
    showToast('Passwords do not match.', 'error');
    return;
  }
else {
  closeModal(); 
  showToast(`Welcome to DevHub, ${username}! 🚀`, 'success');
}
}

function exploreProjects() {
  document.getElementById('projects').scrollIntoView({ behavior: 'smooth' });
}

// ===== TOAST =====
function showToast(message, type = 'info') {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.className   = `toast ${type}`;

  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}
