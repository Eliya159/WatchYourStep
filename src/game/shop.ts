import {
  AvatarId,
  DailyMissionDef,
  DailyMissionKind,
  DailyMissionsState,
  EquippedAccessories,
  PlayerInventoryState,
  ShopCategory,
  ShopItemDef,
  WheelPrizeDef,
} from './types';

export const SHOP_CATEGORIES: Array<{ id: ShopCategory; labelHe: string }> = [
  { id: 'pet', labelHe: 'חַיּוֹת מַחְמָד' },
  { id: 'hat', labelHe: 'כּוֹבָעִים' },
  { id: 'glasses', labelHe: 'מִשְׁקְפַיִם' },
  { id: 'shirt', labelHe: 'חוּלְצוֹת' },
  { id: 'bottoms', labelHe: 'מִכְנָסַיִם וַחֲצָאִית' },
  { id: 'coat', labelHe: 'מְעִילִים' },
  { id: 'backpack', labelHe: 'תִּיקֵי גַּב' },
  { id: 'shoes', labelHe: 'נַעֲלַיִם' },
];

export const SHOP_CATALOG: ShopItemDef[] = [
  // Pets
  {
    id: 'pet-puppy',
    category: 'pet',
    nameHe: 'כַּלְבְּלַב זָהוֹב',
    descHe: 'מְלַוֶּה אוֹתְךָ בַּמִּדְרָכָה בְּכָל צַעַד',
    price: 60,
    primaryHex: 0xfbbf24,
    secondaryHex: 0xef4444,
    badgeEmoji: '🐶',
  },
  {
    id: 'pet-kitty',
    category: 'pet',
    nameHe: 'חֲתַלְתּוּל אֲפַרְפַּר',
    descHe: 'קַל רַגְלַיִם וְנֶאֱמָן לִכְלָלֵי הַזְּהִירוּת',
    price: 80,
    primaryHex: 0x94a3b8,
    secondaryHex: 0xf472b6,
    badgeEmoji: '🐱',
  },
  {
    id: 'pet-parrot',
    category: 'pet',
    nameHe: 'תּוּכִּי מְעוֹפֵף',
    descHe: 'מְרַחֵף לְצִדְּךָ וּמְזַהֶה סַכָּנוֹת מִלְּמַעְלָה',
    price: 110,
    primaryHex: 0x10b981,
    secondaryHex: 0xfacc15,
    badgeEmoji: '🦜',
  },

  // Hats
  {
    id: 'hat-beanie',
    category: 'hat',
    nameHe: 'כּוֹבַע פּוֹמְפּוֹן',
    descHe: 'כּוֹבַע סָרוּג חַמִּים וְצִבְעוֹנִי',
    price: 40,
    primaryHex: 0xef4444,
    secondaryHex: 0xfef08a,
    badgeEmoji: '🧶',
    avatarVariants: {
      shoham: {
        nameHe: 'פּוֹמְפּוֹן דֻּבְדְּבָן וְשַׁמֶּנֶת',
        descHe: 'גִּזְרָה חַמִּימָה בְּגוֹוְנֵי וָרֹד־פֶּטֶל וְשַׁמֶּנֶת',
        primaryHex: 0xf43f5e,
        secondaryHex: 0xfef3c7,
      },
      ilai: {
        nameHe: 'פּוֹמְפּוֹן סְפּוֹרְט חֹרְפִי',
        descHe: 'סְרִיגָה צְפוּפָה בְּאַדֹּם־בְּטִיחוּת וְצָהֹב',
        primaryHex: 0xef4444,
        secondaryHex: 0xfacc15,
      },
      nova: {
        nameHe: 'פּוֹמְפּוֹן יַעַר חָמִים',
        descHe: 'גִּזְרָה חַמִּימָה בְּתַכְלֶת־שָׁמַיִם וְכָתֹם',
        primaryHex: 0x38bdf8,
        secondaryHex: 0xf97316,
      },
    },
  },
  {
    id: 'hat-bow-beret',
    category: 'hat',
    nameHe: 'כּוּמְתַּת סֶרֶט חֲגִיגִית',
    descHe: 'כּוּמְתָּה רַכָּה עִם סֶרֶט פַּפְּיוֹן זוֹהֵר לְשֹׁהַם',
    price: 50,
    primaryHex: 0xec4899,
    secondaryHex: 0xfef08a,
    badgeEmoji: '🎀',
    exclusiveFor: 'shoham',
  },
  {
    id: 'hat-sport-visor',
    category: 'hat',
    nameHe: 'מִצְחִיַּת טוּרְבּוֹ',
    descHe: 'מִצְחִיָּה אֲוִירִית עִם פַּסּוֹנֵי מֵרוֹץ לְעִילַאי',
    price: 50,
    primaryHex: 0x0284c7,
    secondaryHex: 0x38bdf8,
    badgeEmoji: '🧢',
    exclusiveFor: 'ilai',
  },
  {
    id: 'hat-crown',
    category: 'hat',
    nameHe: 'כֶּתֶר הַזֶּה״ב',
    descHe: 'כֶּתֶר מַלְכוּתִי לְשׁוֹמְרֵי הַבְּטִיחוּת',
    price: 55,
    primaryHex: 0xfacc15,
    secondaryHex: 0x3b82f6,
    badgeEmoji: '👑',
  },
  {
    id: 'hat-star-crown',
    category: 'hat',
    nameHe: 'כֶּתֶר כּוֹכָבִים',
    descHe: 'כֶּתֶר זָהָב עִם כּוֹכָב זוֹהֵר בְּרֹאשׁוֹ',
    price: 75,
    primaryHex: 0xfbbf24,
    secondaryHex: 0x38bdf8,
    badgeEmoji: '🌟',
    avatarVariants: {
      shoham: {
        secondaryHex: 0xf472b6,
      },
    },
  },
  {
    id: 'hat-space',
    category: 'hat',
    nameHe: 'קַסְדַּת חָלָל',
    descHe: 'מִשְׁקֶף שָׁקוּף וְאוֹת קֶשֶׁר מֵהֶעָתִיד',
    price: 90,
    primaryHex: 0xf8fafc,
    secondaryHex: 0x38bdf8,
    badgeEmoji: '👩‍🚀',
    avatarVariants: {
      shoham: {
        secondaryHex: 0xf472b6,
      },
    },
  },

  // Glasses (independent slot)
  {
    id: 'glasses-sun',
    category: 'glasses',
    nameHe: 'מִשְׁקְפֵי שֶׁמֶשׁ',
    descHe: 'מִסְגֶּרֶת מַגְנִיבָה נֶגֶד סִנְווּר הַשֶּׁמֶשׁ',
    price: 45,
    primaryHex: 0x0f172a,
    secondaryHex: 0xfbbf24,
    badgeEmoji: '🕶️',
    avatarVariants: {
      shoham: {
        nameHe: 'מִשְׁקְפֵי שֶׁמֶשׁ אָלֶגַּנְט',
        primaryHex: 0x831843,
        secondaryHex: 0xf9a8d4,
      },
    },
  },
  {
    id: 'glasses-star',
    category: 'glasses',
    nameHe: 'מִשְׁקְפֵי כּוֹכָב',
    descHe: 'עֲדָשׁוֹת צִבְעוֹנִיּוֹת בְּסִגְנוֹן פֹּופּ מְיֻחָד',
    price: 65,
    primaryHex: 0xec4899,
    secondaryHex: 0x38bdf8,
    badgeEmoji: '🤩',
    avatarVariants: {
      ilai: {
        primaryHex: 0xf59e0b,
        secondaryHex: 0x38bdf8,
      },
    },
  },

  // Shirts
  {
    id: 'shirt-star',
    category: 'shirt',
    nameHe: 'גְ׳קֶט כּוֹכָב',
    descHe: 'חוּלְצָה בּוֹלֶטֶת עִם סֵמֶל כּוֹכָב זָהָב',
    price: 45,
    primaryHex: 0x1d4ed8,
    secondaryHex: 0xfacc15,
    badgeEmoji: '⭐',
    avatarVariants: {
      shoham: {
        nameHe: 'גְ׳קֶט כּוֹכָב לָוֶנְדֶּר',
        primaryHex: 0x7c3aed,
        secondaryHex: 0xfde047,
      },
    },
  },
  {
    id: 'shirt-rainbow',
    category: 'shirt',
    nameHe: 'סְוֵדֶר קֶשֶׁת',
    descHe: 'צְבָעִים עַלִּיזִים הַבּוֹלְטִים מֵרָחוֹק',
    price: 60,
    primaryHex: 0xec4899,
    secondaryHex: 0x34d399,
    badgeEmoji: '🌈',
    avatarVariants: {
      ilai: {
        nameHe: 'סְוֵדֶר טוּרְקִיז וּמַנְגּוֹ',
        primaryHex: 0x0d9488,
        secondaryHex: 0xfbbf24,
      },
    },
  },
  {
    id: 'shirt-varsity',
    category: 'shirt',
    nameHe: 'חוּלְצַת סְפּוֹרְט מֻדְפֶּסֶת',
    descHe: 'צַוָּארוֹן סְפּוֹרְטִיבִי עִם פַּסֵּי נִבְחֶרֶת',
    price: 55,
    primaryHex: 0x0284c7,
    secondaryHex: 0xf8fafc,
    badgeEmoji: '👕',
    styleVariant: 'varsity',
    avatarVariants: {
      shoham: {
        nameHe: 'חוּלְצַת נִבְחֶרֶת אַלְמֹג',
        descHe: 'גִּזְרַת סְפּוֹרְט בְּגוֹוְנֵי אַלְמֹג וְלָבָן',
        primaryHex: 0xf43f5e,
        secondaryHex: 0xfef3c7,
      },
      ilai: {
        nameHe: 'חוּלְצַת נִבְחֶרֶת תְּכֵלֶת',
        descHe: 'גִּזְרַת נִבְחֶרֶת בְּכָחֹל קוֹבַּלְט וְזָהָב',
        primaryHex: 0x2563eb,
        secondaryHex: 0xfacc15,
      },
      nova: {
        nameHe: 'קָפּוּצ׳וֹן נִבְחֶרֶת הַפַּנְדָּה',
        descHe: 'סְוֵטְשִׁירְט תְּכֵלֶת־סְפּוֹרְט עִם פַּסֵּי כָּתֹם',
        primaryHex: 0x38bdf8,
        secondaryHex: 0xf97316,
      },
    },
  },
  {
    id: 'shirt-hero',
    category: 'shirt',
    nameHe: 'חֲלִיפַת גִּבּוֹר',
    descHe: 'עִם גְּלִימָה קְטַנָּה לְגִבּוֹרֵי הַכְּבִישׁ',
    price: 85,
    primaryHex: 0xdc2626,
    secondaryHex: 0xfbbf24,
    badgeEmoji: '🦸',
    avatarVariants: {
      shoham: {
        nameHe: 'חֲלִיפַת גִּבּוֹרַת־עַל',
        primaryHex: 0xdb2777,
        secondaryHex: 0xfde047,
      },
    },
  },

  // Bottoms (pants / shorts / skirt)
  {
    id: 'bottoms-denim',
    category: 'bottoms',
    nameHe: 'גִּ׳ינְס אָרֹךְ קְלָאסִי',
    descHe: 'מִכְנְסֵי גִּ׳ינְס נֹחִים לְכָל מֶזֶג אֲוִיר',
    price: 40,
    primaryHex: 0x1d4ed8,
    secondaryHex: 0x93c5fd,
    badgeEmoji: '👖',
    styleVariant: 'long',
    avatarVariants: {
      shoham: {
        nameHe: 'גִּ׳ינְס תְּכֵלֶת עִם כִּיסִים',
        primaryHex: 0x2563eb,
        secondaryHex: 0xf9a8d4,
      },
      ilai: {
        nameHe: 'גִּ׳ינְס אִנְדִּיגוֹ חָזָק',
        primaryHex: 0x1e3a8a,
        secondaryHex: 0x60a5fa,
      },
    },
  },
  {
    id: 'bottoms-sport',
    category: 'bottoms',
    nameHe: 'מִכְנְסֵי טְרֵנִינְג מְהִירִים',
    descHe: 'רַכִּים וּגְמִישִׁים לְרִיצָה וּלִרְכִיבָה',
    price: 45,
    primaryHex: 0x0f172a,
    secondaryHex: 0x38bdf8,
    badgeEmoji: '🩳',
    styleVariant: 'long',
    avatarVariants: {
      shoham: {
        nameHe: 'טְרֵנִינְג סָגֹל וּמִנְטָה',
        primaryHex: 0x6d28d9,
        secondaryHex: 0x34d399,
      },
      ilai: {
        nameHe: 'טְרֵנִינְג יָרֹק־יַעַר וְלַיְם',
        primaryHex: 0x047857,
        secondaryHex: 0xa3e635,
      },
    },
  },
  {
    id: 'bottoms-skirt',
    category: 'bottoms',
    nameHe: 'חֲצָאִית קְפָלִים אָבִיבִית',
    descHe: 'חֲצָאִית קַלִּילָה וְצִבְעוֹנִית עִם טַיְּץ נוֹחַ לְשֹׁהַם',
    price: 55,
    primaryHex: 0xec4899,
    secondaryHex: 0xfef08a,
    badgeEmoji: '👗',
    styleVariant: 'skirt',
    exclusiveFor: 'shoham',
  },
  {
    id: 'bottoms-cargo',
    category: 'bottoms',
    nameHe: 'מִכְנְסֵי סַיָּר עִם כִּיסִים',
    descHe: 'מִכְנְסֵי הַרְפַּתְקָה עִם כִּיסֵי צַד גְּדוֹלִים לְעִילַאי',
    price: 55,
    primaryHex: 0xb45309,
    secondaryHex: 0xfde68a,
    badgeEmoji: '🥾',
    styleVariant: 'cargo',
    exclusiveFor: 'ilai',
  },

  // Coats & Outerwear
  {
    id: 'coat-rain',
    category: 'coat',
    nameHe: 'מְעִיל גֶּשֶׁם צָהֹב־בְּטִיחוּת',
    descHe: 'דּוֹחֶה מַיִם וּבוֹלֵט מְאוֹד בִּימֵי גֶּשֶׁם',
    price: 55,
    primaryHex: 0xfacc15,
    secondaryHex: 0x0284c7,
    badgeEmoji: '🧥',
    styleVariant: 'rain',
    avatarVariants: {
      shoham: {
        nameHe: 'מְעִיל גֶּשֶׁם שֶׁמֶשׁ וּתְכוֹל',
        primaryHex: 0xfde047,
        secondaryHex: 0xec4899,
      },
      ilai: {
        nameHe: 'מְעִיל גֶּשֶׁם קַפְּטָן צָהֹב',
        primaryHex: 0xfacc15,
        secondaryHex: 0x1d4ed8,
      },
    },
  },
  {
    id: 'coat-puffer',
    category: 'coat',
    nameHe: 'מְעִיל פּוּךְ מְרֻפָּד',
    descHe: 'חַמִּים וְאוֹפְנָתִי לַבְּקָרִים קָרִים',
    price: 75,
    primaryHex: 0x0ea5e9,
    secondaryHex: 0xf8fafc,
    badgeEmoji: '🧣',
    styleVariant: 'puffer',
    avatarVariants: {
      shoham: {
        nameHe: 'מְעִיל פּוּךְ אַלְמֹג וְלָבָן',
        primaryHex: 0xf43f5e,
        secondaryHex: 0xfef3c7,
      },
      ilai: {
        nameHe: 'מְעִיל פּוּךְ טוּרְקִיז וְאָפֹר',
        primaryHex: 0x0284c7,
        secondaryHex: 0xfacc15,
      },
    },
  },

  // Backpacks
  {
    id: 'pack-star',
    category: 'backpack',
    nameHe: 'יַלְקוּט כּוֹכָב מַחְזִיר אוֹר',
    descHe: 'תִּיק בֵּית סֵפֶר עִם פַּס זוֹהֵר וְכּוֹכָב קִדְמִי',
    price: 45,
    primaryHex: 0x2563eb,
    secondaryHex: 0xfacc15,
    badgeEmoji: '🎒',
    styleVariant: 'star',
    avatarVariants: {
      shoham: {
        nameHe: 'יַלְקוּט כּוֹכָב וָרֹד־זָהָב',
        primaryHex: 0xdb2777,
        secondaryHex: 0xfef08a,
      },
      nova: {
        nameHe: 'יַלְקוּט כּוֹכָב נֵיוִוי',
        primaryHex: 0x1e3a8a,
        secondaryHex: 0xfacc15,
      },
    },
  },
  {
    id: 'pack-wings',
    category: 'backpack',
    nameHe: 'תִּיק כַּנְפֵי פַּרְפַּר זוֹהֵר',
    descHe: 'תִּיק פַּלְיָאִים מְיֻחָד עִם כְּנָפַיִם סַסְגּוֹנִיּוֹת לְשֹׁהַם',
    price: 85,
    primaryHex: 0xe879f9,
    secondaryHex: 0x38bdf8,
    badgeEmoji: '🦋',
    styleVariant: 'wings',
    exclusiveFor: 'shoham',
  },
  {
    id: 'pack-rocket',
    category: 'backpack',
    nameHe: 'תִּיק טִיל־חָלָל טוּרְבּוֹ',
    descHe: 'תִּיק סִילוֹן עִם שְׁנֵי מְנוֹעִים מַבְרִיקִים לְעִילַאי',
    price: 85,
    primaryHex: 0xe2e8f0,
    secondaryHex: 0xf97316,
    badgeEmoji: '🚀',
    styleVariant: 'rocket',
    exclusiveFor: 'ilai',
  },

  // Shoes
  {
    id: 'shoes-turbo',
    category: 'shoes',
    nameHe: 'נַעֲלֵי טוּרְבּוֹ',
    descHe: 'סוֹלְיָה בּוֹלֶטֶת בְּצֶבַע זוֹהֵר',
    price: 40,
    primaryHex: 0x06b6d4,
    secondaryHex: 0xfef08a,
    badgeEmoji: '👟',
    avatarVariants: {
      shoham: {
        nameHe: 'נַעֲלֵי טוּרְבּוֹ פּוּקְסְיָה',
        primaryHex: 0xec4899,
        secondaryHex: 0xfef08a,
      },
    },
  },
  {
    id: 'shoes-boots',
    category: 'shoes',
    nameHe: 'מַגְפֵי הַרְפַּתְקָה',
    descHe: 'מַגְפֵי גֶּשֶׁם עֲמִידִים וּמַגְנִיבִים',
    price: 60,
    primaryHex: 0x15803d,
    secondaryHex: 0xfbbf24,
    badgeEmoji: '🥾',
    avatarVariants: {
      shoham: {
        nameHe: 'מַגְפֵי בּוֹרְדּוֹ־שָׁקֵד',
        primaryHex: 0xbe123c,
        secondaryHex: 0xfde68a,
      },
    },
  },
  {
    id: 'shoes-wings',
    category: 'shoes',
    nameHe: 'סְנִיקֶרְס כְּנָפַיִם',
    descHe: 'כְּנָפַיִם קְטַנּוֹת עַל הָעֲקֵבִים לְכָל דִּלּוּג',
    price: 70,
    primaryHex: 0x38bdf8,
    secondaryHex: 0xf8fafc,
    badgeEmoji: '🪽',
    styleVariant: 'wings',
    avatarVariants: {
      shoham: {
        nameHe: 'סְנִיקֶרְס כְּנָפַיִם פְּנִינָה',
        primaryHex: 0xf472b6,
        secondaryHex: 0xffffff,
      },
    },
  },
  {
    id: 'shoes-gold',
    category: 'shoes',
    nameHe: 'נַעֲלֵי זָהָב',
    descHe: 'צְעָדִים מְנַצְנְצִים בְּזָהָב מָלֵא',
    price: 75,
    primaryHex: 0xf59e0b,
    secondaryHex: 0xffffff,
    badgeEmoji: '✨',
  },
];

