import { useState } from "react";
import { api } from "../api";

export default function CreatePayment({ onSuccess }) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const createPayment = async () => {
    if (!amount) return;

    try {
      setLoading(true);

      await api.post("/payments", {
        amount: Number(amount),
        idempotencyKey: Date.now().toString(),
      });

      setAmount("");
      onSuccess?.();

    } catch (err) {
      console.log("Payment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.card}>
      
      <h3 style={{ marginTop: 0 }}>Create Payment</h3>

      <input
        placeholder="Enter amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        style={styles.input}
      />

      <button
        onClick={createPayment}
        disabled={loading}
        style={styles.button}
      >
        {loading ? "Processing..." : "Pay Now"}
      </button>

    </div>
  );
}

const styles = {
  card: {
    background: "white",
    padding: 20,
    borderRadius: 12,
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },

  input: {
    width: "100%",
    padding: 12,
    borderRadius: 8,
    border: "1px solid #ddd",
    marginBottom: 10,
    outline: "none",
  },

  button: {
    width: "100%",
    padding: 12,
    border: "none",
    borderRadius: 8,
    background: "#111",
    color: "white",
    cursor: "pointer",
    fontWeight: 500,
  },
};