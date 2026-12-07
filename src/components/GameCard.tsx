import { useState } from 'react';
import { Eye, Loader2, MessageCircle, Puzzle } from 'lucide-react';
import type { Game } from '../types';
import { AGE_GROUP_LABELS, LEVEL_LABELS, SKILL_LABELS } from '../types';

interface GameCardProps {
  game: Game;
  isOrdering: boolean;
  onViewDetails: (game: Game, triggerEl: HTMLElement | null) => void;
  onOrder: (game: Game) => void;
}

export function GameCard({ game, isOrdering, onViewDetails, onOrder }: GameCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="block-card block-card-interactive p-4 flex flex-col h-full">
      {/* 1. Image (4:3, 12px radius, light gray placeholder) */}
      <div className="aspect-[4/3] w-full rounded-[12px] overflow-hidden border-2 border-[#141414] bg-[#F3F3F3] mb-3.5 shrink-0">
        {imgFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#F3F3F3]">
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

      {/* 2. Age / Level chips */}
      <div className="flex flex-wrap items-center gap-2 mb-2.5">
        <span className="inline-flex items-center px-3 py-1 rounded-full border-2 border-[#141414] bg-[#FFD400] text-xs font-bold text-[#141414]">
          {AGE_GROUP_LABELS[game.ageGroup]}
        </span>
        <span className="inline-flex items-center px-3 py-1 rounded-full border-2 border-[#141414] bg-[#005AD2] text-xs font-bold text-white">
          {LEVEL_LABELS[game.level]}
        </span>
      </div>

      {/* 3. Title (H3) */}
      <h3 className="text-[18px] md:text-[22px] font-bold text-[#141414] leading-[1.4] mb-1.5">
        {game.name}
      </h3>

      {/* 4. Skill tags (clean text with typographic separators) */}
      <p className="text-[13px] font-semibold text-[#005AD2] mb-2 leading-relaxed">
        {game.skills.map((s) => SKILL_LABELS[s]).join(' · ')}
      </p>

      {/* 5. 2-line summary (clamped) */}
      <p className="text-base text-[#5A5A5A] line-clamp-2 mb-4 flex-1 leading-[1.6]">
        {game.summary}
      </p>

      {/* 6. Footer row: price badge + actions */}
      <div className="pt-3 border-t-2 border-[#F3F3F3] flex flex-col gap-3 mt-auto">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-[#5A5A5A]">السعر</span>
          <span className="inline-flex items-center px-3.5 py-1 rounded-full border-2 border-[#141414] bg-[#BD0000] text-white text-sm font-bold tabular-nums">
            <bdi>{game.price}</bdi>&nbsp;ج.م
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={(e) => onViewDetails(game, e.currentTarget)}
            className="block-btn block-btn-secondary !px-3 !py-2.5 text-sm whitespace-nowrap"
          >
            <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>عرض التفاصيل</span>
          </button>

          <button
            type="button"
            disabled={isOrdering}
            onClick={() => onOrder(game)}
            className="block-btn block-btn-primary !px-3 !py-2.5 text-sm whitespace-nowrap"
          >
            {isOrdering ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>اطلب الآن</span>
          </button>
        </div>
      </div>
    </article>
  );
}
