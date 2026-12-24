# Keycloak, React, and Spring Boot

This repository is a small end-to-end example of a React application signing in with Keycloak and calling a role-protected Spring Boot API. This root guide explains how the modules fit together and how to run them as one Compose deployment; the component READMEs provide the detailed tutorials:

- [React frontend](react-app/README.md) — browser authentication, UI, and frontend development.
- [Spring Boot API](springboot-api/README.md) — JWT validation, role checks, API development, and tests.

## Project layout

```text
.
├── docker-compose.yml   # Local multi-service deployment
├── react-app/           # Vite/React frontend served by Nginx
└── springboot-api/      # Spring Boot resource server
```

## How the services communicate

Compose runs all three services on the `app-network` bridge network:

| Service | Host address | Purpose |
| --- | --- | --- |
| `react-app` | `http://localhost` | Serves the browser application on port 80. |
| `api` | `http://localhost:8080` | Serves the products endpoint on port 8080. |
| `keycloak` | `http://localhost:9090` | Issues tokens and serves the `Learning` realm on port 9090. |

The browser uses the host addresses: it signs in with Keycloak and sends the access token to the API. Within the Compose network, the API retrieves Keycloak's signing keys from `http://keycloak:8080`; the token issuer remains the public URL `http://localhost:9090/realms/Learning` by default. Keep the public Keycloak URL consistent with the issuer in tokens and the URL used by the browser.

The API currently stores its sample products in memory and does not use PostgreSQL or another database. Keycloak data is persisted in the `keycloak_data` Docker volume.

## Prerequisites

- Docker Engine with the Docker Compose plugin.
- Java 17 and the included Gradle wrapper, to build the API JAR.
- Node.js and npm, to build the frontend assets.

The Dockerfiles only package existing build outputs; they do not compile the applications. Build both artifacts locally before building the Compose images.

## Configure Keycloak

On the first start, create a realm named `Learning` in the Keycloak administration console at `http://localhost:9090`. Configure the `react-app` client and its browser redirect URI/web origin for `http://localhost`, and create or assign the `admin` or `view_products` role expected by the API. See [the API Keycloak setup guide](springboot-api/README.md#configure-keycloak) for the accepted role claims and detailed steps.

The Compose file currently uses the development-only Keycloak administrator credentials `admin` / `admin` and Keycloak's development start mode. Do not use these defaults for a production deployment.

## Build and start the full stack

Run these commands from the repository root. The explicit `VITE_*` values are browser-facing URLs baked into the production frontend bundle; they override any local `.env` values during this build.

```bash
(cd springboot-api && ./gradlew bootJar)
(cd react-app && npm ci && VITE_KEYCLOAK_URL=http://localhost:9090 VITE_API_URL=http://localhost:8080 npm run build)
docker compose up --build
```

Open `http://localhost` and sign in. The Keycloak administration console is available at `http://localhost:9090`; the API is available at `http://localhost:8080`.

`depends_on` sets container startup order but does not wait for Keycloak or the API to become ready. On a fresh deployment, give Keycloak time to start and configure the realm before testing sign-in or authenticated API requests.

## Verify and manage the stack

Check the resolved Compose configuration before starting services:

```bash
docker compose config
```

Useful lifecycle commands from the repository root:

```bash
docker compose ps
docker compose logs -f
docker compose down
```

`docker compose down` stops and removes the containers and network while preserving the named Keycloak data volume. For API behavior and authenticated request examples, see [the API guide](springboot-api/README.md#call-the-api).

## Configuration for another host

`docker-compose.yml` supports these optional environment variables:

| Variable | Default | Used for |
| --- | --- | --- |
| `KEYCLOAK_PUBLIC_URL` | `http://localhost:9090` | Keycloak's public hostname and the API's token issuer URL. |
| `FRONTEND_ORIGIN` | `http://localhost` | The browser origin allowed by the API's CORS configuration. |

For a non-local deployment, set `KEYCLOAK_PUBLIC_URL` and `FRONTEND_ORIGIN` to the browser-accessible addresses, and rebuild the React bundle with matching `VITE_KEYCLOAK_URL` and `VITE_API_URL` values before building the images. The API also needs its internal signing-key URL to resolve to the Keycloak service on the Compose network. Use HTTPS and replace development credentials before exposing services beyond a trusted local environment.