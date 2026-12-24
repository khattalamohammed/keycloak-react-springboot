// src/SecurityGuy.jsx
import { useEffect } from "react";
import { useKeycloak } from "@react-keycloak/web";
import { setAuthClient } from "../../config/customFetch";

export default function Guard({ children }) {
    const { keycloak, initialized } = useKeycloak();
    
    if (!initialized) {
        return <div>Loading authentication status...</div>;
    }

    setAuthClient(keycloak);

    const isLoggedIn = keycloak.authenticated;

    useEffect(() => {
        if (!isLoggedIn) {
            keycloak.login();
        }
    }, [isLoggedIn])

    return isLoggedIn && children;
}