import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ReactKeycloakProvider } from '@react-keycloak/web'
import keycloakClient from "./config/keycloak";

import Guard from "./components/Guard";
import Products from "./pages/Products";



function App() {

  return (
    <ReactKeycloakProvider authClient={keycloakClient}>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <Guard>
                <Products />
              </Guard>
            }
          />
          <Route
            path="/products"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </BrowserRouter>
    </ReactKeycloakProvider>
  );
}

export default App
