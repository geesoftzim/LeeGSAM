"use client";
import React from "react";

const styles = {
  wrap: { padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 },
  header: {
    display: "flex", alignItems: "center", gap: 10,
    padding: "10px 16px", background: "#f1f5f9",
    border: "1px solid #e2e8f0", borderRadius: 6,
    fontSize: 14, fontWeight: 700, color: "#1e293b",
  },
  badge: {
    display: "inline-block", padding: "2px 10px", borderRadius: 12,
    background: "#dbeafe", color: "#1d4ed8", fontSize: 11, fontWeight: 600,
  },
  body: {
    padding: "60px 24px", background: "#fff",
    border: "1px dashed #cbd5e1", borderRadius: 6,
    textAlign: "center", color: "#64748b", fontSize: 13,
  },
};

export default function PRClients() {
  return (
    <div style={styles.wrap}>
      <div style={styles.header}>
        Property — Client Details <span style={styles.badge}>PR</span>
      </div>
      <div style={styles.body}>
        Client portfolio details and property holdings will display here.
        <br /><br />
        <span style={{ color: "#94a3b8" }}>Mapped from Delphi: UfrmPRClientDetails</span>
      </div>
    </div>
  );
}
