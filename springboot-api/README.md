# Spring Boot API: Keycloak tutorial

This module is a small example of protecting a Spring Boot REST API with access tokens issued by Keycloak. It is intended as a learning project: follow the request from Keycloak-issued JWT, through Spring Security, to a role-protected controller.

## What this module does

- Exposes `GET /api/products`, returning three sample products held in memory.
- Accepts bearer JWTs and validates them using the configured Keycloak issuer's OpenID Connect metadata and signing keys.
- Requires the `admin` or `view_products` role to read products.
- Allows browser requests from configured frontend origins.

This module does **not** create or configure a Keycloak server, issue access tokens, include a frontend, persist products, or use a database. You need a Keycloak realm running separately to exercise real-token authentication.

## Prerequisites

- Java 17 (the Gradle build uses a Java 17 toolchain).
- The included Gradle wrapper (`./gradlew`).
- A Keycloak server and realm reachable from this API.

The default issuer is `http://localhost:9090/realms/Learning`. Start Keycloak with a realm named `Learning` at that address, or override the issuer as described below. The issuer must be reachable by the API, and it must match the `iss` claim in access tokens.

## Configure Keycloak

The API expects Keycloak to put a permitted role into the access token. Configure a realm and client so the access token contains one of these role claims:

| Location in access token | Role accepted by this API |
| --- | --- |
| `realm_access.roles` | `admin` or `view_products` |
| `resource_access.react-app.roles` | `admin` or `view_products` |

For a hands-on setup:

1. Create (or select) the `Learning` realm. Its issuer URL should be `http://localhost:9090/realms/Learning` with the default application configuration.
2. Create a client with client ID `react-app` if you want to use client roles. Alternatively, assign realm roles.
3. Create the `admin` and/or `view_products` role in the chosen location and assign at least one of them to a test user.
4. Obtain an **access token** for that user using an OIDC client or the frontend. Confirm the token contains the matching role under one of the claim paths above.

Role names are case-sensitive. Keycloak's roles must be included in the access token. This API validates tokens; it does not handle login or token acquisition.

## Run locally

From this directory, start the API:

```bash
./gradlew bootRun
```

The server listens on port `8080`. To use another Keycloak issuer or frontend origin, set the environment variables before starting it:

```bash
KEYCLOAK_ISSUER_URI=http://localhost:9090/realms/Learning \
FRONTEND_ORIGINS=http://localhost:5173,http://localhost:3000 \
./gradlew bootRun
```

`KEYCLOAK_ISSUER_URI` defaults to `http://localhost:9090/realms/Learning`. `FRONTEND_ORIGINS` defaults to `http://localhost:5173`; provide a comma-separated list when multiple browser origins need access. The API's CORS configuration allows `GET` and the `Authorization` and `Content-Type` headers.

## Call the API

Set `TOKEN` to a Keycloak **access token** containing the `admin` or `view_products` role, then make the request:

```bash
TOKEN='<paste-access-token-here>'
curl -i http://localhost:8080/api/products \
  -H "Authorization: Bearer $TOKEN"
```

The response is JSON:

```json
[
  {
    "name": "Wireless Mouse",
    "description": "Ergonomic wireless mouse",
    "price": 29.99
  },
  {
    "name": "Mechanical Keyboard",
    "description": "Compact mechanical keyboard",
    "price": 79.99
  },
  {
    "name": "USB-C Hub",
    "description": "Multiport USB-C adapter",
    "price": 39.99
  }
]
```

Expected access behavior:

- No bearer token or an invalid/expired token: `401 Unauthorized`.
- A valid token without an accepted role: `403 Forbidden`.
- A valid token with `admin` or `view_products`: `200 OK` and the product list.

## How the security flow works

1. `application.yaml` configures Spring Security's OAuth2 Resource Server with the Keycloak issuer URL.
2. A client sends the access token in the `Authorization: Bearer ...` header.
3. Spring Security uses the issuer's discovery metadata and public signing keys to validate the JWT. This API is a resource server; it does not redirect users to log in.
4. `SecurityConfig` converts Keycloak realm roles and `react-app` client roles to Spring authorities by prefixing them with `ROLE_` (for example, `admin` becomes `ROLE_admin`). Standard scope authorities are retained too.
5. Every HTTP request must be authenticated. `ProductController` additionally uses method security to allow only `ROLE_admin` or `ROLE_view_products` on the products endpoint.

The API is stateless: it does not create an HTTP session. The controller's sample products are in-memory data and reset when the application restarts.

## Run tests

```bash
./gradlew test
```

The controller tests use Spring Security's mock JWT support. They cover missing authentication, successful access for an allowed role, and forbidden access for a different role; they do not require a live Keycloak server.

## Build and run with Docker

Build the executable JAR locally, then package it into the image from this directory. The Dockerfile does not run Gradle:

```bash
./gradlew bootJar
docker build -t springboot-api .
```

Run the API container, replacing `keycloak-host` with a hostname reachable from the container:

```bash
docker run --rm -p 8080:8080 \
  -e KEYCLOAK_ISSUER_URI='http://keycloak-host:9090/realms/Learning' \
  -e FRONTEND_ORIGINS='http://localhost:5173' \
  springboot-api
```

The container listens on port `8080`. The Keycloak issuer must be reachable **from inside the container** and match the access token's `iss` claim; `localhost` inside a container refers to that container, not your host or another service. Configure `FRONTEND_ORIGINS` if browser access is needed.

## Code map

- `src/main/java/keycloak/react/springboot/SpringbootApiApplication.java` — Spring Boot application entry point.
- `src/main/java/keycloak/react/springboot/security/SecurityConfig.java` — stateless JWT validation, Keycloak role mapping, and CORS.
- `src/main/java/keycloak/react/springboot/controller/ProductController.java` — protected products endpoint and role check.
- `src/main/java/keycloak/react/springboot/dto/Product.java` — product response record.
- `src/main/resources/application.yaml` — issuer URL and frontend-origin defaults.
- `src/test/java/keycloak/react/springboot/ProductControllerTest.java` — authorization behavior tests.

The application currently logs at `TRACE` for the root and Spring Web loggers in `application.yaml`, which can be very verbose during local use.