import { useState } from 'react';
import { AlertCircle, ArrowRight, KeyRound, Loader2, LogIn } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApiError, api } from '../lib/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CustomerLoginPage() {
  const { navigate, setUser, showToast, pendingOrderGameId } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const emailError =
    touched.email && !EMAIL_REGEX.test(email.trim())
      ? 'يرجى إدخال بريد إلكتروني صحيح'
      : null;
  const passwordError =
    touched.password && password.length === 0 ? 'يرجى إدخال كلمة المرور' : null;

  const fillDemoCustomer = () => {
    setEmail('sara@example.com');
    setPassword('Customer123!');
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setFormError(null);

    if (!EMAIL_REGEX.test(email.trim()) || password.length === 0) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.loginCustomer({
        email: email.trim(),
        password,
      });
      setUser(res.user);
      showToast('success', `أهلاً بك يا ${res.user.name}`);
      navigate('/', { replace: true });
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="py-10 md:py-16 px-4 bg-[#005AD2] min-h-[calc(100vh-100px)]">
      <div className="max-w-[480px] mx-auto space-y-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="block-btn block-btn-primary !min-h-[42px] !py-2 !px-4 text-sm"
        >
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
          <span>العودة إلى الألعاب</span>
        </a>

        <div className="block-card p-6 md:p-8 bg-white space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#141414]">
              تسجيل دخول العميل
            </h1>
            <p className="text-base text-[#5A5A5A]">
              سجّل دخولك لربط طلباتك بحسابك وإرسالها مباشرة عبر واتساب.
            </p>
          </div>

          {pendingOrderGameId && (
            <div
              role="status"
              className="p-3.5 rounded-xl border-2 border-[#141414] bg-[#FFD400] text-sm font-bold text-[#141414] flex items-center gap-2.5"
            >
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>يرجى تسجيل الدخول للمتابعة وإتمام طلب اللعبة المختارة.</span>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl border-2 border-[#BD0000] bg-white text-sm font-bold text-[#BD0000] flex items-center gap-2.5"
            >
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-bold text-[#141414] mb-1.5">
                البريد الإلكتروني
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                className={`block-input ${emailError ? 'is-error' : ''}`}
                placeholder="example@domain.com"
                dir="ltr"
              />
              {emailError && (
                <p className="mt-1.5 text-sm font-semibold text-[#BD0000] flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{emailError}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-bold text-[#141414] mb-1.5"
              >
                كلمة المرور
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                className={`block-input ${passwordError ? 'is-error' : ''}`}
                placeholder="••••••••"
                dir="ltr"
              />
              {passwordError && (
                <p className="mt-1.5 text-sm font-semibold text-[#BD0000] flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{passwordError}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="block-btn block-btn-secondary w-full mt-2"
            >
              {submitting ? (
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="w-5 h-5" aria-hidden="true" />
              )}
              <span>دخول</span>
            </button>
          </form>

          <div className="pt-4 border-t-2 border-[#F3F3F3] text-center text-base">
            <span className="text-[#5A5A5A]">ليس لديك حساب بعد؟ </span>
            <a
              href="/register"
              onClick={(e) => {
                e.preventDefault();
                navigate('/register');
              }}
              className="font-bold text-[#005AD2] hover:underline underline-offset-4"
            >
              إنشاء حساب جديد
            </a>
          </div>
        </div>

        {/* Demo Account Box — Yellow with Blue contrasting button */}
        <div className="block-card p-5 bg-[#FFD400] space-y-3">
          <div className="flex items-center gap-2 font-bold text-[#141414]">
            <KeyRound className="w-5 h-5 text-[#141414]" aria-hidden="true" />
            <span>حساب العميل التجريبي (سارة)</span>
          </div>
          <div className="text-sm text-[#141414] space-y-1">
            <p>
              البريد: <bdi className="font-bold">sara@example.com</bdi>
            </p>
            <p>
              كلمة المرور: <bdi className="font-bold">Customer123!</bdi>
            </p>
          </div>
          <button
            type="button"
            onClick={fillDemoCustomer}
            className="block-btn block-btn-secondary !min-h-[42px] !py-2 !px-4 text-sm w-full"
          >
            تعبئة بيانات العميل التجريبي
          </button>
        </div>
      </div>
    </main>
  );
}
