// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, within, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App.jsx";

beforeEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear(); vi.spyOn(window, "confirm").mockReturnValue(true); });

async function signIn(u) {
  await u.click(screen.getByText("Create one"));
  await u.type(screen.getByLabelText("Username"), "admin01");
  await u.type(screen.getByLabelText("Password"), "Passw0rd123");
  await u.type(screen.getByLabelText("Confirm password"), "Passw0rd123");
  await u.click(screen.getByRole("button", { name: "Create account" }));
  await screen.findByText(/Account created/);
  await u.type(screen.getByLabelText("Password"), "Passw0rd123");
  await u.click(screen.getByRole("button", { name: "Sign in" }));
  await screen.findByText(/Registered students/i, { selector: "h2" });
}
async function add(u, name, roll) {
  await u.clear(screen.getByLabelText("Student name")); await u.clear(screen.getByLabelText("Roll number"));
  if (name) await u.type(screen.getByLabelText("Student name"), name);
  if (roll) await u.type(screen.getByLabelText("Roll number"), roll);
  await u.click(screen.getByRole("button", { name: "Add" }));
}

describe("auth", () => {
  it("stores a bcrypt hash and rejects a wrong password", async () => {
    const u = userEvent.setup();
    render(<App />);
    await u.click(screen.getByText("Create one"));
    await u.type(screen.getByLabelText("Username"), "admin01");
    await u.type(screen.getByLabelText("Password"), "Passw0rd123");
    await u.type(screen.getByLabelText("Confirm password"), "Passw0rd123");
    await u.click(screen.getByRole("button", { name: "Create account" }));
    await screen.findByText(/Account created/);
    const stored = JSON.parse(localStorage.getItem("placement_users")).admin01.hash;
    expect(stored.startsWith("$2")).toBe(true);
    expect(stored).not.toContain("Passw0rd123");
    await u.type(screen.getByLabelText("Password"), "wrongpass1");
    await u.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("Invalid username or password.")).toBeTruthy();
  });
});

describe("dashboard", () => {
  it("add / validate / duplicate / search / waiting list / promote / delete / count", async () => {
    const u = userEvent.setup();
    render(<App />);
    await signIn(u);

    await add(u, "", "");
    expect(screen.getByText("Student name is required.")).toBeTruthy();
    await add(u, "Aarav 123", "23CS1");
    expect(screen.getByText(/letters only/)).toBeTruthy();

    for (let i = 1; i <= 5; i++) await add(u, `Student ${String.fromCharCode(64 + i)}x`, `23CS10${i}`);
    expect(screen.getByText("Registered students", { selector: ".stat span:last-child" }).previousSibling.textContent).toBe("5");

    await add(u, "Dup Person", "23cs101");
    expect(screen.getByText(/already registered/)).toBeTruthy();

    await add(u, "Waiting One", "23CS106");
    expect(screen.getByText(/added to waiting list at position 1/)).toBeTruthy();

    await u.type(screen.getByLabelText("Roll number to search"), "23cs103");
    await u.click(screen.getByRole("button", { name: "Search" }));
    expect(screen.getByText(/node position 3/)).toBeTruthy();
    await u.clear(screen.getByLabelText("Roll number to search"));
    await u.type(screen.getByLabelText("Roll number to search"), "NOPE99");
    await u.click(screen.getByRole("button", { name: "Search" }));
    expect(screen.getByText(/No student found/)).toBeTruthy();

    const row = screen.getAllByText("23CS102")[0].closest("tr");
    await u.click(within(row).getByRole("button", { name: "Delete" }));
    expect(screen.getByText(/Waiting One \(23CS106\) moved from waiting list/)).toBeTruthy();
    expect(screen.queryByText("23CS102", { selector: "td" })).toBeNull();
    expect(screen.getAllByText("23CS106", { selector: "td" }).length).toBe(1);
  });
});