export const WHEEL_PRIZES: WheelPrizeDef[] = [
  {
    id: 'wp-50',
    labelHe: '+50 מַטְבְּעוֹת',
    colorHex: '#38bdf8',
    textHex: '#0f172a',
    coinsAward: 50,
  },
  {
    id: 'wp-100',
    labelHe: '+100 מַטְבְּעוֹת',
    colorHex: '#22c55e',
    textHex: '#052e16',
    coinsAward: 100,
  },
  {
    id: 'wp-item',
    labelHe: 'אֲבִיזָר בְּמַתָּנָה!',
    colorHex: '#facc15',
    textHex: '#422006',
    coinsAward: 80,
    unlockRandomItem: true,
  },
  {
    id: 'wp-75',
    labelHe: '+75 מַטְבְּעוֹת',
    colorHex: '#f97316',
    textHex: '#ffffff',
    coinsAward: 75,
  },
  {
    id: 'wp-150',
    labelHe: '+150 מַטְבְּעוֹת!',
    colorHex: '#ec4899',
    textHex: '#ffffff',
    coinsAward: 150,
  },
  {
    id: 'wp-200',
    labelHe: 'גַּ׳קְפּוֹט +200!',
    colorHex: '#8b5cf6',
    textHex: '#ffffff',
    coinsAward: 200,
  },
];

