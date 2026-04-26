# Codex Deploy Instructions

Use this prompt in Codex when you want the project deployed to a Linux server.

```text
Deploy the project from this repository to my server.

Requirements:
- Run from the repo root.
- Install dependencies with npm.
- Configure environment variables:
  - NODE_ENV=production
  - PORT=3001
  - ADMIN_PASSWORD=<set a strong password>
- Start the app with a persistent process manager such as pm2.
- Configure the project for the domain vanila.pro.
- Use Caddy instead of Nginx.
- Before changing config, verify the actual Caddy config path under /etc.
- First check /etc/caddy/Caddyfile.
- If that file does not exist, find the active Caddy config file in /etc and use it.
- Configure Caddy to serve vanila.pro and proxy traffic to http://127.0.0.1:3001.
- Verify that /api/health returns 200 OK.
- Verify that the homepage and /admin.html open successfully.
- If pm2 or caddy is missing, install and configure them.
- At the end, print:
  - which files were changed
  - which commands were run
  - where the app is reachable
  - any manual steps still required
```

Minimal server commands Codex can use as a baseline:

```bash
npm install
NODE_ENV=production PORT=3001 ADMIN_PASSWORD='change-me' pm2 start server.js --name vanila
pm2 save
```

Example Caddy block:

```caddy
vanila.pro {
  reverse_proxy 127.0.0.1:3001
}
```
