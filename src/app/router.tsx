import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "./AppLayout";
import { TimelinePage } from "@/pages/TimelinePage";
import { TitleDetailsPage } from "@/pages/TitleDetailsPage";
import { XmasListPage } from "@/pages/XmasListPage";
import { AfterDoomsdayPage } from "@/pages/AfterDoomsdayPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <TimelinePage /> },
      { path: "/title/:titleId", element: <TitleDetailsPage /> },
      { path: "/xmas-list", element: <XmasListPage /> },
      { path: "/after-doomsday", element: <AfterDoomsdayPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
