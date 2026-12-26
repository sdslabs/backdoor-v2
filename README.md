# Backdoor v2

## Run the SadServer frontend with Docker

Install Docker with Compose. Node and pnpm are used inside the build stage.
The production container runs the standalone Next.js server as the node user.
It does not need the Docker socket.

In this directory, create a private `.env` file with deployment settings.
Replace the sample hostnames and path before building.

```dotenv
HYDRA_ORIGIN=https://hydra:5005
HYDRA_CA_FILE=/etc/hydra/tls-ca.crt
NEXT_PUBLIC_SSH_HOST=ssh.example.org
WEB_PORT=3000
```

- The API origin must be reachable from the frontend container. Omit the
  trailing slash and /api. Compose maps hydra to the Docker host gateway.
  The TLS certificate must cover that hostname. Hydra's default localhost
  certificate requires a replacement for this setup. Mount the public CA
  certificate or self-signed public certificate only. Keep private keys outside
  the frontend. The node user must be able to read the mounted certificate.
- Set the SSH host to the address participants use for the worker. This may
  differ from the HTTPS hostname. Rebuild after changing either hostname.
- The web port binds to loopback. Point your HTTPS reverse proxy at that
  loopback port. Preserve Host and forwarded protocol headers and allow
  streaming for notifications. The browser uses same-origin /auth and /api
  routes. The Next.js server also contacts Hydra directly over verified TLS.
- The build needs access to the npm registry and Google Fonts. No host-side
  package manager or development server is needed.

```bash
docker compose config -q
docker compose up -d --build
docker compose ps
curl -fsS http://127.0.0.1:3000/api/info/competition-info
```

Adjust the curl port if WEB_PORT differs. Check the proxy response as well as
the frontend health check, which only checks the login page. To stop the web
service, run `docker compose down` from this directory.

## How to contribute

See [CONTRIBUTING.md](./CONTRIBUTING.md).
