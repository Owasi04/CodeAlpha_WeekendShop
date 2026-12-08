import {
  createBrowserRouter,
  Outlet,
  RouterProvider,
  ScrollRestoration,
  useHref,
  useNavigate
} from 'react-router-dom';
import { HeroUIProvider } from '@heroui/react';
import Footer from './components/Footer';
import OrdersModal from './components/modals/OrdersModal';
import SignOutModal from './components/modals/SignOutModal';
import Navbar from './components/Navbar';
import ToastViewport from './components/ToastViewport';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ThemeProvider } from './context/ThemeContext';
import { UIProvider } from './context/UIContext';
import AboutPage from './pages/AboutPage';
import AccountPage from './pages/AccountPage';
import CartPage from './pages/CartPage';
import CollectionsPage from './pages/CollectionsPage';
import ContactPage from './pages/ContactPage';
import Home from './pages/Home';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import OrdersPage from './pages/OrdersPage';
import ProductPage from './pages/ProductPage';
import RegisterPage from './pages/RegisterPage';
import ShopPage from './pages/ShopPage';

function RootLayout() {
  const navigate = useNavigate();

  return (
    <HeroUIProvider navigate={navigate} useHref={useHref}>
      <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors">
        <Navbar />
        <main className="flex-1 w-full max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-6 pt-4 sm:pt-5">
          <Outlet />
        </main>
        <Footer />
        <SignOutModal />
        <OrdersModal />
        <ToastViewport />
        <ScrollRestoration />
      </div>
    </HeroUIProvider>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'shop', element: <ShopPage /> },
      { path: 'collections', element: <CollectionsPage /> },
      { path: 'product/:id', element: <ProductPage /> },
      { path: 'cart', element: <CartPage /> },
      { path: 'orders', element: <OrdersPage /> },
      { path: 'account', element: <AccountPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: '*', element: <NotFoundPage /> }
    ]
  }
]);

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <UIProvider>
            <RouterProvider router={router} />
          </UIProvider>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
