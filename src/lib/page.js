import { useEffect } from "react";
import { applyTheme } from "./theme";

/* Sets the tab title and the page color behind the sections for one page. */
export function usePage(title, theme) {
  useEffect(() => {
    document.title = title ? `${title} · NextENT` : "NextENT · The Next Entrepreneur";
  }, [title]);
  useEffect(() => {
    if (theme) applyTheme(document.documentElement, theme);
  }, [theme]);
}
