# Keycloak React Tutorial

A React single-page app built with Vite that demonstrates Keycloak sign-in and an authenticated product list. This tutorial focuses on the React frontend: its components, state, and browser-side authentication flow.

## What?

The app guides a signed-in user to a products page. It initializes the Keycloak client, protects the page until authentication is ready, shows the user's avatar and a logout action, and requests products with the user's access token. The page handles loading, error, empty, and populated results.

The frontend depends on a reachable Keycloak realm and a products API, but their server-side implementation and setup are outside this React tutorial. The app expects the API to return a JSON array; each item can include `id` or `productId`, `name` or `productName`, and optionally `description` and `price`.

## Why?

- **Authentication belongs in the app lifecycle:** the Keycloak provider initializes once and makes authentication state available to React components.
- **Keep responsibilities easy to follow:** the guard handles access to the page, the header handles user information and logout, and the products API module handles the request.
- **Make asynchronous UI states visible:** loading, error, empty, and success states show how a React page responds as data arrives.
- **Treat browser code as public:** a route guard improves navigation and user experience, but it cannot secure data by itself. The API must enforce its own access rules.

## How?

### Configure the React app

The Keycloak realm (`Learning`) and client ID (`react-app`) are set in `src/config/keycloak.js`. The Keycloak client should be a browser-facing public client; do not add a client secret to the React app. Register the app's URL as a valid redirect URI and web origin in Keycloak. For local development, the default app URL is `http://localhost:5173`.

Create `.env.local` in the project root with URLs reachable from the browser:

```dotenv
VITE_KEYCLOAK_URL=http://localhost:8081
VITE_API_URL=http://localhost:8082
```

`VITE_KEYCLOAK_URL` is the Keycloak server base URL, without the realm path. `VITE_API_URL` is the base URL used by the React app to request `${VITE_API_URL}/api/products`.

### Run the app

```sh
npm ci
npm run dev
```

Open the address printed by Vite and sign in. Build the production assets with `npm run build`.

### Follow the React flow

1. `src/main.jsx` mounts the app, and `src/App.jsx` sets up the router and `ReactKeycloakProvider`.
2. `src/config/keycloak.js` creates the Keycloak client. `src/components/Guard/index.jsx` waits for authentication and protects the products route.
3. `src/pages/Products/index.jsx` loads the product data and renders the page's loading, error, empty, or product-list state.
4. `src/api/products.js` requests the product list. `src/config/customFetch.js` refreshes the token when needed and attaches it to the request as a bearer token.
5. `src/components/Header/index.jsx` reads the signed-in user's display information and calls Keycloak logout.

### Run the production container

Build the React app before building the Docker image. The Dockerfile only packages the generated static files and serves them with Nginx. Vite embeds both `VITE_*` values during `npm run build`, so provide them at that step:

```sh
npm ci
VITE_KEYCLOAK_URL=http://localhost:8081 \
VITE_API_URL=http://localhost:8082 \
npm run build
docker build -t keycloak-react-client .
docker run --rm -p 8080:80 keycloak-react-client
```

Open `http://localhost:8080` and register that app URL with Keycloak. Nginx serves the React entry point for client-side routes. If either URL changes, rebuild the app with the new values and then rebuild the image.

### Keep frontend configuration safe

Vite's `VITE_*` values are included in browser JavaScript, so they are public configuration—not secrets. Never put credentials or a Keycloak client secret in them. The React guard is not an authorization boundary; the service providing products must validate requests and enforce access controls. Use HTTPS for deployed app and service URLs.

Useful commands: `npm run dev`, `npm run build`, and `npm run lint`.
