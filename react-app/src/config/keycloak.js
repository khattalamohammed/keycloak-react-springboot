import Keycloak from "keycloak-js";

const keycloakClient = new Keycloak({
    url: import.meta.env.VITE_KEYCLOAK_URL,
    realm: "Learning",
    clientId: "react-app",
});


export default keycloakClient;