const INVENTORY_STORAGE_KEY = 'road_safety_3d_inventory_v1';
const DAILY_STORAGE_KEY = 'road_safety_3d_daily_v1';

export function getShopItem(id: string | null): ShopItemDef | null {
  if (!id) return null;
  return SHOP_CATALOG.find((item) => item.id === id) ?? null;
}

export function isItemAvailableForAvatar(item: ShopItemDef, avatarId: AvatarId): boolean {
  return !item.exclusiveFor || item.exclusiveFor === avatarId;
}

export interface ResolvedShopItem extends ShopItemDef {
  isTailored: boolean;
}

export function resolveShopItemForAvatar(
  item: ShopItemDef,
  avatarId: AvatarId
): ResolvedShopItem {
  const variant = item.avatarVariants?.[avatarId];
  if (!variant) {
    return {
      ...item,
      isTailored: Boolean(item.exclusiveFor === avatarId),
    };
  }
  return {
    ...item,
    nameHe: variant.nameHe ?? item.nameHe,
    descHe: variant.descHe ?? item.descHe,
    primaryHex: variant.primaryHex ?? item.primaryHex,
    secondaryHex: variant.secondaryHex ?? item.secondaryHex,
    badgeEmoji: variant.badgeEmoji ?? item.badgeEmoji,
    styleVariant: variant.styleVariant ?? item.styleVariant,
    isTailored: true,
  };
}

