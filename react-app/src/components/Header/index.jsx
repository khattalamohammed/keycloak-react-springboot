import { useKeycloak } from "@react-keycloak/web";

export default function Header() {
  const { keycloak } = useKeycloak();
  const user = keycloak.tokenParsed ?? {};
  const name = user.name || user.preferred_username || "User";
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <header style={styles.header}>
      <span style={styles.brand}>Product Catalog</span>
      <div style={styles.account}>
        {user.picture ? (
          <img src={user.picture} alt="" style={styles.avatar} />
        ) : (
          <span aria-hidden="true" style={styles.avatar}>
            {initials || "U"}
          </span>
        )}
        <span style={styles.name}>{name}</span>
        <button
          type="button"
          style={styles.logoutButton}
          onClick={() => keycloak.logout({ redirectUri: window.location.origin })}
        >
          Log out
        </button>
      </div>
    </header>
  );
}

const styles = {
  header: {
    maxWidth: "900px",
    margin: "0 auto 24px",
    padding: "20px 0",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    fontFamily: "system-ui, -apple-system, sans-serif",
  },
  brand: { fontWeight: 700, color: "#111827" },
  account: { display: "flex", alignItems: "center", gap: "12px" },
  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    display: "grid",
    placeItems: "center",
    objectFit: "cover",
    fontWeight: 700,
  },
  name: { color: "#374151", fontSize: "14px" },
  logoutButton: {
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    backgroundColor: "#ffffff",
    color: "#374151",
    padding: "8px 12px",
    cursor: "pointer",
    font: "inherit",
  },
};