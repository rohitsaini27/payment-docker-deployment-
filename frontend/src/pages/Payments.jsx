import { useEffect, useState } from "react";
import { api } from "../api";
import CreatePayment from "./CreatePayment";

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPayments = async () => {
    try {
      const res = await api.get("/payments");

      setPayments(res.data.payments);
    } catch (err) {
      console.log("Failed to fetch payments");
    } finally {
      setLoading(false);
    }
  };

  // ✅ ONLY RUN ON PAGE LOAD
  useEffect(() => {
    fetchPayments();
  }, []);

  const getBadgeStyle = (status) => {
    switch (status) {
      case "SUCCESS":
        return {
          background: "#dcfce7",
          color: "#166534",
        };

      case "PENDING":
        return {
          background: "#fef9c3",
          color: "#854d0e",
        };

      default:
        return {
          background: "#fee2e2",
          color: "#991b1b",
        };
    }
  };

  return (
    <div style={styles.page}>
      
      {/* HEADER */}
      <div style={styles.header}>
        <h1 style={{ margin: 0 }}>💳 Payments Dashboard</h1>

        <p style={{ margin: 0, color: "#666" }}>
          Real-time transaction monitoring system
        </p>
      </div>

      {/* LAYOUT */}
      <div style={styles.grid}>

        {/* LEFT PANEL */}
        <div style={styles.leftPanel}>

          {loading ? (
            <div style={{ color: "#888" }}>
              Loading payments...
            </div>
          ) : (
            <div style={styles.table}>

              {/* HEADER */}
              <div style={styles.tableHeader}>
                <span>Amount</span>
                <span>ID</span>
                <span>Status</span>
              </div>

              {/* ROWS */}
              {payments.map((p) => (
                <div key={p.id} style={styles.row}>

                  <div style={{ fontWeight: 600 }}>
                    ₹{p.amount}
                  </div>

                  <div style={styles.idText}>
                    {p.id.slice(0, 8)}...
                  </div>

                  <span
                    style={{
                      ...styles.badge,
                      ...getBadgeStyle(p.status),
                    }}
                  >
                    {p.status}
                  </span>

                </div>
              ))}

            </div>
          )}

        </div>

        {/* RIGHT PANEL */}
        <div style={styles.rightPanel}>
          
          {/* 
             ✅ AFTER PAYMENT CREATED
             fetchPayments() WILL RUN AGAIN
          */}
          <CreatePayment onSuccess={fetchPayments} />

        </div>

      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f6f7fb",
    padding: 30,
    fontFamily: "Arial",
  },

  header: {
    marginBottom: 25,
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr",
    gap: 20,
    alignItems: "start",
  },

  leftPanel: {
    background: "white",
    borderRadius: 12,
    padding: 20,
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },

  rightPanel: {
    position: "sticky",
    top: 20,
  },

  table: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },

  tableHeader: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    fontSize: 12,
    color: "#888",
    paddingBottom: 10,
    borderBottom: "1px solid #eee",
  },

  row: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    padding: "12px 0",
    borderBottom: "1px solid #f1f1f1",
    alignItems: "center",
  },

  idText: {
    fontSize: 12,
    color: "#777",
  },

  badge: {
    padding: "4px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 500,
    width: "fit-content",
  },
};