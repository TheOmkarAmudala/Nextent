import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { warmUp } from "./lib/api";
import { AuthProvider } from "./lib/auth";
import { MotionPrefProvider } from "./lib/motion-pref";

warmUp();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <MotionPrefProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MotionPrefProvider>
    </BrowserRouter>
  </StrictMode>,
);
