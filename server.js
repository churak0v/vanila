const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const DATA_FILE = path.join(__dirname, 'data', 'projects.json');
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || (IS_PRODUCTION ? null : 'vanila2026');

app.use(express.json());
app.use(express.static(__dirname));

// Simple token auth
const tokens = new Set();

function readProjects() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeProjects(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// Auth middleware for protected routes
function auth(req, res, next) {
  const token = req.headers['x-admin-token'];
  if (!token || !tokens.has(token)) return res.status(401).json({ error: 'Unauthorized' });
  next();
}

// POST /api/login
app.post('/api/login', (req, res) => {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'ADMIN_PASSWORD is not configured' });
  }
  const { password } = req.body;
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ error: 'Wrong password' });
  const token = crypto.randomBytes(32).toString('hex');
  tokens.add(token);
  res.json({ token });
});

// GET /api/projects — public
app.get('/api/projects', (req, res) => {
  res.json(readProjects());
});

// POST /api/projects — add project
app.post('/api/projects', auth, (req, res) => {
  const projects = readProjects();
  const project = req.body;
  if (!project.id) return res.status(400).json({ error: 'id required' });
  if (projects.find(p => p.id === project.id)) return res.status(409).json({ error: 'id already exists' });
  projects.push(project);
  writeProjects(projects);
  res.json({ ok: true });
});

// PUT /api/projects/:id — update project
app.put('/api/projects/:id', auth, (req, res) => {
  const projects = readProjects();
  const idx = projects.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  projects[idx] = { ...projects[idx], ...req.body };
  writeProjects(projects);
  res.json({ ok: true });
});

// DELETE /api/projects/:id — delete project
app.delete('/api/projects/:id', auth, (req, res) => {
  const projects = readProjects();
  const filtered = projects.filter(p => p.id !== req.params.id);
  if (filtered.length === projects.length) return res.status(404).json({ error: 'Not found' });
  writeProjects(filtered);
  res.json({ ok: true });
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`Vanila API running on :${PORT}`));
