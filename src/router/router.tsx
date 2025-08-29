import App from "@/App";
import { Home, Settings, Notes, Chat } from "@/pages";
import { Tasks } from "@/pages/Tasks";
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
      },
      {
        path: "chat",
        element: <Chat />
      },
      {
        path: "tasks",
        element: <Tasks />
      }
    ]

  }
]);