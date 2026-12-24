let keycloakInstance = null;

export function setAuthClient(keycloak) {
  keycloakInstance = keycloak;
}

export async function authFetch(input, init = {}) {
  const headers = new Headers(init.headers || {});

  if (keycloakInstance?.authenticated) {
    try {
      await keycloakInstance.updateToken(30);
    } catch (err) {
      keycloakInstance.login();
      throw err;
    }

    if (keycloakInstance.token) {
      headers.set("Authorization", `Bearer ${keycloakInstance.token}`);
    }
  }

  return fetch(input, {
    ...init,
    headers,
  });
}