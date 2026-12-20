import React, { useState } from 'react';
import { AVATARS } from '../game/avatars';
import { getShopItemsForCategory, SHOP_CATEGORIES } from '../game/shop';
import { AvatarId, PlayerInventoryState, ShopCategory } from '../game/types';

interface ShopModalProps {
  open: boolean;
  selectedAvatar: AvatarId;
  inventory: PlayerInventoryState;
  onSelectAvatar: (avatar: AvatarId) => void;
  onBuy: (itemId: string) => { ok: boolean; reasonHe: string };
  onToggleEquip: (itemId: string) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  open,
  selectedAvatar,
  inventory,
  onSelectAvatar,
  onBuy,
  onToggleEquip,
  onClose,
}) => {
  const [category, setCategory] = useState<ShopCategory>('pet');
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);

  if (!open) return null;

  const isShoham = selectedAvatar === 'shoham';
  const isNova = selectedAvatar === 'nova';
  const items = getShopItemsForCategory(category, selectedAvatar);

  const handleBuy = (itemId: string) => {
    const res = onBuy(itemId);
    setNotice({ text: res.reasonHe, ok: res.ok });
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-3 sm:p-5"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-modal-title"
        data-testid="shop-modal"
        className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border-4 p-4 sm:p-6 shadow-2xl text-slate-900 flex flex-col gap-3.5 ${
          isShoham ? 'border-pink-400' : isNova ? 'border-orange-400' : 'border-sky-400'
        }`}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h2 id="shop-modal-title" className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              חֲנוּת בְּגָדִים וַאֲבִיזָרִים
            </h2>
            <p className={`text-xs sm:text-sm font-bold ${isShoham ? 'text-pink-700' : isNova ? 'text-orange-700' : 'text-sky-700'}`}>
              {isShoham
                ? 'מַלְבִּישִׁים אֶת שֹׁהַם · גִּזְרוֹת, צְבָעִים וּפְרִיטִים יִחוּדִיִּים'
                : isNova
                  ? 'מַלְבִּישִׁים אֶת נוֹבָה · צְבָעִים וַאֲבִיזָרִים לַגִּבּוֹר הָרָאשִׁי'
                  : 'מַלְבִּישִׁים אֶת עִילַאי · גִּזְרוֹת, צְבָעִים וּפְרִיטִים יִחוּדִיִּים'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Character Switcher */}
            <div
              className="flex items-center rounded-xl bg-slate-100 border border-slate-300 p-0.5"
              role="group"
              aria-label="בְּחִירַת דְּמוּת בַּחֲנוּת"
            >
              {AVATARS.map((av) => {
                const active = selectedAvatar === av.id;
                const activeClass =
                  av.id === 'shoham'
                    ? 'bg-pink-600 text-white shadow-sm'
                    : av.id === 'nova'
                      ? 'bg-orange-600 text-white shadow-sm'
                      : 'bg-sky-600 text-white shadow-sm';
                return (
                  <button
                    key={av.id}
                    type="button"
                    data-shop-avatar={av.id}
                    aria-pressed={active}
                    onClick={() => {
                      onSelectAvatar(av.id);
                      setNotice(null);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      active ? activeClass : 'text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {av.nameHe}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 rounded-xl bg-amber-100 border-2 border-amber-400 px-2.5 py-1">
              <span aria-hidden="true" className="text-base">🪙</span>
              <span
                data-testid="shop-coins"
                className="font-display text-lg sm:text-xl font-bold text-amber-950 tabular-nums"
              >
                {inventory.coins}
              </span>
            </div>

            <button
              type="button"
              data-testid="close-shop-btn"
              onClick={onClose}
              className="rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold text-sm px-3 py-1.5 cursor-pointer"
            >
              סְגֹר
            </button>
          </div>
        </div>

        {/* Category Tabs (8 categories) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
          {SHOP_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            const activeTabClass = isShoham
              ? 'bg-pink-600 text-white border-pink-800 shadow'
              : isNova
                ? 'bg-orange-600 text-white border-orange-800 shadow'
                : 'bg-sky-600 text-white border-sky-800 shadow';
            return (
              <button
                key={cat.id}
                type="button"
                data-shop-cat={cat.id}
                aria-pressed={active}
                onClick={() => setCategory(cat.id)}
                className={`rounded-xl py-2 px-2.5 font-display text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
                  active
                    ? activeTabClass
                    : 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200'
                }`}
              >
                {cat.labelHe}
              </button>
            );
          })}
        </div>

        {notice && (
          <div
            className={`rounded-xl px-4 py-2 text-sm font-bold text-center border ${
              notice.ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            {notice.text}
          </div>
        )}

        {/* Item Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {items.map((item) => {
            const owned = inventory.ownedIds.includes(item.id);
            const equipped = inventory.equipped[item.category] === item.id;
            const canAfford = inventory.coins >= item.price;
            const primaryCss = `#${item.primaryHex.toString(16).padStart(6, '0')}`;
            const secondaryCss = `#${item.secondaryHex.toString(16).padStart(6, '0')}`;

            return (
              <div
                key={item.id}
                data-shop-item={item.id}
                className={`flex flex-col justify-between rounded-2xl border-2 p-3.5 transition-shadow ${
                  equipped
                    ? 'bg-emerald-50 border-emerald-500 shadow-md'
                    : owned
                      ? isShoham
                        ? 'bg-pink-50 border-pink-300'
                        : isNova
                          ? 'bg-orange-50 border-orange-300'
                          : 'bg-sky-50 border-sky-300'
                      : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div>
                  <div
                    className="w-full h-20 rounded-xl mb-2.5 flex items-center justify-center border border-black/10 relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${primaryCss} 0%, ${secondaryCss} 100%)`,
                    }}
                  >
                    <span className="text-4xl drop-shadow" aria-hidden="true">
                      {item.badgeEmoji}
                    </span>
                    {equipped && (
                      <span className="absolute top-1.5 left-1.5 rounded-md bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5">
                        בְּשִׁמּוּשׁ
                      </span>
                    )}
                    {!equipped && item.exclusiveFor && (
                      <span
                        className={`absolute top-1.5 left-1.5 rounded-md text-white text-[10px] font-bold px-2 py-0.5 ${
                          item.exclusiveFor === 'shoham'
                            ? 'bg-pink-600'
                            : item.exclusiveFor === 'nova'
                              ? 'bg-orange-600'
                              : 'bg-sky-600'
                        }`}
                      >
                        {item.exclusiveFor === 'shoham'
                          ? 'יִחוּדִי לְשֹׁהַם'
                          : item.exclusiveFor === 'nova'
                            ? 'יִחוּדִי לְנוֹבָה'
                            : 'יִחוּדִי לְעִילַאי'}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between gap-1.5">
                    <h3 className="font-display text-lg font-bold text-slate-900 leading-tight">
                      {item.nameHe}
                    </h3>
                    {item.isTailored && !item.exclusiveFor && (
                      <span
                        className={`shrink-0 text-[10px] font-bold ${
                          isShoham ? 'text-pink-700' : isNova ? 'text-orange-700' : 'text-sky-700'
                        }`}
                      >
                        מֻתְאָם
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-slate-600 mt-1 leading-snug">
                    {item.descHe}
                  </p>
                </div>

                <div className="mt-3">
                  {owned ? (
                    <button
                      type="button"
                      data-testid={`equip-${item.id}`}
                      onClick={() => {
                        onToggleEquip(item.id);
                        setNotice(null);
                      }}
                      className={`w-full rounded-xl py-2 font-bold text-sm border-2 cursor-pointer transition-colors ${
                        equipped
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700'
                          : isShoham
                            ? 'bg-pink-500 hover:bg-pink-400 text-white border-pink-600'
                            : isNova
                              ? 'bg-orange-500 hover:bg-orange-400 text-white border-orange-600'
                              : 'bg-sky-500 hover:bg-sky-400 text-white border-sky-600'
                      }`}
                    >
                      {equipped ? 'מוּצְמָד · הָסֵר' : 'הַצְמֵד לַדְּמוּת'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-testid={`buy-${item.id}`}
                      disabled={!canAfford}
                      onClick={() => handleBuy(item.id)}
                      className={`w-full rounded-xl py-2 font-bold text-sm border-2 transition-colors ${
                        canAfford
                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-500 cursor-pointer'
                          : 'bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed'
                      }`}
                    >
                      קְנֵה ({item.price} 🪙)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
