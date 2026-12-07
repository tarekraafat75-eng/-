export type UserRole = 'customer' | 'admin';

export type AgeGroup = 'children' | 'teens' | 'youth' | 'adults';

export type GameLevel = 'beginner' | 'intermediate' | 'advanced';

export type SkillKey =
  | 'fine_motor'
  | 'focus'
  | 'creativity'
  | 'patience'
  | 'problem_solving';

export interface PublicUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface GameStep {
  stepNumber: number;
  title: string;
  description: string;
}

export interface Game {
  id: string;
  name: string;
  imageUrl: string;
  ageGroup: AgeGroup;
  level: GameLevel;
  skills: SkillKey[];
  summary: string;
  steps: GameStep[];
  price: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderRecord {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  gameId: string;
  gameName: string;
  priceAtOrder: number;
  status: 'new';
  createdAt: string;
}

export const AGE_GROUP_LABELS: Record<AgeGroup, string> = {
  children: 'أطفال',
  teens: 'مراهقين',
  youth: 'شباب',
  adults: 'بالغين',
};

export const LEVEL_LABELS: Record<GameLevel, string> = {
  beginner: 'مبتدئ',
  intermediate: 'متوسط',
  advanced: 'متقدم',
};

export const SKILL_LABELS: Record<SkillKey, string> = {
  fine_motor: 'المهارات الحركية الدقيقة',
  focus: 'التركيز',
  creativity: 'الإبداع',
  patience: 'الصبر',
  problem_solving: 'حل المشكلات',
};

export const STORE_WHATSAPP_NUMBER = '201154540005';

export const PRESET_GAME_IMAGES: { label: string; url: string }[] = [
  {
    label: 'متاهة الثعلب التفاعلية بالجوخ',
    url: '/src/assets/images/game_felt_fox_maze_1796650936391.jpg',
  },
  {
    label: 'لوحة المجموعة الشمسية',
    url: '/src/assets/images/game_felt_solar_board_1796650518274.jpg',
  },
  {
    label: 'بازل الأشكال الهندسية',
    url: '/src/assets/images/game_felt_geometric_puzzle_1796650518276.jpg',
  },
  {
    label: 'طوق تطريز وزهور الجوخ',
    url: '/src/assets/images/game_felt_embroidery_hoop_1796650518321.jpg',
  },
  {
    label: 'كتاب الأنشطة الهادئة',
    url: '/src/assets/images/game_felt_quiet_book_1796650518602.jpg',
  },
  {
    label: 'لوحة فسيفساء الجوخ النباتية',
    url: '/src/assets/images/game_felt_botanical_mosaic_1796650518200.jpg',
  },
];
