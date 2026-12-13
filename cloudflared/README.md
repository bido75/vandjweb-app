# V and J Cloudflare Tunnel

This package runs the remotely managed V and J Cloudflare Tunnel as a small Docker service. The tunnel token is mounted as a Docker Compose secret and is never stored in Git, an image, or the Compose environment.

## One-time setup

1. Rotate the token that was shared in chat in **Cloudflare → Networking → Tunnels → your tunnel → Rotate token**.
2. Run `set-token.bat` and paste the new token into the hidden prompt.
3. In the tunnel's **Published application routes**, configure the development hostnames:

   | Public hostname | Development service URL |
   | --- | --- |
   | `preview.vandjwebdesign.tech` | `http://host.docker.internal:3010` |
   | `panel.vandjwebdesign.tech` | `http://host.docker.internal:5180` |
   | `api.vandjwebdesign.tech` | `http://host.docker.internal:5010` |

4. Run `start-tunnel.bat`.
5. Run `status-tunnel.bat` and confirm `Tunnel readiness: READY`.

The connector binds its metrics and readiness endpoint only to `127.0.0.1:20241`. If that port is occupied, copy `.env.example` to `.env`, choose a free port, and restart the connector.

## Daily operations

- Start/update: `start-tunnel.bat`
- Stop: `stop-tunnel.bat`
- Restart: `restart-tunnel.bat`
- Status: `status-tunnel.bat`
- Logs: `docker compose --project-directory cloudflared logs -f cloudflared`

Docker's `restart: unless-stopped` policy starts the connector again after Docker Desktop or the production Docker daemon restarts. Configure Docker Desktop to start when the Windows user signs in. On a production Linux server, enable the Docker service at boot.

## Production migration

Copy the `cloudflared` folder without `secrets/`, then run `set-token` on the destination host using a newly rotated token. If the applications run in Docker on the same shared network, change the remote Cloudflare service URLs to stable container DNS names such as `http://website:3000`, `http://quote-portal:80`, and `http://quote-api:5000`. If they run on the host, retain `host.docker.internal` and the production host ports.

Do not route the apex `vandjwebdesign.tech` to a development server. Keep it as a redirect to the primary public website, or attach it only after the production origin is ready.
