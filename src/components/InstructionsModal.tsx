import React, { useEffect, useState } from 'react';
import { DIFFICULTY_META } from '../game/levels';
import { DifficultyId, GameMode } from '../game/types';

export type GuideTabId = 'overview' | 'easy' | 'medium' | 'hard' | 'open_world';

interface InstructionsModalProps {
  open: boolean;
  initialMode: GameMode;
  initialDifficulty: DifficultyId;
  onClose: () => void;
}

const GUIDE_TABS: Array<{ id: GuideTabId; labelHe: string }> = [
  { id: 'overview', labelHe: 'מַטָּרָה וּמַקָּשִׁים' },
  { id: 'easy', labelHe: 'רָמָה קַלָּה' },
  { id: 'medium', labelHe: 'רָמָה בֵּינוֹנִית' },
  { id: 'hard', labelHe: 'רָמָה קָשָׁה' },
  { id: 'open_world', labelHe: 'עוֹלָם פָּתוּחַ' },
];

function resolveInitialTab(mode: GameMode, difficulty: DifficultyId): GuideTabId {
  if (mode === 'open_world') return 'open_world';
  return difficulty;
}

export const InstructionsModal: React.FC<InstructionsModalProps> = ({
  open,
  initialMode,
  initialDifficulty,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<GuideTabId>(() =>
    resolveInitialTab(initialMode, initialDifficulty)
  );

  useEffect(() => {
    if (open) {
      setActiveTab(resolveInitialTab(initialMode, initialDifficulty));
    }
  }, [open, initialMode, initialDifficulty]);

  if (!open) return null;

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-3 sm:p-5"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="instructions-modal-title"
        data-testid="instructions-modal"
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border-4 border-sky-400 p-5 sm:p-6 shadow-2xl text-slate-900 flex flex-col gap-5"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2
              id="instructions-modal-title"
              className="font-display text-2xl sm:text-3xl font-bold text-slate-900"
            >
              אֵיךְ מְשַׂחֲקִים? מַדְרִיךְ הַמִּשְׂחָק
            </h2>
            <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
              מַטְּרַת הַמִּשְׂחָק, מַקְּשֵׁי הַתְּנוּעָה וְכָל מָה שֶׁצָּרִיךְ לָדַעַת לְכָל רָמַת קֹשִׁי
            </p>
          </div>

          <button
            type="button"
            data-testid="close-instructions-btn"
            onClick={onClose}
            className="shrink-0 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold text-sm px-4 py-2.5 cursor-pointer"
          >
            סְגֹר
          </button>
        </div>

        {/* Segmented Level / Topic Tabs */}
        <div
          role="tablist"
          aria-label="בְּחִירַת נוֹשֵׂא אוֹ רָמַת קֹשִׁי"
          className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 bg-slate-100 p-1.5 rounded-2xl"
        >
          {GUIDE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-guide-tab={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl py-2 px-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-200/80 hover:text-slate-950'
                }`}
              >
                {tab.labelHe}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Overview, Goal & Controls */}
        {activeTab === 'overview' && (
          <div className="flex flex-col gap-5" data-testid="guide-panel-overview">
            <section className="flex flex-col gap-2">
              <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                1. מָה מַטְּרַת הַמִּשְׂחָק?
              </h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                <strong>בְּמַצַּב מַסְלוּל מְשִׂימוֹת:</strong> לְהַגִּיעַ מֵהַבַּיִת אֶל שַׁעַר בֵּית הַסֵּפֶר בְּבִטְחָה! בַּדֶּרֶךְ אוֹסְפִים כּוֹכְבֵי זָהָב וּמַטְבְּעוֹת, עוֹצְרִים בְּתַמְרוּרִים כְּדֵי לַעֲנוֹת עַל שְׁאֵלוֹת זְהִירוּת בַּדְּרָכִים, וְחוֹצִים כְּבִישִׁים רַק בְּאוֹר יָרֹק בְּלִי לְאַבֵּד אֶת מָגִנֵּי הַבְּטִיחוּת.
              </p>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                <strong>בְּמַצַּב עוֹלָם פָּתוּחַ חָפְשִׁי:</strong> לְסַיֵּר בְּ־6 אֲזוֹרֵי הַשְּׁכוּנָה, לְהַשְׁלִים מְשִׂימוֹת יוֹמִיּוֹת, מִשְׁמְרוֹת זֶה״ב, עֶזְרָה לַשְּׁכֵנִים וּשְׁלִיחֻיּוֹת, לִרְכֹּב עִם קַסְדָּה עַל אוֹפַנַּיִם אוֹ קוֹרְקִינֶט וְלִמְצֹא אֶת 12 כּוֹכְבֵי הַזָּהָב הַנִּסְתָּרִים.
              </p>
            </section>

            <hr className="border-slate-200" />

            <section className="flex flex-col gap-2.5">
              <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                2. אֵיךְ זָזִים וּמְבַצְּעִים פְּעֻלּוֹת?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-slate-800">
                <div className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-900">תְּנוּעָה וַהֲלִיכָה</span>
                  <span className="font-mono text-xs font-bold text-sky-800">חִצִּים אוֹ WASD</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-900">מַבָּט, הַצָּצָה וּפְעֻלָּה</span>
                  <span className="font-mono text-xs font-bold text-sky-800">רווח (Space) אוֹ E</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-900">קְפִיצָה</span>
                  <span className="font-mono text-xs font-bold text-sky-800">J</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-900">אוֹפַנַּיִם / קוֹרְקִינֶט</span>
                  <span className="font-mono text-xs font-bold text-sky-800">B (בעולם הפתוח)</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-900">חֲבִישַׁת וּרְכִיסַת קַסְדָּה</span>
                  <span className="font-mono text-xs font-bold text-sky-800">H (בעולם הפתוח)</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-900">סִבּוּב מַצְלֵמָה</span>
                  <span className="font-mono text-xs font-bold text-sky-800">Q / C אוֹ גְּרִירָה</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-900">בְּחִירָה בְּתַמְרוּר</span>
                  <span className="font-mono text-xs font-bold text-sky-800">לְחִיצָה אוֹ 1 / 2 / 3</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-900">הַשְׁהָיָה / הַתְחָלָה / שֶׁקֶט</span>
                  <span className="font-mono text-xs font-bold text-sky-800">P · R · M</span>
                </div>
              </div>
              <p className="text-xs text-slate-600">
                בְּמַסַּךְ מַגָּע (נַיָּד אוֹ טָאבְּלֶט): הִשְׁתַּמְּשׁוּ בְּחִצֵּי הַכִּוּוּן בְּצַד שְׂמֹאל וּבְכַפְתּוֹר הַפְּעֻלָּה הַצָּהֹב בְּצַד יָמִין.
              </p>
            </section>

            <hr className="border-slate-200" />

            <section className="flex flex-col gap-2">
              <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                3. חֻקֵּי הַבְּטִיחוּת שֶׁמַּזְכִּים בִּנְקֻדּוֹת
              </h3>
              <ul className="list-disc pr-5 flex flex-col gap-1.5 text-sm text-slate-700 leading-relaxed">
                <li>
                  <strong>הֲלִיכָה עַל הַמִּדְרָכָה:</strong> יְרִידָה לַכְּבִישׁ שֶׁלֹּא בְּמַעֲבַר חֲצִיָּה מְסֻכֶּנֶת וּמוֹרִידָה מָגֵן בְּטִיחוּת וְנִקּוּד.
                </li>
                <li>
                  <strong>עֲצִירָה וּמַבָּט לַצְּדָדִים:</strong> לִפְנֵי כָּל חֲצִיָּה לַחֲצוּ <code className="font-mono font-bold text-sky-800">רווח</code> כְּדֵי לְהִסְתַּכֵּל יָמִינָה וּשְׂמֹאלָה, וְחַכּוּ לְאוֹר <strong>יָרֹק קָבוּעַ</strong> (לֹא אָדֹם וְלֹא יָרֹק מְהַבְהֵב!).
                </li>
                <li>
                  <strong>הַצָּצָה מֵעֵבֶר לְרֶכֶב חוֹנֶה:</strong> כְּשֶׁוָּאן אוֹ רֶכֶב חוֹנֶה חוֹסֵם אֶת הָרְאִיָּה, עִצְרוּ בַּקָּצֶה וְלַחֲצוּ <code className="font-mono font-bold text-sky-800">רווח</code> לַהֲצָצָה זְהִירָה.
                </li>
                <li>
                  <strong>אֵפוֹד זוֹהֵר וּמִשְׁמֶרֶת זֶה״ב:</strong> אִסְפוּ אֶת הָאֵפוֹד הַזּוֹהֵר בַּדֶּרֶךְ לְקַבָּלַת בּוֹנוּס בְּגֶשֶׁם וּבִשְׁקִיעָה, וְעִזְרוּ בְּמִשְׁמֶרֶת הַזֶּה״ב בְּשַׁעַר בֵּית הַסֵּפֶר.
                </li>
              </ul>
            </section>
          </div>
        )}

        {/* TAB 2: Easy Difficulty */}
        {activeTab === 'easy' && (
          <div className="flex flex-col gap-4" data-testid="guide-panel-easy">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-emerald-700">
                רָמָה קַלָּה — מַסְלוּל מֶרְכַּז הַשְּׁכוּנָה ({DIFFICULTY_META.easy.gradesHe})
              </h3>
              <span className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
                אֹרֶךְ ~102 מ׳ · 4 מָגִנֵּי בְּטִיחוּת · 3 אֲזוֹרֵי חֵקֶר וּמַפַּת נִוּוּט
              </span>
            </div>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              מַסְלוּל נֹחַ דֶּרֶךְ מֶרְכַּז הַשְּׁכוּנָה — עִם אֲזוֹרֵי חֵקֶר מֻרְחָבִים בְּצִדֵּי הַמַּסְלוּל (גִּנַּת שַׁעֲשׁוּעִים, טַיֶּלֶת הַדָּרוֹם וַחֲצַר בֵּית הַסֵּפֶר), שְׁלִיחוּת מַחְבֶּרֶת וּשְׁכֵנִים לְסִיּוּעַ.
            </p>

            <hr className="border-slate-200" />

            <div className="flex flex-col gap-2">
              <h4 className="font-display text-base sm:text-lg font-bold text-slate-900">
                מָה מְאַפְיֵן אֶת הַמַּסְלוּל הַקַּל?
              </h4>
              <ul className="list-disc pr-5 flex flex-col gap-1.5 text-sm text-slate-700 leading-relaxed">
                <li><strong>4 מָגִנֵּי בְּטִיחוּת וְ3 מַעֲבָרִים:</strong> תְּנוּעָה אִטִּית וְזְמַן יָרֹק אָרֹק כְּדֵי לַחֲצוֹת בְּשַׁלְוָה.</li>
                <li><strong>חֵקֶר צְדָדִי וּמְשִׂימוֹת מִשְׁנֶה:</strong> 3 כּוֹכָבִים נִסְתָּרִים בַּפִּנּוֹת הַיְּרֻקּוֹת, 2 שְׁכֵנִים לִלְוָיָה בַּחֲצִיָּה וּשְׁלִיחוּת לְבֵית הַסֵּפֶר.</li>
                <li><strong>שְׁכוּנָה חַיָּה וְנִוּוּט:</strong> כַּרְזוֹת בְּטִיחוּת, סַפְסָלִים, הוֹלְכֵי רֶגֶל וּמִנִי־מַפָּה בַּפִּנָּה עִם סִמּוּן כּוֹכָבִים וּמְשִׂימוֹת.</li>
              </ul>
            </div>

            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-950 leading-relaxed">
              <strong>עֵצָה לְהַצְלָחָה:</strong> חַפְּשׂוּ אֶת סִמּוּנֵי הַכּוֹכָבִים הַצְּהֻבִּים וְהַשְּׁכֵנִים הַכְּחֻלִּים בַּמִּינִי־מַפָּה, וְתָמִיד לַחֲצוּ <code className="font-mono font-bold">רווח</code> לְמַבָּט לִפְנֵי שֶׁחוֹצִים.
            </div>
          </div>
        )}

        {/* TAB 3: Medium Difficulty */}
        {activeTab === 'medium' && (
          <div className="flex flex-col gap-4" data-testid="guide-panel-medium">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-amber-700">
                רָמָה בֵּינוֹנִית — מַסְלוּל הַפַּארְק וְהַכִּכָּר ({DIFFICULTY_META.medium.gradesHe})
              </h3>
              <span className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
                אֹרֶךְ ~150 מ׳ · תַּחֲנַת אוֹטוֹבּוּס פְּעִילָה · 4 כּוֹכָבִים נִסְתָּרִים
              </span>
            </div>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              מַסְלוּל אָרֹךְ יוֹתֵר דֶּרֶךְ הַפַּארְק הַמַּעֲרָבִי הַמֻּרְחָב, גִּנַּת הַשַּׁעֲשׁוּעִים, הַגָּזִיבּוֹ, הַסִּפְרִיָּה וְהַכִּכָּר הָעִירוֹנִית עַד לְבֵית הַסֵּפֶר.
            </p>

            <hr className="border-slate-200" />

            <div className="flex flex-col gap-2">
              <h4 className="font-display text-base sm:text-lg font-bold text-slate-900">
                מָה חָדָשׁ בַּמַּסְלוּל הַבֵּינוֹנִי?
              </h4>
              <ul className="list-disc pr-5 flex flex-col gap-1.5 text-sm text-slate-700 leading-relaxed">
                <li><strong>תַּחֲנַת אוֹטוֹבּוּס פְּעִילָה בַּפַּארְק:</strong> כְּשֶׁאוֹטוֹבּוּס נִכְנָס אוֹ עוֹצֵר, עוֹמְדִים מֵאֲחוֹרֵי הַפַּס הַצָּהֹב כְּדֵי לִזְכּוֹת בְּבוֹנוּס.</li>
                <li><strong>2 מְשִׂימוֹת מִשְׁנֶה וְ4 כּוֹכָבִים נִסְתָּרִים:</strong> הֲבָאַת סֵפֶר מֵהַסִּפְרִיָּה, לִוּוּי כַּלְבְּלַב אֶל הַגָּזִיבּוֹ, וְסִיּוּעַ לִשְׁכֵנִים בַּחֲצִיָּה.</li>
                <li><strong>שְׁבִיל אוֹפַנַּיִם בַּפַּארְק וְהַצָּצָה לְיַד וָאן:</strong> רוֹכְבִים בַּשְּׁבִיל הַכָּחֹל, יוֹרְדִים לִפְנֵי הַכְּבִישׁ וּמְצִיצִים מֵעֵבֶר לַוָּאן הַחוֹנֶה.</li>
                <li><strong>מַפַּת נִוּוּט חַיָּה בַּפִּנָּה:</strong> מַרְאָה אֶת קַו הַמַּסְלוּל א׳ → ב׳, כּוֹכָבִים נִסְתָּרִים, שְׁכֵנִים וְיַעֲדֵי שְׁלִיחוּת.</li>
              </ul>
            </div>

            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950 leading-relaxed">
              <strong>עֵצָה לְהַצְלָחָה:</strong> עִקְבוּ אַחֲרֵי קַו הַמַּסְלוּל הַזָּהֹב וְסִמּוּנֵי הַשְּׁלִיחוּת בַּמִּינִי־מַפָּה, וְשִׂימוּ לֵב לְכַרְזַת הַבְּטִיחוּת לְיַד תַּחֲנַת הָאוֹטוֹבּוּס.
            </div>
          </div>
        )}

        {/* TAB 4: Hard Difficulty */}
        {activeTab === 'hard' && (
          <div className="flex flex-col gap-4" data-testid="guide-panel-hard">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-rose-700">
                רָמָה קָשָׁה — מַסְלוּל הַשּׁוּק, הַסְּפּוֹרְט וְהַמַּעְגָּל ({DIFFICULTY_META.hard.gradesHe})
              </h3>
              <span className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
                אֹרֶךְ ~213 מ׳ · מַעְגַּל תְּנוּעָה · 2 תַּחֲנוֹת אוֹטוֹבּוּס · 5 כּוֹכָבִים נִסְתָּרִים
              </span>
            </div>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              הַמַּסְלוּל הָאֲרֹךְ וְהֶעָשִׁיר בְּיוֹתֵר: מֵהַשּׁוּק הַדְּרוֹמִי הַמֻּרְחָב וּמְסוֹף הָאוֹטוֹבּוּסִים, דֶּרֶךְ מִגְרְשֵׁי הַסְּפּוֹרְט וְצֹמֶת 3 הַנְּתִיבִים, סְבִיב מַעְגַּל הַתְּנוּעָה וְעַד לַשַּׁעַר.
            </p>

            <hr className="border-slate-200" />

            <div className="flex flex-col gap-2">
              <h4 className="font-display text-base sm:text-lg font-bold text-slate-900">
                מָה הָאֶתְגָּרִים וְהַחֵקֶר בַּמַּסְלוּל הַקָּשֶׁה?
              </h4>
              <ul className="list-disc pr-5 flex flex-col gap-1.5 text-sm text-slate-700 leading-relaxed">
                <li><strong>מַעְגַּל תְּנוּעָה עִירוֹנִי וְצֹמֶת 3 נְתִיבִים:</strong> חוֹצִים רַק בַּפַּסִּים הָרָחְבִּיִּים מִחוּץ לַמַּעְגָּל וְנִזְהָרִים מִיָּרֹק מְהַבְהֵב קָצָר.</li>
                <li><strong>2 תַּחֲנוֹת אוֹטוֹבּוּס וּמְסוֹף הַשּׁוּק:</strong> עוֹמְדִים מֵאֲחוֹרֵי הַפַּס הַצָּהֹב וְלֹא חוֹצִים מֵאֲחוֹרֵי אוֹטוֹבּוּס עוֹצֵר.</li>
                <li><strong>מִגְרְשֵׁי סְפּוֹרְט וּמְשִׂימוֹת מִשְׁנֶה:</strong> אֶפְשָׁר לִקְלֹעַ לַסַּל וְלִבְעֹט לַשַּׁעַר (<code className="font-mono font-bold">רווח</code>), לְהָבִיא כַּדּוּר לַמִּגְרָשׁ, לְלַוּוֹת שְׁכֵנִים וְלִמְצֹא 5 כּוֹכָבִים נִסְתָּרִים.</li>
                <li><strong>4 תַּמְרוּרֵי הַכְרָעָה מִתְקַדְּמִים:</strong> הֶסַּח דַּעַת, גֶּשֶׁם בְּ3 נְתִיבִים, כְּלָלֵי קַסְדָּה וְהִתְנַהֲגוּת בְּמַעְגַּל תְּנוּעָה.</li>
              </ul>
            </div>

            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-950 leading-relaxed">
              <strong>עֵצָה לְהַצְלָחָה:</strong> נַוְּטוּ עִם הַמִּינִי־מַפָּה אֶל הַכּוֹכָבִים הַנִּסְתָּרִים בְּשׁוּלֵי הַשּׁוּק וְהַמִּגְרָשִׁים, וְהִזָּהֲרוּ לְיַד תַּחֲנוֹת הָאוֹטוֹבּוּס.
            </div>
          </div>
        )}

        {/* TAB 5: Open World Mode */}
        {activeTab === 'open_world' && (
          <div className="flex flex-col gap-4" data-testid="guide-panel-open-world">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-amber-700">
                עוֹלָם פָּתוּחַ חָפְשִׁי — מַפָּה מְאֻחֶדֶת שֶׁל כָּל 3 הַמַּסְלוּלִים
              </h3>
              <span className="text-xs sm:text-sm font-bold text-slate-600">
                קֹשִׁי הַתְּנוּעָה נִקְבָּע לְפִי הָרָמָה שֶׁבְּחַרְתֶּם (קַל / בֵּינוֹנִי / קָשֶׁה)
              </span>
            </div>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              הָעוֹלָם הַפָּתוּחַ מְאַחֵד אֶת כָּל שְׁלוֹשֶׁת הַמַּסְלוּלִים (מֶרְכַּז הַשְּׁכוּנָה, הַפַּארְק וְהַכִּכָּר, וְהַשּׁוּק וְהַסְּפּוֹרְט), כּוֹלֵל מַעְגַּל הַתְּנוּעָה וְכָל 3 תַּחֲנוֹת הָאוֹטוֹבּוּס הַפְּעִילוֹת! אֵין פְּסִילָה מֻחְלֶטֶת — צוֹבְרִים XP, מַטְבְּעוֹת וּמְשִׂימוֹת בְּחָפְשִׁיּוּת.
            </p>

            <hr className="border-slate-200" />

            <div className="flex flex-col gap-2">
              <h4 className="font-display text-base sm:text-lg font-bold text-slate-900">
                פְּעִילֻיּוֹת וְחֻקִּים בָּעוֹלָם הַפָּתוּחַ
              </h4>
              <ul className="list-disc pr-5 flex flex-col gap-1.5 text-sm text-slate-700 leading-relaxed">
                <li>
                  <strong>רְכִיבָה בְּאוֹפַנַּיִם וּבְקוֹרְקִינֶט:</strong> הִתְקָרְבוּ לְאַחַת מִ־4 הַתַּחֲנוֹת וְלַחֲצוּ <code className="font-mono font-bold text-sky-800">B</code> לִרְכִיבָה. רִכְסוּ קַסְדָּה (<code className="font-mono font-bold text-sky-800">H</code>) לִמְהִירוּת מְלֵאָה, רִכְבוּ בַּשְּׁבִילִים הַכְּחֻלִּים לְבוֹנוּס, וְיִרְדוּ (<code className="font-mono font-bold text-sky-800">B</code>) לִפְנֵי מַעֲבַר חֲצִיָּה!
                </li>
                <li>
                  <strong>12 כּוֹכְבֵי זָהָב נִסְתָּרִים:</strong> שְׁנַיִם בְּכָל אֵזוֹר (הַפַּארְק, הַכִּכָּר, בֵּית הַסֵּפֶר, הַשְּׂדֵרָה הַמִּזְרָחִית, מִתְחַם הַסְּפּוֹרְט וְהַשּׁוּק). שִׂימוּ לֵב לִצְלִילֵי הַנִּצּוּץ וּלְמַד הַקִּרְבָה בַּמָּסָךְ!
                </li>
                <li>
                  <strong>תַּחֲנוֹת אוֹטוֹבּוּס וּמַעְגַּל תְּנוּעָה:</strong> עִמְדוּ מֵאֲחוֹרֵי הַפַּס הַצָּהֹב בְּ-3 תַּחֲנוֹת הָאוֹטוֹבּוּס לְבוֹנוּס, וְחָצוּ בִּזְהִירוּת סְבִיב מַעְגַּל הַתְּנוּעָה הַמִּזְרָחִי.
                </li>
                <li>
                  <strong>מִשְׁמְרוֹת זֶה״ב, שְׁכֵנִים וּמִשְׂחֲקֵי סְפּוֹרְט:</strong> סַיְּעוּ בְּמִשְׁמֶרֶת זֶה״ב, לַוּוּ שְׁכֵנִים, קִלְעוּ לַסַּל וּבַעֲטוּ לַשַּׁעַר (<code className="font-mono font-bold text-sky-800">רווח</code>), וְסוֹבְבוּ אֶת גַּלְגַּל הַמַּזָּל.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950 leading-relaxed">
              <strong>טִיפּ חָכָם:</strong> הַמַּפָּה הַקְּטַנָּה בַּפִּנָּה מַרְאָה מַטְבְּעוֹת, מַגְנֵטִים, תַּחֲנוֹת אוֹטוֹבּוּס, אֶת מַעְגַּל הַתְּנוּעָה וּמְשִׂימוֹת שְׁלִיחוּת.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
