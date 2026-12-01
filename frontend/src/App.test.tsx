import { render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { App } from "./App";

afterEach(() => vi.unstubAllGlobals());

test("shows the backend status", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ json: () => Promise.resolve({ status: "ok" }) }),
  );
  render(<App />);
  expect(await screen.findByText("Backend status: ok")).toBeTruthy();
});
