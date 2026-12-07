import type { Game } from '../src/types.ts';

/**
 * Seed data for initial Felt Games (ألعاب جوخ) catalog.
 * Edit this file to add, remove, or adjust initial seed games.
 */
export function createSeedGames(nowIso: string): Game[] {
  return [
    {
      id: 'game-fox-maze',
      name: 'متاهة الثعلب التفاعلية بالجوخ',
      imageUrl: '/src/assets/images/game_felt_fox_maze_1796650936391.jpg',
      ageGroup: 'children',
      level: 'beginner',
      skills: ['problem_solving', 'focus', 'fine_motor'],
      summary:
        'لوحة متاهة ذكية بمسارات جوخ قابلة لإعادة التشكيل؛ يحرّك الطفل مجسم الثعلب ويعبر الجسور للوصول إلى نقطة الهدف.',
      steps: [
        {
          stepNumber: 1,
          title: 'تركيب مسارات المتاهة',
          description: 'ثبّت المسارات الملونة والجسور المتحركة على اللوحة حسب بطاقة التحدي.',
        },
        {
          stepNumber: 2,
          title: 'تخطيط طريق الثعلب',
          description: 'تتبّع المسارات بعينيك قبل البدء لاكتشاف الطريق الصحيح وتجنب الطرق المسدودة.',
        },
        {
          stepNumber: 3,
          title: 'تحريك الثعلب نحو الهدف',
          description: 'حرّك الثعلب عبر الجسور والمنعطفات حتى يصل إلى النجمة الذهبية ثم غيّر تصميم المتاهة لتحدٍ جديد.',
        },
      ],
      price: 165,
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'game-quiet-book',
      name: 'كتاب الأنشطة الهادئة التفاعلي',
      imageUrl: '/src/assets/images/game_felt_quiet_book_1796650518602.jpg',
      ageGroup: 'children',
      level: 'beginner',
      skills: ['fine_motor', 'patience', 'focus'],
      summary:
        'صفحات جوخ تفاعلية تتضمن ربط الأربطة وفتح السحّاب وتطابق الأزرار لتطوير المهارات اليومية.',
      steps: [
        {
          stepNumber: 1,
          title: 'تطابق الألوان والأشكال',
          description: 'ركّب الحروف والأزرار الملونة في مواضعها الصحيحة داخل القطار.',
        },
        {
          stepNumber: 2,
          title: 'تمرين السحّاب والأزرار',
          description: 'افتح سحّاب المنزل وأغلقه مع فك وتركيب الأزهار المثبتة بالأزرار.',
        },
        {
          stepNumber: 3,
          title: 'تدريب ربط الحذاء',
          description: 'أدخل الرباط في الفتحات بالتناوب وتدرّب على عمل عقدة متماسكة.',
        },
      ],
      price: 320,
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'game-solar-board',
      name: 'لوحة المجموعة الشمسية بالجوخ',
      imageUrl: '/src/assets/images/game_felt_solar_board_1796650518274.jpg',
      ageGroup: 'children',
      level: 'intermediate',
      skills: ['focus', 'problem_solving'],
      summary:
        'لوحة تعليمية تفاعلية تتيح ترتيب الكواكب القابلة للإزالة في مداراتها حول الشمس.',
      steps: [
        {
          stepNumber: 1,
          title: 'التعرّف على الكواكب',
          description: 'اقرأ أسماء الكواكب الثمانية وقارن أحجامها وألوانها المختلفة.',
        },
        {
          stepNumber: 2,
          title: 'الترتيب حسب البعد عن الشمس',
          description: 'ثبّت كل كوكب على المسار المخصص له بدءاً من عطارد وحتى نبتون.',
        },
        {
          stepNumber: 3,
          title: 'مراجعة المعلومات',
          description: 'اختبر الذاكرة بإزالة الكواكب وإعادة ترتيبها في أقل وقت ممكن.',
        },
      ],
      price: 220,
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'game-geometric-tangram',
      name: 'بازل التانجرام الهندسي بالجوخ',
      imageUrl: '/src/assets/images/game_felt_geometric_puzzle_1796650518276.jpg',
      ageGroup: 'teens',
      level: 'intermediate',
      skills: ['problem_solving', 'focus', 'creativity'],
      summary:
        'سبع قطع هندسية سميكة من الجوخ لتكوين عشرات الأشكال والنماذج دون فراغات.',
      steps: [
        {
          stepNumber: 1,
          title: 'فهم القطع السبع',
          description: 'تعرف على المثلثات الكبيرة والمتوسطة والصغيرة والمربع ومتوازي الأضلاع.',
        },
        {
          stepNumber: 2,
          title: 'بناء المربع الكامل',
          description: 'أعد تجميع القطع السبع لتكوين مربع متكامل داخل الإطار.',
        },
        {
          stepNumber: 3,
          title: 'تحدي الأشكال الحرة',
          description: 'ابتكر أشكال حيوانات ومباني جديدة باستخدام كل القطع في كل محاولة.',
        },
      ],
      price: 185,
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'game-floral-hoop',
      name: 'طوق تطريز زهور الجوخ المجسمة',
      imageUrl: '/src/assets/images/game_felt_embroidery_hoop_1796650518321.jpg',
      ageGroup: 'youth',
      level: 'intermediate',
      skills: ['creativity', 'patience', 'fine_motor'],
      summary:
        'عدة متكاملة لتصميم وتطريز زهرة ثلاثية الأبعاد داخل طوق خشبي بألوان دافئة.',
      steps: [
        {
          stepNumber: 1,
          title: 'شد قماش الجوخ داخل الطوق',
          description: 'ثبّت قطعة الجوخ الأساسية داخل الطوق الخشبي وتأكد من شدّها بالتساوي.',
        },
        {
          stepNumber: 2,
          title: 'ترتيب طبقات البتلات',
          description: 'نسّق البتلات الكبيرة ثم الوسطى فالصغيرة مع غرز التثبيت المتدرجة.',
        },
        {
          stepNumber: 3,
          title: 'تطريز الأوراق والعقد الفرنسية',
          description: 'أضف الأوراق الخضراء والمركز الأصفر بغرزة العقدة الفرنسية.',
        },
      ],
      price: 245,
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'game-botanical-mosaic',
      name: 'لوحة فسيفساء الجوخ النباتية',
      imageUrl: '/src/assets/images/game_felt_botanical_mosaic_1796650518200.jpg',
      ageGroup: 'adults',
      level: 'advanced',
      skills: ['patience', 'focus', 'creativity'],
      summary:
        'مشروع فني متقن لتكوين لوحة زخرفية نباتية وهندسية من طبقات الجوخ المقصصوصة بدقة.',
      steps: [
        {
          stepNumber: 1,
          title: 'توزيع البلاطات الهندسية',
          description: 'رتّب القطع الهندسية المحيطة بالإطار وفق التدرج اللوني المطلوب.',
        },
        {
          stepNumber: 2,
          title: 'تجميع الزخرفة الوسطى',
          description: 'ركّب الإطار المركزي وأغصان الزيتون والزهور بطبقاتها المتعددة.',
        },
        {
          stepNumber: 3,
          title: 'التطريز الدقيق والتأطير',
          description: 'أضف غرز التفاصيل الدقيقة ثم ثبّت العمل النهائي داخل الإطار الخشبي.',
        },
      ],
      price: 360,
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}
