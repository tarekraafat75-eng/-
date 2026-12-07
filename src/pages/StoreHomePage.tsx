import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  Check,
  MessageCircle,
  Puzzle,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { GameCard } from '../components/GameCard';
import { GameDetailModal } from '../components/GameDetailModal';
import { useApp } from '../context/AppContext';
import { ApiError, api } from '../lib/api';
import type { AgeGroup, Game, GameLevel, SkillKey } from '../types';
import { AGE_GROUP_LABELS, LEVEL_LABELS, SKILL_LABELS } from '../types';

const AGE_GROUPS: AgeGroup[] = ['children', 'teens', 'youth', 'adults'];
const LEVELS: GameLevel[] = ['beginner', 'intermediate', 'advanced'];
const SKILLS: SkillKey[] = [
  'fine_motor',
  'focus',
  'creativity',
  'patience',
  'problem_solving',
];

export function StoreHomePage() {
  const {
    user,
    navigate,
    showToast,
    pendingOrderGameId,
    setPendingOrderGameId,
  } = useApp();

  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedAge, setSelectedAge] = useState<AgeGroup | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<SkillKey | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<GameLevel | null>(null);

  const [activeGame, setActiveGame] = useState<Game | null>(null);
  const [orderingGameId, setOrderingGameId] = useState<string | null>(null);
  const [lastOrderBanner, setLastOrderBanner] = useState<{
    gameName: string;
    whatsappUrl: string;
  } | null>(null);

  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const waLinkRef = useRef<HTMLAnchorElement | null>(null);

  const fetchGames = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await api.getGames();
      setGames(data.games);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'تعذر تحميل الألعاب، يرجى المحاولة مرة أخرى';
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchGames();
  }, [fetchGames]);

  // If user logged in after clicking Order on a game while logged out, restore that game
  useEffect(() => {
    if (!loading && pendingOrderGameId && user?.role === 'customer') {
      const target = games.find((g) => g.id === pendingOrderGameId);
      setPendingOrderGameId(null);
      if (target) {
        setActiveGame(target);
      } else {
        showToast('error', 'هذه اللعبة لم تعد متوفرة');
      }
    }
  }, [games, loading, pendingOrderGameId, setPendingOrderGameId, showToast, user]);

  const hasActiveFilters = Boolean(selectedAge || selectedSkill || selectedLevel);

  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      if (selectedAge && game.ageGroup !== selectedAge) return false;
      if (selectedLevel && game.level !== selectedLevel) return false;
      if (selectedSkill && !game.skills.includes(selectedSkill)) return false;
      return true;
    });
  }, [games, selectedAge, selectedLevel, selectedSkill]);

  const clearFilters = () => {
    setSelectedAge(null);
    setSelectedSkill(null);
    setSelectedLevel(null);
  };

  const handleViewDetails = (game: Game, triggerEl: HTMLElement | null) => {
    lastTriggerRef.current = triggerEl;
    setLastOrderBanner(null);
    setActiveGame(game);
  };

  const handleCloseModal = () => {
    setActiveGame(null);
    const trigger = lastTriggerRef.current;
    if (trigger && typeof trigger.focus === 'function') {
      window.requestAnimationFrame(() => trigger.focus());
    }
  };

  const handleOrder = async (game: Game) => {
    if (!user) {
      setPendingOrderGameId(game.id);
      setActiveGame(null);
      showToast('error', 'يرجى تسجيل الدخول للمتابعة');
      navigate('/login');
      return;
    }

    if (user.role !== 'customer') {
      showToast('error', 'هذا الإجراء متاح لحسابات العملاء فقط');
      return;
    }

    setOrderingGameId(game.id);
    try {
      const res = await api.createOrder(game.id);
      setLastOrderBanner({
        gameName: game.name,
        whatsappUrl: res.whatsappUrl,
      });
      showToast('success', 'تم تسجيل طلبك بنجاح! جاري فتح واتساب...');

      if (waLinkRef.current) {
        waLinkRef.current.href = res.whatsappUrl;
        waLinkRef.current.click();
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        showToast('error', 'هذه اللعبة لم تعد متوفرة');
        setActiveGame(null);
        void fetchGames();
      } else {
        showToast('error', 'تعذر إرسال طلبك، يرجى المحاولة مرة أخرى');
      }
    } finally {
      setOrderingGameId(null);
    }
  };

  return (
    <main>
      {/* Hidden anchor to launch WhatsApp cleanly without window.open */}
      <a
        ref={waLinkRef}
        href="https://wa.me/201154540005"
        target="_blank"
        rel="noopener noreferrer"
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      >
        واتساب
      </a>

      {/* Hero Section — Sunburst Yellow (#FFD400) with contrasting Blue button & large isolated circular emblem */}
      <section className="bg-[#FFD400] border-b-2 border-[#141414] py-12 md:py-20">
        <div className="max-w-[1200px] mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <h1 className="text-[32px] md:text-[56px] font-extrabold text-[#141414] leading-[1.2] text-balance">
              ألعاب جوخ تعليمية تنمّي مهارات طفلك خطوة بخطوة
            </h1>
            <p className="text-base md:text-lg font-bold text-[#141414] leading-[1.7] max-w-2xl">
              وداعاً للحيرة عند اختيار الأنشطة اليدوية! حدّد الفئة العمرية والمهارة المطلوبة
              والمستوى لتصل إلى اللعبة المناسبة وتطلبها مباشرة عبر واتساب في أقل من دقيقة.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <a
                href="#games"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('games')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="block-btn block-btn-secondary"
              >
                <span>اكتشف الألعاب المناسبة</span>
                <ArrowDown className="w-5 h-5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <img
              src="/assets/logo-emblem.png"
              alt="ألعاب جوخ — متعة الخياطة والمهارات اليدوية"
              referrerPolicy="no-referrer"
              className="w-64 sm:w-80 md:w-[360px] h-auto object-contain drop-shadow-[0_8px_0_#141414]"
            />
          </div>
        </div>
      </section>

      {/* How It Works Section — Scarlet Red (#BD0000) band with Yellow & Blue cards */}
      <section
        id="how-it-works"
        className="bg-[#BD0000] border-b-2 border-[#141414] py-12 md:py-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 md:px-8">
          <h2 className="text-2xl md:text-4xl font-extrabold text-white mb-8">
            اختر اللعبة المناسبة في 3 خطوات
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="block-card p-6 bg-[#FFD400]">
              <span className="inline-flex w-10 h-10 rounded-full border-2 border-[#141414] bg-[#005AD2] text-white font-extrabold items-center justify-center mb-4 tabular-nums">
                1
              </span>
              <h3 className="text-lg font-extrabold text-[#141414] mb-2">حدد العمر والمهارة</h3>
              <p className="text-base font-semibold text-[#141414]">
                استخدم الفلاتر لتحديد الفئة العمرية والمهارة التي تود تنميتها ومستوى الصعوبة.
              </p>
            </div>
            <div className="block-card p-6 bg-[#005AD2]">
              <span className="inline-flex w-10 h-10 rounded-full border-2 border-[#141414] bg-[#FFD400] text-[#141414] font-extrabold items-center justify-center mb-4 tabular-nums">
                2
              </span>
              <h3 className="text-lg font-extrabold text-white mb-2">راجع المهام والخطوات</h3>
              <p className="text-base font-semibold text-white">
                تعرّف على تفاصيل النشاط، المهارات المستهدفة، وخطوات التنفيذ الواضحة والسعر.
              </p>
            </div>
            <div className="block-card p-6 bg-[#FFD400]">
              <span className="inline-flex w-10 h-10 rounded-full border-2 border-[#141414] bg-[#BD0000] text-white font-extrabold items-center justify-center mb-4 tabular-nums">
                3
              </span>
              <h3 className="text-lg font-extrabold text-[#141414] mb-2">اطلب مباشرة عبر واتساب</h3>
              <p className="text-base font-semibold text-[#141414]">
                بضغطة واحدة يُسجل طلبك وتُفتح محادثة واتساب جاهزة باسم اللعبة والسعر.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog & Interactive Filter Section — Sapphire Blue (#005AD2) band */}
      <section id="games" className="py-12 md:py-20 bg-[#005AD2]">
        <div className="max-w-[1200px] mx-auto px-4 md:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl md:text-4xl font-extrabold text-white">كتالوج الألعاب</h2>
              <p className="text-base font-semibold text-[#FFD400] mt-1">
                {loading
                  ? 'جاري تحميل الألعاب...'
                  : `عرض ${filteredGames.length} من أصل ${games.length} لعبة متاحة`}
              </p>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="block-btn block-btn-primary !min-h-[42px] !py-2 !px-4 text-sm self-start sm:self-auto"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>مسح الفلاتر</span>
              </button>
            )}
          </div>

          {/* Order confirmation fallback banner */}
          {lastOrderBanner && (
            <div className="block-card p-4 bg-[#FFD400] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl border-2 border-[#141414] bg-[#005AD2] text-white flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-extrabold text-[#141414]">
                    تم تسجيل طلبك للعبة &laquo;{lastOrderBanner.gameName}&raquo;
                  </p>
                  <p className="text-sm font-semibold text-[#141414]">
                    يمكنك متابعة تأكيد الطلب مباشرة على واتساب.
                  </p>
                </div>
              </div>
              <a
                href={lastOrderBanner.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block-btn block-btn-destructive whitespace-nowrap"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>إرسال رسالة واتساب</span>
              </a>
            </div>
          )}

          {/* Filter Panel — Sunburst Yellow (#FFD400) with contrasting Blue selected chips */}
          <div
            aria-label="تصفية الألعاب"
            className="block-card p-5 md:p-6 bg-[#FFD400] space-y-5"
          >
            <div className="flex items-center gap-2 text-lg font-extrabold text-[#141414]">
              <SlidersHorizontal className="w-5 h-5 text-[#141414]" aria-hidden="true" />
              <span>تصفية الألعاب حسب احتياجك</span>
            </div>

            {/* Age Group Filter */}
            <div className="space-y-2">
              <span className="block text-sm font-extrabold text-[#141414]">الفئة العمرية</span>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {AGE_GROUPS.map((age) => {
                  const selected = selectedAge === age;
                  return (
                    <button
                      key={age}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedAge(selected ? null : age)}
                      className={`block-chip ${selected ? 'is-selected' : ''}`}
                    >
                      {selected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                      <span>{AGE_GROUP_LABELS[age]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Skill Filter */}
            <div className="space-y-2">
              <span className="block text-sm font-extrabold text-[#141414]">المهارة المستهدفة</span>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {SKILLS.map((skill) => {
                  const selected = selectedSkill === skill;
                  return (
                    <button
                      key={skill}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedSkill(selected ? null : skill)}
                      className={`block-chip ${selected ? 'is-selected' : ''}`}
                    >
                      {selected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                      <span>{SKILL_LABELS[skill]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Level Filter */}
            <div className="space-y-2">
              <span className="block text-sm font-extrabold text-[#141414]">مستوى الصعوبة</span>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {LEVELS.map((level) => {
                  const selected = selectedLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedLevel(selected ? null : level)}
                      className={`block-chip ${selected ? 'is-selected' : ''}`}
                    >
                      {selected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                      <span>{LEVEL_LABELS[level]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Loading Skeletons */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="block-card p-4 space-y-4 animate-pulse"
                >
                  <div className="aspect-[4/3] w-full rounded-[12px] bg-[#F3F3F3]" />
                  <div className="flex gap-2">
                    <div className="h-6 w-16 rounded-full bg-[#F3F3F3]" />
                    <div className="h-6 w-16 rounded-full bg-[#F3F3F3]" />
                  </div>
                  <div className="h-6 w-3/4 rounded-lg bg-[#F3F3F3]" />
                  <div className="h-4 w-1/2 rounded-lg bg-[#F3F3F3]" />
                  <div className="h-12 w-full rounded-lg bg-[#F3F3F3]" />
                </div>
              ))}
            </div>
          ) : loadError ? (
            /* Error State */
            <div className="block-card p-10 text-center max-w-lg mx-auto space-y-4 bg-[#FFD400]">
              <p className="text-lg font-extrabold text-[#BD0000]">{loadError}</p>
              <button
                type="button"
                onClick={() => void fetchGames()}
                className="block-btn block-btn-secondary"
              >
                <RefreshCw className="w-5 h-5" aria-hidden="true" />
                <span>إعادة المحاولة</span>
              </button>
            </div>
          ) : filteredGames.length === 0 ? (
            /* Empty State — Yellow card with contrasting Blue button */
            <div className="block-card p-10 text-center max-w-lg mx-auto space-y-4 bg-[#FFD400]">
              <div className="w-14 h-14 mx-auto rounded-2xl border-2 border-[#141414] bg-[#005AD2] text-white flex items-center justify-center">
                <Puzzle className="w-7 h-7" aria-hidden="true" />
              </div>
              <p className="text-lg font-extrabold text-[#141414]">
                لا توجد ألعاب مطابقة للفلاتر المختارة حالياً.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="block-btn block-btn-secondary"
              >
                <span>مسح الفلاتر</span>
              </button>
            </div>
          ) : (
            /* Games Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  isOrdering={orderingGameId === game.id}
                  onViewDetails={handleViewDetails}
                  onOrder={(g) => void handleOrder(g)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer — Scarlet Red (#BD0000) with contrasting Yellow admin button */}
      <footer className="bg-[#BD0000] border-t-2 border-[#141414] py-8">
        <div className="max-w-[1200px] mx-auto px-4 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <p className="font-bold text-white text-base">
            ألعاب جوخ — ألعاب تعليمية مصنوعة يدوياً بحب في مصر
          </p>
          {!user && (
            <a
              href="/admin/login"
              onClick={(e) => {
                e.preventDefault();
                navigate('/admin/login');
              }}
              className="block-btn block-btn-primary !min-h-[40px] !py-2 !px-4 text-sm"
            >
              دخول لوحة الإدارة
            </a>
          )}
        </div>
      </footer>

      <GameDetailModal
        game={activeGame}
        isOrdering={Boolean(activeGame && orderingGameId === activeGame.id)}
        lastWhatsappUrl={lastOrderBanner?.whatsappUrl ?? null}
        onClose={handleCloseModal}
        onOrder={(g) => void handleOrder(g)}
      />
    </main>
  );
}
