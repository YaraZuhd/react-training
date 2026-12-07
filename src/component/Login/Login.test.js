import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import store from "../../store/store";
import Login from "./Login";

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

const renderLogin = () =>
  render(
    <Provider store={store}>
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    </Provider>
  );

const fillAndSubmit = (email, password) => {
  fireEvent.change(screen.getByPlaceholderText("Email"), { target: { value: email } });
  fireEvent.change(screen.getByPlaceholderText("Password"), { target: { value: password } });
  fireEvent.click(screen.getByRole("button", { name: /login/i }));
};

beforeEach(() => {
  localStorage.clear();
  mockNavigate.mockClear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("Login", () => {
  it("shows required-field errors when submitted empty", () => {
    renderLogin();
    fireEvent.click(screen.getByRole("button", { name: /login/i }));
    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
    expect(screen.getByText("Email And Password Are Required")).toBeInTheDocument();
  });

  it("stores the token and navigates home on a successful login", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      status: 200,
      ok: true,
      json: async () => ({ token: "abc123", user: { email: "a@test.com" }, items: [] }),
    });
    renderLogin();
    fillAndSubmit("a@test.com", "secret123");
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith("/"));
    expect(localStorage.getItem("token")).toBe("abc123");
    expect(global.fetch.mock.calls[0][0]).toMatch(/\/login$/);
  });

  it("shows invalid-credential errors on a 404 response", async () => {
    global.fetch = jest.fn().mockResolvedValue({ status: 404, ok: false, json: async () => ({}) });
    renderLogin();
    fillAndSubmit("a@test.com", "wrong");
    expect(await screen.findByText("Email is Invalid")).toBeInTheDocument();
    expect(screen.getByText("Password is Invalid")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("shows a generic error when the network call fails", async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error("network down"));
    renderLogin();
    fillAndSubmit("a@test.com", "secret123");
    expect(await screen.findByText("Invalid Information")).toBeInTheDocument();
  });
});
