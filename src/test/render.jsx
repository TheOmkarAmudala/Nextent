import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import { AuthProvider } from "../lib/auth";
import { MotionPrefProvider } from "../lib/motion-pref";

/* Renders the whole site at a path, the way a visitor would land on it. */
export function renderAt(path = "/") {
  const user = userEvent.setup();
  const utils = render(
    <MemoryRouter initialEntries={[path]}>
      <MotionPrefProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MotionPrefProvider>
    </MemoryRouter>,
  );
  return { user, ...utils };
}

/* Same as renderAt, then waits for the lazily loaded page to show its main heading. */
export async function openAt(path) {
  const utils = renderAt(path);
  await screen.findByRole("heading", { level: 1 }, { timeout: 4000 });
  return utils;
}
