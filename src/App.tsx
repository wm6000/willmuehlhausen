import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import { PageShell } from "@/layout/PageShell";
import { AboutPage } from "@/pages/AboutPage";
import { HomePage } from "@/pages/HomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { ProjectPage } from "@/pages/ProjectPage";
import { ProjectsPage } from "@/pages/ProjectsPage";
import { WorkCasePage } from "@/pages/WorkCasePage";
import { WorkPage } from "@/pages/WorkPage";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* The home page is a full-screen map, outside the site's header and footer; a
            level deeper is a region, or a region's mountain. */}
        <Route index element={<HomePage />} />
        <Route path="cascades/:region" element={<HomePage />} />
        <Route path="cascades/:region/:mountain" element={<HomePage />} />
        {/* The 3D map was tried out here before it became the home page. */}
        <Route path="prototype" element={<Navigate to="/" replace />} />
        <Route element={<PageShell />}>
          <Route path="work" element={<WorkPage />} />
          <Route path="work/:slug" element={<WorkCasePage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:slug" element={<ProjectPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
