import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import Home from '@/pages/Home';

const Explore = lazy(() => import('@/pages/Explore'));
const Categories = lazy(() => import('@/pages/Categories'));
const CategoryPage = lazy(() => import('@/pages/CategoryPage'));
const SubcategoryPage = lazy(() => import('@/pages/SubcategoryPage'));
const ResourcePage = lazy(() => import('@/pages/ResourcePage'));
const Favorites = lazy(() => import('@/pages/Favorites'));
const Collections = lazy(() => import('@/pages/Collections'));
const GameSetups = lazy(() => import('@/pages/GameSetups'));
const CollectionPage = lazy(() => import('@/pages/CollectionPage'));
const Compare = lazy(() => import('@/pages/Compare'));
const Submit = lazy(() => import('@/pages/Submit'));
const Profile = lazy(() => import('@/pages/Profile'));
const NotFound = lazy(() => import('@/pages/NotFound'));
const About = lazy(() => import('@/pages/Static').then((m) => ({ default: m.About })));
const Contact = lazy(() => import('@/pages/Static').then((m) => ({ default: m.Contact })));
const Privacy = lazy(() => import('@/pages/Static').then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import('@/pages/Static').then((m) => ({ default: m.Terms })));
const Login = lazy(() => import('@/pages/Auth').then((m) => ({ default: m.Login })));
const Register = lazy(() => import('@/pages/Auth').then((m) => ({ default: m.Register })));
const AdminLogin = lazy(() => import('@/pages/Auth').then((m) => ({ default: m.AdminLogin })));

const AdminLayout = lazy(() => import('@/admin/AdminLayout'));
const Dashboard = lazy(() => import('@/admin/pages/Dashboard'));
const AdminCategories = lazy(() => import('@/admin/pages/Categories'));
const AdminSubcategories = lazy(() => import('@/admin/pages/Subcategories'));
const AdminResources = lazy(() => import('@/admin/pages/Resources'));
const ResourceForm = lazy(() => import('@/admin/pages/ResourceForm'));
const AdminUsers = lazy(() => import('@/admin/pages/Users'));
const Analytics = lazy(() => import('@/admin/pages/Analytics'));
const AdminSettings = lazy(() => import('@/admin/pages/Settings'));
const Inbox = lazy(() => import('@/admin/pages/Inbox'));
const Newsletter = lazy(() => import('@/admin/pages/Newsletter'));
const AdminCollections = lazy(() => import('@/admin/pages/Collections'));
const Activity = lazy(() => import('@/admin/pages/Activity'));

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="explore" element={<Explore />} />
        <Route path="search" element={<Explore />} />
        <Route path="categories" element={<Categories />} />
        <Route path="category/:slug" element={<CategoryPage />} />
        <Route path="category/:slug/:sub" element={<SubcategoryPage />} />
        <Route path="gaming" element={<CategoryPage slug="gaming-entertainment" />} />
        <Route path="ai-tools" element={<CategoryPage slug="ai-tools-artificial-intelligence" />} />
        <Route path="cybersecurity" element={<CategoryPage slug="cybersecurity-ethical-hacking" />} />
        <Route path="resource/:slug" element={<ResourcePage />} />
        <Route path="favorites" element={<Favorites />} />
        <Route path="game-setups" element={<GameSetups />} />
        <Route path="collections" element={<Collections />} />
        <Route path="collections/:id" element={<CollectionPage />} />
        <Route path="compare" element={<Compare />} />
        <Route path="submit" element={<Submit />} />
        <Route path="profile" element={<Profile />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="resources" element={<AdminResources />} />
        <Route path="resources/new" element={<ResourceForm />} />
        <Route path="resources/:id" element={<ResourceForm />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="subcategories" element={<AdminSubcategories />} />
        <Route path="collections" element={<AdminCollections />} />
        <Route path="inbox" element={<Inbox />} />
        <Route path="newsletter" element={<Newsletter />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="activity" element={<Activity />} />
      </Route>
    </Routes>
  );
}
