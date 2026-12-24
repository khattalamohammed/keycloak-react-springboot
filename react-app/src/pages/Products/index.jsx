import { useEffect, useState } from "react";
import getProducts from "../../api/products";
import Header from "../../components/Header";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        const result = await getProducts();
        if (!Array.isArray(result)) {
          throw new Error("The products response is not a list.");
        }
        if (isMounted) {
          setProducts(result);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.message || "Unable to load products.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main style={styles.page}>
      <Header />
      <div style={styles.pageHeading}>
        <div>
          <h1 style={styles.title}>Products</h1>
          <p style={styles.subtitle}>Browse the available products.</p>
        </div>
      </div>

      {loading && <p role="status">Loading products...</p>}
      {!loading && error && <p role="alert" style={styles.error}>{error}</p>}
      {!loading && !error && products.length === 0 && (
        <p style={styles.message}>No products available.</p>
      )}
      {!loading && !error && products.length > 0 && (
        <ul style={styles.list}>
          {products.map((product, index) => (
            <li key={product.id ?? product.productId ?? index} style={styles.card}>
              <div>
                <h2 style={styles.productName}>
                  {product.name ?? product.productName ?? "Unnamed product"}
                </h2>
                <p style={styles.description}>
                  {product.description || "No description available."}
                </p>
              </div>
              {product.price != null && (
                <p style={styles.price}>Price: {product.price}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: "0 24px 32px",
    backgroundColor: "#f4f6f8",
    fontFamily: "system-ui, -apple-system, sans-serif",
    color: "#111827",
  },
  pageHeading: {
    maxWidth: "900px",
    margin: "0 auto 24px",
  },
  title: { margin: 0, fontSize: "28px" },
  subtitle: { margin: "6px 0 0", color: "#6b7280" },
  list: {
    maxWidth: "900px",
    margin: "0 auto",
    padding: 0,
    listStyle: "none",
    display: "grid",
    gap: "16px",
  },
  card: {
    padding: "20px",
    backgroundColor: "#ffffff",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0, 0, 0, 0.06)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
  },
  productName: { margin: 0, fontSize: "18px" },
  description: { margin: "8px 0 0", color: "#6b7280" },
  price: { margin: 0, fontWeight: 600, whiteSpace: "nowrap" },
  message: { maxWidth: "900px", margin: "0 auto", color: "#6b7280" },
  error: { maxWidth: "900px", margin: "0 auto", color: "#b91c1c" },
};