export function getShopItemsForCategory(
  category: ShopCategory,
  avatarId: AvatarId
): ResolvedShopItem[] {
  return SHOP_CATALOG.filter(
    (item) => item.category === category && isItemAvailableForAvatar(item, avatarId)
  ).map((item) => resolveShopItemForAvatar(item, avatarId));
}

export function createDefaultInventory(): PlayerInventoryState {
  return {
    coins: 75,
    ownedIds: [],
    equipped: {
      pet: null,
      hat: null,
      glasses: null,
      shirt: null,
      bottoms: null,
      coat: null,
      backpack: null,
      shoes: null,
    },
  };
}

export function loadInventory(): PlayerInventoryState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultInventory();
    }
    const raw = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
    if (!raw) return createDefaultInventory();
    const parsed = JSON.parse(raw) as Partial<PlayerInventoryState>;
    const def = createDefaultInventory();
    return {
      coins:
        typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) && parsed.coins >= 0
          ? Math.round(parsed.coins)
          : def.coins,
      ownedIds: Array.isArray(parsed.ownedIds)
        ? parsed.ownedIds.filter((x) => typeof x === 'string')
        : [],
      equipped: {
        pet: parsed.equipped?.pet ?? null,
        hat: parsed.equipped?.hat ?? null,
        glasses: parsed.equipped?.glasses ?? null,
        shirt: parsed.equipped?.shirt ?? null,
        bottoms: parsed.equipped?.bottoms ?? null,
        coat: parsed.equipped?.coat ?? null,
        backpack: parsed.equipped?.backpack ?? null,
        shoes: parsed.equipped?.shoes ?? null,
      },
    };
  } catch {
    return createDefaultInventory();
  }
}

