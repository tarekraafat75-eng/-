import { useEffect, useRef, useState } from 'react';
import { Check, Loader2, MessageCircle, Puzzle, X } from 'lucide-react';
import type { Game } from '../types';
import { AGE_GROUP_LABELS, LEVEL_LABELS, SKILL_LABELS } from '../types';

interface GameDetailModalProps {
  game: Game | null;
  isOrdering: boolean;
  lastWhatsappUrl: string | null;
  onClose: () => void;
  onOrder: (game: Game) => void;
}

export function GameDetailModal({
  game,
  isOrdering,
  lastWhatsappUrl,
  onClose,
  onOrder,
}: GameDetailModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [game?.id]);

  useEffect(() => {
    if (!game) return;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [game, onClose]);

  if (!game) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#141414]/60 p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-white border-2 border-[#141414] rounded-t-2xl sm:rounded-2xl shadow-[0_6px_0_#141414] w-full sm:max-w-[720px] max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b-2 border-[#141414] bg-[#FFD400] flex items-center justify-between gap-4 shrink-0">
          <h2
            id="game-detail-title"
            className="text-lg md:text-2xl font-extrabold text-[#141414] leading-snug"
          >
            {game.name}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="إغلاق التفاصيل"
            className="w-11 h-11 rounded-xl bg-white border-2 border-[#141414] flex items-center justify-center text-[#141414] hover:bg-[#F3F3F3] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 md:p-6 overflow-y-auto flex-1 space-y-6">
          {/* Image & Summary Split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            <div className="aspect-[4/3] w-full rounded-[12px] overflow-hidden border-2 border-[#141414] bg-[#F3F3F3]">
              {imgFailed ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                  <Puzzle className="w-10 h-10 text-[#141414] mb-2" aria-hidden="true" />
                  <span className="text-sm font-bold text-[#141414]">{game.name}</span>
                </div>
              ) : (
                <img
                  src={game.imageUrl}
                  alt={game.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full border-2 border-[#141414] bg-[#FFD400] text-sm font-bold text-[#141414]">
                  الفئة: {AGE_GROUP_LABELS[game.ageGroup]}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full border-2 border-[#141414] bg-[#005AD2] text-sm font-bold text-white">
                  المستوى: {LEVEL_LABELS[game.level]}
                </span>
              </div>

              <p className="text-base text-[#141414] leading-[1.7]">{game.summary}</p>

              <div>
                <h3 className="text-sm font-bold text-[#5A5A5A] mb-2">
                  المهارات التي تنميها اللعبة
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {game.skills.map((skill) => (
                    <li
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 border-[#141414] bg-white text-sm font-semibold text-[#141414]"
                    >
                      <Check className="w-4 h-4 text-[#005AD2]" aria-hidden="true" />
                      <span>{SKILL_LABELS[skill]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Numbered Steps / Tasks */}
          <div className="pt-4 border-t-2 border-[#F3F3F3]">
            <h3 className="text-lg font-bold text-[#141414] mb-3">خطوات ومهام النشاط</h3>
            <ol className="space-y-3">
              {game.steps.map((step) => (
                <li
                  key={step.stepNumber}
                  className="flex items-start gap-3 p-3.5 rounded-xl border-2 border-[#141414] bg-[#F3F3F3]"
                >
                  <span className="w-8 h-8 rounded-full bg-[#005AD2] text-white border-2 border-[#141414] flex items-center justify-center font-extrabold text-sm shrink-0 tabular-nums">
                    {step.stepNumber}
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-base font-bold text-[#141414] mb-0.5">{step.title}</h4>
                    <p className="text-sm md:text-base text-[#5A5A5A] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {lastWhatsappUrl && (
            <div className="p-4 rounded-xl border-2 border-[#141414] bg-[#F3F3F3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm font-bold text-[#141414]">
                تم تسجيل طلبك بنجاح! اضغط لفتح محادثة واتساب إذا لم تفتح تلقائياً:
              </p>
              <a
                href={lastWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block-btn block-btn-secondary !min-h-[44px] !py-2 !px-4 text-sm whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>فتح واتساب الآن</span>
              </a>
            </div>
          )}
        </div>

        {/* Sticky Order Footer (visible without scrolling on mobile) */}
        <div className="px-5 py-3.5 border-t-2 border-[#141414] bg-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-[#5A5A5A]">السعر الإجمالي</span>
            <span className="inline-flex items-center px-3.5 py-1 rounded-full border-2 border-[#141414] bg-[#BD0000] text-white text-base font-bold tabular-nums mt-0.5">
              <bdi>{game.price}</bdi>&nbsp;ج.م
            </span>
          </div>

          <button
            type="button"
            disabled={isOrdering}
            onClick={() => onOrder(game)}
            className="block-btn block-btn-primary flex-1 sm:flex-initial sm:min-w-[220px]"
          >
            {isOrdering ? (
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            ) : (
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
            )}
            <span>اطلب الآن عبر واتساب</span>
          </button>
        </div>
      </div>
    </div>
  );
}
