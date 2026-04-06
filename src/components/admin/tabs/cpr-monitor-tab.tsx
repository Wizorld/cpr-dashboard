"use client";

export function CprMonitorTab() {
  return (
    <div style={{ width: "100%", height: "calc(100vh - 250px)", minHeight: "600px" }}>
      <iframe
        src="/cpr-admin.html"
        style={{
          width: "100%",
          height: "100%",
          border: "none",
          borderRadius: "12px",
          background: "#0d0f14",
        }}
        title="CPR Training Monitor"
      />
    </div>
  );
}