export function saveInventory(state: PlayerInventoryState): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // ignore storage errors
  }
}

export function addCoinsToInventory(
  state: PlayerInventoryState,
  delta: number
): PlayerInventoryState {
  const nextCoins = Math.max(0, Math.round(state.coins + delta));
  return {
    ...state,
    coins: nextCoins,
  };
}

export function purchaseShopItem(
  state: PlayerInventoryState,
  itemId: string,
  avatarId: AvatarId = 'nova'
): { state: PlayerInventoryState; ok: boolean; reasonHe: string } {
  const item = getShopItem(itemId);
  if (!item) {
    return { state, ok: false, reasonHe: 'הַפָּרִיט לֹא נִמְצָא' };
  }
  if (!isItemAvailableForAvatar(item, avatarId)) {
    return { state, ok: false, reasonHe: 'פָּרִיט זֶה מֻתְאָם רַק לַדְּמוּת הַשְּׁנִיָּה' };
  }
  if (state.ownedIds.includes(item.id)) {
    return { state, ok: false, reasonHe: 'הַפָּרִיט כְּבָר בְּבַעֲלוּתְךָ' };
  }
  if (state.coins < item.price) {
    return { state, ok: false, reasonHe: 'אֵין מַסְפִּיק מַטְבְּעוֹת!' };
  }

  const resolved = resolveShopItemForAvatar(item, avatarId);
  const nextState: PlayerInventoryState = {
    coins: state.coins - item.price,
    ownedIds: [...state.ownedIds, item.id],
    equipped: {
      ...state.equipped,
      [item.category]: item.id,
    },
  };
  return { state: nextState, ok: true, reasonHe: `רָכַשְׁתָּ וְהִצְמַדְתָּ אֶת ${resolved.nameHe}!` };
}

