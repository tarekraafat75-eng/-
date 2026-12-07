import { LogOut, ShieldCheck, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Header() {
  const { user, navigate, logout } = useApp();

  const isAdmin = user?.role === 'admin';
  const isCustomer = user?.role === 'customer';

  return (
    <header className="sticky top-0 z-30 bg-[#005AD2] border-b-2 border-[#141414]">
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Prominent Isolated Circular Logo + Large Brand Wordmark (not boxed like a button) */}
        <a
          href={isAdmin ? '/admin' : '/'}
          onClick={(e) => {
            e.preventDefault();
            navigate(isAdmin ? '/admin' : '/');
          }}
          className="flex items-center gap-3.5 whitespace-nowrap shrink-0 group focus-visible:outline-white"
        >
          <img
            src="/assets/logo-emblem.png"
            alt="شعار ألعاب جوخ"
            className="w-16 h-16 md:w-20 md:h-20 object-contain drop-shadow-[0_3px_0_#141414] shrink-0"
            referrerPolicy="no-referrer"
          />
          <span className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white group-hover:text-[#FFD400] transition-colors">
            ألعاب جوخ
          </span>
        </a>

        {/* Zone 2: Concise Role-Specific Navigation */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-6 text-base font-bold text-white"
        >
          {isAdmin ? (
            <span className="inline-flex items-center gap-2 text-[#FFD400] whitespace-nowrap shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              لوحة إدارة الألعاب
            </span>
          ) : (
            <>
              <a
                href="/#games"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/#games');
                }}
                className="hover:text-[#FFD400] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                كتالوج الألعاب
              </a>
              <a
                href="/#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/#how-it-works');
                }}
                className="hover:text-[#FFD400] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                كيف نختار اللعبة
              </a>
            </>
          )}
        </nav>

        {/* Zone 3: Contrasting Actions (Yellow / Red opposite of Blue header) */}
        <div className="flex items-center gap-3 shrink-0">
          {isAdmin ? (
            <>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-white whitespace-nowrap">
                <User className="w-4 h-4 text-[#FFD400]" aria-hidden="true" />
                {user.name}
              </span>
              <button
                type="button"
                onClick={() => void logout()}
                className="block-btn block-btn-primary !min-h-[44px] !py-2 !px-4 text-sm whitespace-nowrap shrink-0"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>خروج</span>
              </button>
            </>
          ) : isCustomer ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-sm md:text-base font-bold text-white whitespace-nowrap">
                <User className="w-4 h-4 text-[#FFD400]" aria-hidden="true" />
                <span>{user.name}</span>
              </span>
              <button
                type="button"
                onClick={() => void logout()}
                className="block-btn block-btn-primary !min-h-[44px] !py-2 !px-4 text-sm whitespace-nowrap shrink-0"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>تسجيل الخروج</span>
              </button>
            </>
          ) : (
            <>
              <a
                href="/login"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/login');
                }}
                className="text-sm md:text-base font-bold text-white hover:text-[#FFD400] px-2 py-2 whitespace-nowrap shrink-0"
              >
                تسجيل الدخول
              </a>
              <a
                href="/register"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/register');
                }}
                className="block-btn block-btn-primary !min-h-[44px] !py-2 !px-4 text-sm md:text-base whitespace-nowrap shrink-0"
              >
                حساب جديد
              </a>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
