import { createBrowserRouter } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout.jsx';
import { ProtectedRoute } from '../components/layout/ProtectedRoute.jsx';

const HomePage = () => import('../pages/HomePage.jsx');
const AboutPage = () => import('../pages/AboutPage.jsx');
const LoginPage = () => import('../pages/LoginPage.jsx');
const SignupPage = () => import('../pages/SignupPage.jsx');
const SpeciesPage = () => import('../pages/SpeciesPage.jsx');
const SpeciesDetailsPage = () => import('../pages/SpeciesDetailsPage.jsx');
const DashboardPage = () => import('../pages/DashboardPage.jsx');
const TanksPage = () => import('../pages/TanksPage.jsx');
const TankFormPage = () => import('../pages/TankFormPage.jsx');
const TankDetailsPage = () => import('../pages/TankDetailsPage.jsx');
const ProfilePage = () => import('../pages/ProfilePage.jsx');
const OfflinePage = () => import('../pages/OfflinePage.jsx');
const NotFoundPage = () => import('../pages/NotFoundPage.jsx');

function lazyPage(loader) {
  return async () => {
    const module = await loader();
    return { Component: module.default };
  };
}

function protectedPage(loader) {
  return async () => {
    const module = await loader();
    return {
      Component: function ProtectedPage() {
        return <ProtectedRoute><module.default /></ProtectedRoute>;
      },
    };
  };
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, lazy: lazyPage(HomePage) },
      { path: 'about', lazy: lazyPage(AboutPage) },
      { path: 'login', lazy: lazyPage(LoginPage) },
      { path: 'signup', lazy: lazyPage(SignupPage) },
      { path: 'species', lazy: lazyPage(SpeciesPage) },
      { path: 'species/:id', lazy: lazyPage(SpeciesDetailsPage) },
      { path: 'dashboard', lazy: protectedPage(DashboardPage) },
      { path: 'tanks', lazy: protectedPage(TanksPage) },
      { path: 'tanks/new', lazy: protectedPage(TankFormPage) },
      { path: 'tanks/:tankId/edit', lazy: protectedPage(TankFormPage) },
      { path: 'tanks/:tankId', lazy: protectedPage(TankDetailsPage) },
      { path: 'profile', lazy: protectedPage(ProfilePage) },
      { path: 'offline', lazy: lazyPage(OfflinePage) },
      { path: '*', lazy: lazyPage(NotFoundPage) },
    ],
  },
]);
