import { useEffect } from 'react';
import { Header } from './components/Header';
import { ToastContainer } from './components/ToastContainer';
import { AppProvider, useApp } from './context/AppContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { CustomerLoginPage } from './pages/CustomerLoginPage';
import { CustomerRegisterPage } from './pages/CustomerRegisterPage';
import { StoreHomePage } from './pages/StoreHomePage';

function RoleGuardedRouter() {
  const { user, authReady, pathname, navigate, showToast } = useApp();

  // Enforce strict role-based page visibility even when URL is typed directly
  useEffect(() => {
    if (!authReady) return;

    const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

    if (user?.role === 'admin') {
      // Admin sees ONLY admin pages
      if (normalizedPath !== '/admin') {
        navigate('/admin', { replace: true });
      }
      return;
    }

    if (user?.role === 'customer') {
      // Customer sees ONLY customer pages; block admin URLs
      if (normalizedPath === '/admin' || normalizedPath.startsWith('/admin/')) {
        showToast('error', 'ليس لديك صلاحية للوصول إلى هذه الصفحة');
        navigate('/', { replace: true });
        return;
      }
      if (normalizedPath !== '/') {
        navigate('/', { replace: true });
      }
      return;
    }

    // Guest (logged out)
    if (normalizedPath === '/admin') {
      showToast('error', 'يرجى تسجيل الدخول كمدير للمتابعة');
      navigate('/admin/login', { replace: true });
      return;
    }

    const guestAllowed = ['/', '/login', '/register', '/admin/login'];
    if (!guestAllowed.includes(normalizedPath)) {
      navigate('/', { replace: true });
    }
  }, [authReady, navigate, pathname, showToast, user]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex flex-col bg-[#005AD2]">
        <div className="h-[72px] bg-[#005AD2] border-b-2 border-[#141414]" />
        <div className="max-w-[1200px] w-full mx-auto p-6 space-y-6">
          <div className="h-48 rounded-2xl bg-[#F3F3F3] border-2 border-[#141414] animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="h-64 rounded-2xl bg-[#F3F3F3] border-2 border-[#141414] animate-pulse" />
            <div className="h-64 rounded-2xl bg-[#F3F3F3] border-2 border-[#141414] animate-pulse" />
            <div className="h-64 rounded-2xl bg-[#F3F3F3] border-2 border-[#141414] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

  let content: React.ReactNode = null;
  if (user?.role === 'admin') {
    content = normalizedPath === '/admin' ? <AdminDashboardPage /> : null;
  } else if (user?.role === 'customer') {
    content = normalizedPath === '/' ? <StoreHomePage /> : null;
  } else {
    if (normalizedPath === '/login') {
      content = <CustomerLoginPage />;
    } else if (normalizedPath === '/register') {
      content = <CustomerRegisterPage />;
    } else if (normalizedPath === '/admin/login') {
      content = <AdminLoginPage />;
    } else if (normalizedPath === '/') {
      content = <StoreHomePage />;
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#005AD2]">
      <Header />
      <div className="flex-1">{content}</div>
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <RoleGuardedRouter />
    </AppProvider>
  );
}
