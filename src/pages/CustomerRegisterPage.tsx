import { useState } from 'react';
import { AlertCircle, ArrowRight, Loader2, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApiError, api } from '../lib/api';

const EGYPT_PHONE_REGEX = /^01[0125][0-9]{8}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CustomerRegisterPage() {
  const { navigate, setUser, showToast } = useApp();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [serverFieldErrors, setServerFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validateClient = () => {
    const errors: Record<string, string> = {};
    if (name.trim().length < 2) {
      errors.name = 'يجب أن يتكون الاسم من حرفين على الأقل';
    }
    if (!EGYPT_PHONE_REGEX.test(phone.trim())) {
      errors.phone = 'يرجى إدخال رقم هاتف مصري صحيح (11 رقماً يبدأ بـ 01)';
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'يرجى إدخال بريد إلكتروني صحيح';
    }
    if (password.length < 8) {
      errors.password = 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل';
    }
    return errors;
  };

  const clientErrors = validateClient();

  const getFieldError = (field: string) => {
    if (serverFieldErrors[field]) return serverFieldErrors[field];
    if (touched[field] && clientErrors[field]) return clientErrors[field];
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, phone: true, email: true, password: true });
    setServerFieldErrors({});
    setFormError(null);

    if (Object.keys(clientErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.register({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        password,
      });
      setUser(res.user);
      showToast('success', 'تم إنشاء حسابك وتسجيل الدخول بنجاح');
      navigate('/', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) setServerFieldErrors(err.fieldErrors);
        setFormError(err.message);
      } else {
        setFormError('تعذر إنشاء الحساب، يرجى المحاولة مرة أخرى');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="py-10 md:py-16 px-4 bg-[#005AD2] min-h-[calc(100vh-100px)]">
      <div className="max-w-[500px] mx-auto space-y-6">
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
              إنشاء حساب عميل جديد
            </h1>
            <p className="text-base text-[#5A5A5A]">
              أنشئ حسابك في خطوة واحدة لربط طلباتك باسمك ورقم هاتفك.
            </p>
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
              <label htmlFor="reg-name" className="block text-sm font-bold text-[#141414] mb-1.5">
                الاسم الكامل
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                className={`block-input ${getFieldError('name') ? 'is-error' : ''}`}
                placeholder="مثال: سارة أحمد"
              />
              {getFieldError('name') && (
                <p className="mt-1.5 text-sm font-semibold text-[#BD0000] flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{getFieldError('name')}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-sm font-bold text-[#141414] mb-1.5">
                رقم الهاتف المصري
              </label>
              <input
                id="reg-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
                className={`block-input ${getFieldError('phone') ? 'is-error' : ''}`}
                placeholder="01012345678"
                dir="ltr"
              />
              {getFieldError('phone') && (
                <p className="mt-1.5 text-sm font-semibold text-[#BD0000] flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{getFieldError('phone')}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-bold text-[#141414] mb-1.5">
                البريد الإلكتروني
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                className={`block-input ${getFieldError('email') ? 'is-error' : ''}`}
                placeholder="sara@example.com"
                dir="ltr"
              />
              {getFieldError('email') && (
                <p className="mt-1.5 text-sm font-semibold text-[#BD0000] flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{getFieldError('email')}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-sm font-bold text-[#141414] mb-1.5"
              >
                كلمة المرور (8 أحرف على الأقل)
              </label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                className={`block-input ${getFieldError('password') ? 'is-error' : ''}`}
                placeholder="••••••••"
                dir="ltr"
              />
              {getFieldError('password') && (
                <p className="mt-1.5 text-sm font-semibold text-[#BD0000] flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{getFieldError('password')}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="block-btn block-btn-primary w-full mt-2"
            >
              {submitting ? (
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              ) : (
                <UserPlus className="w-5 h-5" aria-hidden="true" />
              )}
              <span>إنشاء الحساب</span>
            </button>
          </form>

          <div className="pt-4 border-t-2 border-[#F3F3F3] text-center text-base">
            <span className="text-[#5A5A5A]">لديك حساب بالفعل؟ </span>
            <a
              href="/login"
              onClick={(e) => {
                e.preventDefault();
                navigate('/login');
              }}
              className="font-bold text-[#005AD2] hover:underline underline-offset-4"
            >
              تسجيل الدخول
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
