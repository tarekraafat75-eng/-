import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Edit3,
  Loader2,
  Plus,
  Puzzle,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApiError, api } from '../lib/api';
import type { AgeGroup, Game, GameLevel, GameStep, SkillKey } from '../types';
import {
  AGE_GROUP_LABELS,
  LEVEL_LABELS,
  PRESET_GAME_IMAGES,
  SKILL_LABELS,
} from '../types';

const AGE_GROUPS: AgeGroup[] = ['children', 'teens', 'youth', 'adults'];
const LEVELS: GameLevel[] = ['beginner', 'intermediate', 'advanced'];
const SKILLS: SkillKey[] = [
  'fine_motor',
  'focus',
  'creativity',
  'patience',
  'problem_solving',
];

interface GameFormState {
  name: string;
  imageUrl: string;
  ageGroup: AgeGroup;
  level: GameLevel;
  skills: SkillKey[];
  summary: string;
  price: string;
  steps: { title: string; description: string }[];
}

function emptyFormState(): GameFormState {
  return {
    name: '',
    imageUrl: PRESET_GAME_IMAGES[0]!.url,
    ageGroup: 'children',
    level: 'beginner',
    skills: ['fine_motor'],
    summary: '',
    price: '',
    steps: [{ title: '', description: '' }],
  };
}

function gameToFormState(game: Game): GameFormState {
  return {
    name: game.name,
    imageUrl: game.imageUrl,
    ageGroup: game.ageGroup,
    level: game.level,
    skills: [...game.skills],
    summary: game.summary,
    price: String(game.price),
    steps:
      game.steps.length > 0
        ? game.steps.map((s) => ({ title: s.title, description: s.description }))
        : [{ title: '', description: '' }],
  };
}