export function toggleEquipShopItem(
  state: PlayerInventoryState,
  itemId: string
): PlayerInventoryState {
  const item = getShopItem(itemId);
  if (!item || !state.ownedIds.includes(itemId)) {
    return state;
  }
  const currentlyEquipped = state.equipped[item.category] === itemId;
  const nextEquipped: EquippedAccessories = {
    ...state.equipped,
    [item.category]: currentlyEquipped ? null : itemId,
  };
  return {
    ...state,
    equipped: nextEquipped,
  };
}

export function getTodayDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDailyMissionsForDate(dateKey: string): DailyMissionsState {
  const missions: DailyMissionDef[] = [
    {
      id: 'dm-crossings',
      kind: 'crossings',
      labelHe: 'חֲצֵה 3 מַעֲבָרִים בְּאוֹר יָרֹק',
      target: 3,
      current: 0,
      completed: false,
    },
    {
      id: 'dm-look',
      kind: 'look',
      labelHe: 'הִסְתַּכֵּל לַצְּדָדִים בְּרוֹוַח 3 פְּעָמִים',
      target: 3,
      current: 0,
      completed: false,
    },
    {
      id: 'dm-coins',
      kind: 'coins',
      labelHe: 'אֱסֹף 5 מַטְבְּעוֹת זְהִירוּת בָּרְחוֹב',
      target: 5,
      current: 0,
      completed: false,
    },
  ];
  return {
    dateKey,
    missions,
    wheelSpunToday: false,
    lastPrizeLabelHe: null,
  };
}

