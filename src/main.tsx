import React from "react";
import ReactDOM from "react-dom/client";
import { ThemeProvider } from "./providers/theme-provider";
import { RouterProvider } from "react-router";
import { router } from "./router/router";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider defaultTheme="dark" storageKey="microai-theme ">
      <RouterProvider router={router} />
    </ThemeProvider>
  </React.StrictMode>,
);
