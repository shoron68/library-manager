import React from "react";

export default function Header() {
  return (
    <div style={{
      background: "#2271b1",
      color: "white",
      padding: "15px 20px",
      borderRadius: "5px",
      marginBottom: "20px"
    }}>
      <h1 style={{ margin: 0 }}>Library Manager</h1>
      <p style={{ margin: "5px 0 0" }}>Manage all books from one place</p>
    </div>
  );
}