export function loadDailyMissions(todayKey = getTodayDateKey()): DailyMissionsState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDailyMissionsForDate(todayKey);
    }
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return createDailyMissionsForDate(todayKey);
    const parsed = JSON.parse(raw) as Partial<DailyMissionsState>;
    if (parsed.dateKey !== todayKey || !Array.isArray(parsed.missions) || parsed.missions.length !== 3) {
      return createDailyMissionsForDate(todayKey);
    }
    return {
      dateKey: todayKey,
      missions: parsed.missions,
      wheelSpunToday: Boolean(parsed.wheelSpunToday),
      lastPrizeLabelHe: parsed.lastPrizeLabelHe ?? null,
    };
  } catch {
    return createDailyMissionsForDate(todayKey);
  }
}

export function saveDailyMissions(state: DailyMissionsState): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // ignore storage errors
  }
}

export function advanceDailyMission(
  state: DailyMissionsState,
  kind: DailyMissionKind,
  amount = 1
): { state: DailyMissionsState; justCompletedMission: DailyMissionDef | null; allCompletedNow: boolean } {
  let justCompletedMission: DailyMissionDef | null = null;
  const wasAllDone = areAllDailyMissionsComplete(state);

  const nextMissions = state.missions.map((m) => {
    if (m.kind !== kind || m.completed) return m;
    const nextCur = Math.min(m.target, m.current + amount);
    const done = nextCur >= m.target;
    const updated: DailyMissionDef = {
      ...m,
      current: nextCur,
      completed: done,
    };
    if (done) {
      justCompletedMission = updated;
    }
    return updated;
  });

  const nextState: DailyMissionsState = {
    ...state,
    missions: nextMissions,
  };
  const allNow = areAllDailyMissionsComplete(nextState);
  return {
    state: nextState,
    justCompletedMission,
    allCompletedNow: !wasAllDone && allNow,
  };
}