export function AdminDashboardPage() {
  const { showToast } = useApp();

  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingGameId, setEditingGameId] = useState<string | null>(null);
  const [formState, setFormState] = useState<GameFormState>(emptyFormState);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Game | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchGames = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await api.adminGetGames();
      setGames(data.games);
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : 'تعذر تحميل قائمة الألعاب');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchGames();
  }, [fetchGames]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (deleteTarget && !deleting) setDeleteTarget(null);
        else if (formModalOpen && !saving) setFormModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deleteTarget, deleting, formModalOpen, saving]);

  const openCreateForm = () => {
    setEditingGameId(null);
    setFormState(emptyFormState());
    setFieldErrors({});
    setFormModalOpen(true);
  };

  const openEditForm = (game: Game) => {
    setEditingGameId(game.id);
    setFormState(gameToFormState(game));
    setFieldErrors({});
    setFormModalOpen(true);
  };

  const toggleSkill = (skill: SkillKey) => {
    setFormState((prev) => {
      const exists = prev.skills.includes(skill);
      return {
        ...prev,
        skills: exists ? prev.skills.filter((s) => s !== skill) : [...prev.skills, skill],
      };
    });
  };

  const updateStep = (idx: number, field: 'title' | 'description', value: string) => {
    setFormState((prev) => {
      const next = [...prev.steps];
      next[idx] = { ...next[idx]!, [field]: value };
      return { ...prev, steps: next };
    });
  };

  const addStep = () => {
    setFormState((prev) => ({
      ...prev,
      steps: [...prev.steps, { title: '', description: '' }],
    }));
  };

  const removeStep = (idx: number) => {
    setFormState((prev) => {
      if (prev.steps.length <= 1) return prev;
      return { ...prev, steps: prev.steps.filter((_, i) => i !== idx) };
    });
  };

  const validateForm = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (formState.name.trim().length < 2) {
      errs.name = 'اسم اللعبة مطلوب (حرفان على الأقل)';
    }
    if (!formState.imageUrl.trim()) {
      errs.imageUrl = 'يرجى اختيار صورة أو إدخال رابط صورة صالح';
    }
    const numPrice = Number(formState.price);
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      errs.price = 'يجب أن يكون السعر رقماً موجباً أكبر من صفر';
    }
    if (formState.skills.length === 0) {
      errs.skills = 'يرجى اختيار مهارة واحدة على الأقل';
    }
    if (formState.summary.trim().length < 10) {
      errs.summary = 'يرجى كتابة وصف مختصر للعبة (10 أحرف على الأقل)';
    }
    const validSteps = formState.steps.filter(
      (s) => s.title.trim().length > 0 && s.description.trim().length > 0
    );
    if (validSteps.length === 0) {
      errs.steps = 'يرجى إدخال خطوة واحدة على الأقل بعنوان ووصف واضح';
    }
    return errs;
  };

  const handleSaveGame = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateForm();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      return;
    }

    const stepsPayload: GameStep[] = formState.steps
      .filter((s) => s.title.trim().length > 0 && s.description.trim().length > 0)
      .map((s, idx) => ({
        stepNumber: idx + 1,
        title: s.title.trim(),
        description: s.description.trim(),
      }));

    const payload = {
      name: formState.name.trim(),
      imageUrl: formState.imageUrl.trim(),
      ageGroup: formState.ageGroup,
      level: formState.level,
      skills: formState.skills,
      summary: formState.summary.trim(),
      price: Number(formState.price),
      steps: stepsPayload,
    };

    setSaving(true);
    try {
      if (editingGameId) {
        const res = await api.adminUpdateGame(editingGameId, payload);
        setGames((prev) => prev.map((g) => (g.id === editingGameId ? res.game : g)));
        showToast('success', 'تم تحديث بيانات اللعبة بنجاح');
      } else {
        const res = await api.adminCreateGame(payload);
        setGames((prev) => [res.game, ...prev]);
        showToast('success', 'تمت إضافة اللعبة الجديدة بنجاح');
      }
      setFormModalOpen(false);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
        showToast('error', err.message);
      } else {
        showToast('error', 'تعذر حفظ اللعبة، يرجى المحاولة مرة أخرى');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.adminDeleteGame(deleteTarget.id);
      setGames((prev) => prev.filter((g) => g.id !== deleteTarget.id));
      showToast('success', `تم حذف لعبة "${deleteTarget.name}" بنجاح`);
      setDeleteTarget(null);
    } catch (err) {
      showToast('error', err instanceof ApiError ? err.message : 'تعذر حذف اللعبة');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="py-10 md:py-14 px-4 md:px-8 bg-[#005AD2] min-h-[calc(100vh-100px)]">
      <div className="max-w-[1200px] mx-auto space-y-8">
        {/* Admin Top Banner — Yellow with contrasting Red button */}
        <div className="block-card p-6 md:p-8 bg-[#FFD400] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl md:text-4xl font-extrabold text-[#141414]">
              إدارة كتالوج الألعاب
            </h1>
            <p className="text-base font-bold text-[#141414]">
              أضف ألعاب الجوخ وعدّل أسعارها وتفاصيلها لتظهر مباشرة للعملاء.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateForm}
            className="block-btn block-btn-destructive whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            <span>إضافة لعبة جديدة</span>
          </button>
        </div>

        {/* Games List */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="block-card p-4 h-64 bg-[#F3F3F3] animate-pulse" />
            ))}
          </div>
        ) : loadError ? (
          <div className="block-card p-8 text-center space-y-4">
            <p className="font-bold text-[#BD0000]">{loadError}</p>
            <button
              type="button"
              onClick={() => void fetchGames()}
              className="block-btn block-btn-primary"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : games.length === 0 ? (
          <div className="block-card p-10 text-center max-w-lg mx-auto space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl border-2 border-[#141414] bg-[#F3F3F3] flex items-center justify-center">
              <Puzzle className="w-7 h-7 text-[#141414]" aria-hidden="true" />
            </div>
            <p className="text-lg font-bold text-[#141414]">
              لا توجد ألعاب في الكتالوج حالياً.
            </p>
            <button
              type="button"
              onClick={openCreateForm}
              className="block-btn block-btn-primary"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
              <span>إضافة أول لعبة</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {games.map((game) => (
              <article key={game.id} className="block-card p-4 flex flex-col gap-4 bg-white">
                <div className="flex items-start gap-3.5">
                  <img
                    src={game.imageUrl}
                    alt={game.name}
                    referrerPolicy="no-referrer"
                    className="w-24 h-20 rounded-xl border-2 border-[#141414] object-cover bg-[#F3F3F3] shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <h2 className="text-lg font-bold text-[#141414] leading-snug">
                      {game.name}
                    </h2>
                    <p className="text-xs font-semibold text-[#5A5A5A]">
                      {AGE_GROUP_LABELS[game.ageGroup]} · {LEVEL_LABELS[game.level]}
                    </p>
                    <span className="inline-flex items-center px-3 py-0.5 rounded-full border-2 border-[#141414] bg-[#BD0000] text-white text-xs font-bold tabular-nums">
                      <bdi>{game.price}</bdi>&nbsp;ج.م
                    </span>
                  </div>
                </div>

                <p className="text-sm text-[#5A5A5A] line-clamp-2 flex-1">{game.summary}</p>

                <div className="text-xs font-semibold text-[#005AD2]">
                  {game.skills.map((s) => SKILL_LABELS[s]).join(' · ')}
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-3 border-t-2 border-[#F3F3F3]">
                  <button
                    type="button"
                    onClick={() => openEditForm(game)}
                    className="block-btn block-btn-secondary !min-h-[44px] !py-2 !px-3 text-sm"
                  >
                    <Edit3 className="w-4 h-4" aria-hidden="true" />
                    <span>تعديل</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(game)}
                    className="block-btn block-btn-destructive !min-h-[44px] !py-2 !px-3 text-sm"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>حذف</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Game Modal */}
      {formModalOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#141414]/60 p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-form-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) setFormModalOpen(false);
          }}
        >
          <div className="bg-white border-2 border-[#141414] rounded-t-2xl sm:rounded-2xl shadow-[0_6px_0_#141414] w-full sm:max-w-[720px] max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b-2 border-[#141414] bg-[#FFD400] flex items-center justify-between gap-4 shrink-0">
              <h2 id="admin-form-title" className="text-xl font-extrabold text-[#141414]">
                {editingGameId ? 'تعديل بيانات اللعبة' : 'إضافة لعبة جديدة'}
              </h2>
              <button
                type="button"
                disabled={saving}
                onClick={() => setFormModalOpen(false)}
                aria-label="إغلاق النافذة"
                className="w-10 h-10 rounded-xl bg-white border-2 border-[#141414] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleSaveGame(e)}
              noValidate
              className="p-5 md:p-6 overflow-y-auto flex-1 space-y-5"
            >
              {/* Name & Price */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="game-name" className="block text-sm font-bold text-[#141414] mb-1.5">
                    اسم اللعبة
                  </label>
                  <input
                    id="game-name"
                    type="text"
                    value={formState.name}
                    onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
                    className={`block-input ${fieldErrors.name ? 'is-error' : ''}`}
                    placeholder="مثال: طقم خياطة دمية الأرنب"
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-sm font-semibold text-[#BD0000] flex items-center gap-1">
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{fieldErrors.name}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="game-price" className="block text-sm font-bold text-[#141414] mb-1.5">
                    السعر (ج.م)
                  </label>
                  <input
                    id="game-price"
                    type="number"
                    min="1"
                    step="1"
                    value={formState.price}
                    onChange={(e) => setFormState((p) => ({ ...p, price: e.target.value }))}
                    className={`block-input tabular-nums ${fieldErrors.price ? 'is-error' : ''}`}
                    placeholder="150"
                    dir="ltr"
                  />
                  {fieldErrors.price && (
                    <p className="mt-1 text-sm font-semibold text-[#BD0000] flex items-center gap-1">
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{fieldErrors.price}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Image Picker & URL */}
              <div className="space-y-2.5">
                <label htmlFor="game-image" className="block text-sm font-bold text-[#141414]">
                  صورة اللعبة (اختر من المعرض أو أدخل رابطاً)
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {PRESET_GAME_IMAGES.map((img) => {
                    const selected = formState.imageUrl === img.url;
                    return (
                      <button
                        key={img.url}
                        type="button"
                        onClick={() => setFormState((p) => ({ ...p, imageUrl: img.url }))}
                        title={img.label}
                        className={`rounded-xl overflow-hidden border-2 aspect-[4/3] cursor-pointer ${
                          selected
                            ? 'border-[#005AD2] ring-2 ring-[#005AD2]'
                            : 'border-[#141414]'
                        }`}
                      >
                        <img
                          src={img.url}
                          alt={img.label}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
                <input
                  id="game-image"
                  type="text"
                  value={formState.imageUrl}
                  onChange={(e) => setFormState((p) => ({ ...p, imageUrl: e.target.value }))}
                  className={`block-input ${fieldErrors.imageUrl ? 'is-error' : ''}`}
                  dir="ltr"
                />
                {fieldErrors.imageUrl && (
                  <p className="mt-1 text-sm font-semibold text-[#BD0000] flex items-center gap-1">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{fieldErrors.imageUrl}</span>
                  </p>
                )}
              </div>

              {/* Age & Level */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="game-age" className="block text-sm font-bold text-[#141414] mb-1.5">
                    الفئة العمرية
                  </label>
                  <select
                    id="game-age"
                    value={formState.ageGroup}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, ageGroup: e.target.value as AgeGroup }))
                    }
                    className="block-input"
                  >
                    {AGE_GROUPS.map((age) => (
                      <option key={age} value={age}>
                        {AGE_GROUP_LABELS[age]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="game-level" className="block text-sm font-bold text-[#141414] mb-1.5">
                    مستوى الصعوبة
                  </label>
                  <select
                    id="game-level"
                    value={formState.level}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, level: e.target.value as GameLevel }))
                    }
                    className="block-input"
                  >
                    {LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {LEVEL_LABELS[lvl]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Skills */}
              <div>
                <span className="block text-sm font-bold text-[#141414] mb-2">
                  المهارات المستهدفة
                </span>
                <div className="flex flex-wrap gap-2">
                  {SKILLS.map((skill) => {
                    const selected = formState.skills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleSkill(skill)}
                        className={`block-chip ${selected ? 'is-selected' : ''}`}
                      >
                        {selected && <Check className="w-4 h-4" aria-hidden="true" />}
                        <span>{SKILL_LABELS[skill]}</span>
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.skills && (
                  <p className="mt-1.5 text-sm font-semibold text-[#BD0000] flex items-center gap-1">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{fieldErrors.skills}</span>
                  </p>
                )}
              </div>

              {/* Summary */}
              <div>
                <label
                  htmlFor="game-summary"
                  className="block text-sm font-bold text-[#141414] mb-1.5"
                >
                  ملخص اللعبة
                </label>
                <textarea
                  id="game-summary"
                  rows={2}
                  value={formState.summary}
                  onChange={(e) => setFormState((p) => ({ ...p, summary: e.target.value }))}
                  className={`block-input !h-auto py-2.5 ${fieldErrors.summary ? 'is-error' : ''}`}
                  placeholder="وصف مختصر يوضح فكرة النشاط والفائدة التربوية..."
                />
                {fieldErrors.summary && (
                  <p className="mt-1 text-sm font-semibold text-[#BD0000] flex items-center gap-1">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{fieldErrors.summary}</span>
                  </p>
                )}
              </div>

              {/* Steps */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#141414]">خطوات ومهام النشاط</span>
                  <button
                    type="button"
                    onClick={addStep}
                    className="inline-flex items-center gap-1 text-sm font-bold text-[#005AD2] hover:underline cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>إضافة خطوة</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {formState.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border-2 border-[#141414] bg-[#F3F3F3] space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-[#141414]">
                          الخطوة {idx + 1}
                        </span>
                        {formState.steps.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeStep(idx)}
                            className="text-xs font-bold text-[#BD0000] hover:underline cursor-pointer"
                          >
                            إزالة
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => updateStep(idx, 'title', e.target.value)}
                        className="block-input !min-h-[42px]"
                        placeholder="عنوان الخطوة"
                      />
                      <input
                        type="text"
                        value={step.description}
                        onChange={(e) => updateStep(idx, 'description', e.target.value)}
                        className="block-input !min-h-[42px]"
                        placeholder="شرح مختصر لما يقوم به الطفل في هذه الخطوة"
                      />
                    </div>
                  ))}
                </div>
                {fieldErrors.steps && (
                  <p className="text-sm font-semibold text-[#BD0000] flex items-center gap-1">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{fieldErrors.steps}</span>
                  </p>
                )}
              </div>

              <div className="pt-3 border-t-2 border-[#F3F3F3] flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setFormModalOpen(false)}
                  className="block-btn block-btn-outline"
                >
                  إلغاء
                </button>
                <button type="submit" disabled={saving} className="block-btn block-btn-primary">
                  {saving ? (
                    <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Check className="w-5 h-5" aria-hidden="true" />
                  )}
                  <span>حفظ اللعبة</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141414]/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) setDeleteTarget(null);
          }}
        >
          <div className="block-card bg-white max-w-[440px] w-full p-6 space-y-5">
            <div className="flex items-start gap-3">
              <span className="w-11 h-11 rounded-xl border-2 border-[#141414] bg-[#BD0000] text-white flex items-center justify-center shrink-0">
                <AlertCircle className="w-6 h-6" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h2 id="delete-dialog-title" className="text-xl font-extrabold text-[#141414]">
                  تأكيد حذف اللعبة
                </h2>
                <p className="text-base text-[#5A5A5A]">
                  هل أنت متأكد من حذف لعبة &laquo;{deleteTarget.name}&raquo;؟ سيتم إزالتها من
                  واجهة العملاء فوراً.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="block-btn block-btn-outline"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="block-btn block-btn-destructive"
              >
                {deleting ? (
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="w-5 h-5" aria-hidden="true" />
                )}
                <span>تأكيد الحذف</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
