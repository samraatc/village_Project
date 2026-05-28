import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { RequireRole } from "./guards";
import { Skeleton } from "@/components/ui/Skeleton";

// Public pages — lazy loaded for code splitting
const Home = lazy(() => import("@/pages/public/Home"));
const Projects = lazy(() => import("@/pages/public/Projects"));
const ProjectDetails = lazy(() => import("@/pages/public/ProjectDetails"));
const Contributions = lazy(() => import("@/pages/public/Contributions"));
const Announcements = lazy(() => import("@/pages/public/Announcements"));
const AnnouncementDetails = lazy(() => import("@/pages/public/AnnouncementDetails"));
const Blog = lazy(() => import("@/pages/public/Blog"));
const BlogDetails = lazy(() => import("@/pages/public/BlogDetails"));
const Gallery = lazy(() => import("@/pages/public/Gallery"));
const Contact = lazy(() => import("@/pages/public/Contact"));
const Transparency = lazy(() => import("@/pages/public/Transparency"));
const About = lazy(() => import("@/pages/public/About"));
const NotFound = lazy(() => import("@/pages/public/NotFound"));

// Auth
const Login = lazy(() => import("@/pages/auth/Login"));
const Account = lazy(() => import("@/pages/auth/Account"));

// Admin
const AdminDashboard = lazy(() => import("@/pages/admin/Dashboard"));
const AdminProjects = lazy(() => import("@/pages/admin/ProjectsManagement"));
const AdminContributions = lazy(() => import("@/pages/admin/ContributionsManagement"));
const AdminComments = lazy(() => import("@/pages/admin/CommentsManagement"));
const AdminAnnouncements = lazy(() => import("@/pages/admin/AnnouncementsManagement"));
const AdminBlog = lazy(() => import("@/pages/admin/BlogManagement"));
const AdminGallery = lazy(() => import("@/pages/admin/GalleryManagement"));
const AdminUsers = lazy(() => import("@/pages/admin/UsersManagement"));
const AdminUpdateRequests = lazy(() => import("@/pages/admin/UpdateRequestsManagement"));
const AdminTransparency = lazy(() => import("@/pages/admin/TransparencyManagement"));
const AdminAnalytics = lazy(() => import("@/pages/admin/AnalyticsPage"));
const AdminRoles = lazy(() => import("@/pages/admin/RolesPage"));
const AdminSettings = lazy(() => import("@/pages/admin/SettingsPage"));

function PageFallback() {
  return (
    <div className="container-page space-y-3">
      <Skeleton className="h-10 w-1/3" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-72 w-full" />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* Public site */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:slug" element={<ProjectDetails />} />
          <Route path="/contributions" element={<Contributions />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/announcements/:slug" element={<AnnouncementDetails />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogDetails />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/transparency" element={<Transparency />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        {/* Public registration disabled — users are created by admins. */}
        <Route path="/register" element={<Navigate to="/login" replace />} />
        <Route path="/account" element={<Account />} />

        {/* Admin */}
        <Route
          path="/admin"
          element={
            <RequireRole min="editor">
              <AdminLayout />
            </RequireRole>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="projects" element={<AdminProjects />} />
          <Route path="contributions" element={<AdminContributions />} />
          <Route path="comments" element={<RequireRole min="admin"><AdminComments /></RequireRole>} />
          <Route path="announcements" element={<AdminAnnouncements />} />
          <Route path="blog" element={<AdminBlog />} />
          <Route path="gallery" element={<AdminGallery />} />
          <Route path="users" element={<RequireRole min="admin"><AdminUsers /></RequireRole>} />
          <Route path="update-requests" element={<RequireRole min="admin"><AdminUpdateRequests /></RequireRole>} />
          <Route path="transparency" element={<RequireRole min="admin"><AdminTransparency /></RequireRole>} />
          <Route path="analytics" element={<RequireRole min="admin"><AdminAnalytics /></RequireRole>} />
          <Route path="roles" element={<RequireRole min="super_admin"><AdminRoles /></RequireRole>} />
          <Route path="settings" element={<RequireRole min="super_admin"><AdminSettings /></RequireRole>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
