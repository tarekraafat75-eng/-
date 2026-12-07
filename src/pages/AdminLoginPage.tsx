import { useState } from 'react';
import { AlertCircle, ArrowRight, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApiError, api } from '../lib/api';

export function AdminLoginPage() {
  const { navigate, setUser, showToast } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fillDemoAdmin = () => {
    setEmail('marwa@feltgames.eg');
    setPassword('Admin123!');
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!email.trim() || !password) {
      setFormError('يرجى إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.loginAdmin({
        email: email.trim(),
        password,
      });
      setUser(res.user);
      showToast('success', 'تم تسجيل الدخول إلى لوحة الإدارة بنجاح');
      navigate('/admin', { replace: true });
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'بيانات دخول الإدارة غير صحيحة';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="py-10 md:py-16 px-4 bg-[#BD0000] min-h-[calc(100vh-100px)]">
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
          <span>العودة إلى واجهة المتجر</span>
        </a>

        <div className="block-card p-6 md:p-8 bg-white space-y-6">
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-xl border-2 border-[#141414] bg-[#005AD2] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold text-[#141414]">بوابة دخول الإدارة</h1>
              <p className="text-sm text-[#5A5A5A]">مخصصة لمديرة المتجر لإدارة الألعاب والأسعار</p>
            </div>
          </div>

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
              <label htmlFor="admin-email" className="block text-sm font-bold text-[#141414] mb-1.5">
                البريد الإلكتروني للإدارة
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block-input"
                placeholder="marwa@feltgames.eg"
                dir="ltr"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-bold text-[#141414] mb-1.5"
              >
                كلمة المرور
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block-input"
                placeholder="••••••••"
                dir="ltr"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="block-btn block-btn-secondary w-full mt-2"
            >
              {submitting ? (
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              ) : (
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              )}
              <span>دخول الإدارة</span>
            </button>
          </form>
        </div>

        {/* Demo Admin Account Box */}
        <div className="block-card p-5 bg-[#FFD400] space-y-3">
          <div className="flex items-center gap-2 font-bold text-[#141414]">
            <KeyRound className="w-5 h-5 text-[#141414]" aria-hidden="true" />
            <span>حساب الإدارة التجريبي (مروة)</span>
          </div>
          <div className="text-sm text-[#141414] space-y-1">
            <p>
              البريد: <bdi className="font-bold">marwa@feltgames.eg</bdi>
            </p>
            <p>
              كلمة المرور: <bdi className="font-bold">Admin123!</bdi>
            </p>
          </div>
          <button
            type="button"
            onClick={fillDemoAdmin}
            className="block-btn block-btn-secondary !min-h-[42px] !py-2 !px-4 text-sm w-full"
          >
            تعبئة بيانات الإدارة التجريبية
          </button>
        </div>
      </div>
    </main>
  );
}
