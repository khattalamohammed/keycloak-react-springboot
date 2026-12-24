import { authFetch } from "../config/customFetch";

async function getProducts() {
  const url = import.meta.env.VITE_API_URL;
  if (!url) {
    throw new Error("VITE_API_URL is not configured.");
  }

  const response = await authFetch(`${url}/api/products`);
  if (!response.ok) {
    throw new Error(`Unable to load products: response status ${response.status}.`);
  }

  return response.json();
}

export default getProducts;