export function areAllDailyMissionsComplete(state: DailyMissionsState): boolean {
  return state.missions.length > 0 && state.missions.every((m) => m.completed);
}

export function resolveWheelPrize(
  prizeIndex: number,
  inventory: PlayerInventoryState,
  daily: DailyMissionsState,
  avatarId: AvatarId = 'nova'
): {
  prize: WheelPrizeDef;
  inventory: PlayerInventoryState;
  daily: DailyMissionsState;
  summaryHe: string;
} {
  const safeIdx = ((prizeIndex % WHEEL_PRIZES.length) + WHEEL_PRIZES.length) % WHEEL_PRIZES.length;
  const prize = WHEEL_PRIZES[safeIdx];
  let nextInv = inventory;
  let summaryHe = `זָכִיתָ בְּ-${prize.labelHe}!`;

  if (prize.unlockRandomItem) {
    const unowned = SHOP_CATALOG.filter(
      (item) => !inventory.ownedIds.includes(item.id) && isItemAvailableForAvatar(item, avatarId)
    );
    if (unowned.length > 0) {
      const gifted = resolveShopItemForAvatar(unowned[0], avatarId);
      nextInv = {
        ...inventory,
        ownedIds: [...inventory.ownedIds, gifted.id],
        equipped: {
          ...inventory.equipped,
          [gifted.category]: gifted.id,
        },
      };
      summaryHe = `זָכִיתָ בְּמַתָּנָה מְיֻחֶדֶת: ${gifted.nameHe}!`;
    } else {
      nextInv = addCoinsToInventory(inventory, prize.coinsAward);
      summaryHe = `כָּל הָאֲבִיזָרִים כְּבָר אֶצְלְךָ! קִבַּלְתָּ +${prize.coinsAward} מַטְבְּעוֹת!`;
    }
  } else {
    nextInv = addCoinsToInventory(inventory, prize.coinsAward);
  }

  const nextDaily: DailyMissionsState = {
    ...daily,
    wheelSpunToday: true,
    lastPrizeLabelHe: summaryHe,
  };

  return {
    prize,
    inventory: nextInv,
    daily: nextDaily,
    summaryHe,
  };
}
