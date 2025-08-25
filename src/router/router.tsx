import App from "@/App";
import { Home, Settings, Notes } from "@/pages";
import { createBrowserRouter } from "react-router";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <Home />
      },
      {
        path: "settings",
        element: <Settings />
      },
      {
        path: "notes",
        element: <Notes />
      }
    ]

  }
]);