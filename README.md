# Backdoor v2
This is the frontend for beast.

## Setup Locally
```bash
# Update the .env
mv sample.env .env
pnpm i
pnpm dev
```
## How to Contribute?
Checkout [CONTRIBUTING.md](./CONTRIBUTING.md) for details.
## Run the Beast frontend in Docker

Set the public Beast origin at build time. Both browsers and the Next.js server
must be able to reach this address and trust its TLS certificate. Omit the
`/api` suffix. Rebuild the image when the origin changes.

```sh
docker build --build-arg NEXT_PUBLIC_BACKEND_URI_PROD=https://beast.example.org -t backdoor-v2 .
docker run --rm -p 127.0.0.1:3000:3000 backdoor-v2
```

Open http://127.0.0.1:3000 locally. For deployment, point your HTTPS reverse
proxy at that port and allow the frontend origin in Beast's CORS settings.
