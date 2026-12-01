import { useEffect, useState } from "react";

export function App() {
  const [status, setStatus] = useState("Checking the backend");

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d: { status: string }) => setStatus(`Backend status: ${d.status}`))
      .catch(() => setStatus("Backend not reachable"));
  }, []);

  return (
    <main>
      <h1>Accountable</h1>
      <p>{status}</p>
    </main>
  );
}
