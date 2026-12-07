import type { Game } from '../types';

/**
 * بيانات الألعاب الأساسية المدمجة داخل التطبيق (Seed Data).
 * تغطي جميع الفئات العمرية (أطفال، مراهقين، شباب، بالغين) وجميع المهارات والمستويات.
 */
export function getSeedGames(): Game[] {
  const nowIso = '2026-12-07T00:00:00.000Z';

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
          description:
            'حرّك الثعلب عبر الجسور والمنعطفات حتى يصل إلى النجمة الذهبية ثم غيّر تصميم المتاهة لتحدٍ جديد.',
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
        'صفحات جوخ تفاعلية تضم أنشطة ربط الأربطة وفتح السحّاب وتطابق الأزرار والألوان لتنمية الاعتماد على النفس.',
      steps: [
        {
          stepNumber: 1,
          title: 'تطابق الألوان والحروف',
          description: 'ركّب القطع الملونة وأزرار القطار في مواضعها الصحيحة.',
        },
        {
          stepNumber: 2,
          title: 'تمرين السحّاب والأزرار',
          description: 'افتح سحّاب المنزل وأغلقه مع فك وتركيب الأزهار المثبتة بالأزرار.',
        },
        {
          stepNumber: 3,
          title: 'تدريب ربط الحذاء',
          description: 'أدخل الرباط بالتناوب وتدرّب على عمل عقدة متماسكة.',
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
        'لوحة تعليمية تفاعلية تتيح ترتيب الكواكب القابلة للإزالة والتثبيت في مداراتها الصحيحة حول الشمس.',
      steps: [
        {
          stepNumber: 1,
          title: 'التعرّف على الكواكب',
          description: 'اقرأ أسماء الكواكب الثمانية وقارن أحجامها وألوانها المختلفة.',
        },
        {
          stepNumber: 2,
          title: 'الترتيب حسب البعد عن الشمس',
          description: 'ثبّت كل كوكب على المدار المخصص له بدءاً من عطارد وحتى نبتون.',
        },
        {
          stepNumber: 3,
          title: 'تحدي الذاكرة السريع',
          description: 'أزل الكواكب وأعد ترتيبها في مداراتها الصحيحة في أقل وقت ممكن.',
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
        'سبع قطع هندسية سميكة من الجوخ لتكوين عشرات الأشكال والنماذج الذهنية دون ترك فراغات.',
      steps: [
        {
          stepNumber: 1,
          title: 'فرز القطع السبع',
          description: 'تعرّف على المثلثات الكبيرة والمتوسطة والصغيرة والمربع ومتوازي الأضلاع.',
        },
        {
          stepNumber: 2,
          title: 'بناء المربع الكامل',
          description: 'أعد تجميع القطع السبع لتكوين مربع متكامل داخل الإطار المبطّن.',
        },
        {
          stepNumber: 3,
          title: 'ابتكار أشكال حرة',
          description: 'شكّل مجسمات حيوانات ومبانٍ هندسية باستخدام القطع السبع كاملة في كل تحدٍ.',
        },
      ],
      price: 185,
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'game-floral-hoop',
      name: 'لوحة زهور الجوخ المجسمة في طوق خشبي',
      imageUrl: '/src/assets/images/game_felt_embroidery_hoop_1796650518321.jpg',
      ageGroup: 'youth',
      level: 'intermediate',
      skills: ['creativity', 'patience', 'fine_motor'],
      summary:
        'طقم فني متكامل لتشكيل وتجميع طبقات زهرة ثلاثية الأبعاد من الجوخ وتنسيقها داخل طوق خشبي أنيق.',
      steps: [
        {
          stepNumber: 1,
          title: 'تجهيز القاعدة داخل الطوق',
          description: 'ثبّت خلفية الجوخ داخل الطوق الخشبي وتأكد من شدّها بالتساوي.',
        },
        {
          stepNumber: 2,
          title: 'تنسيق طبقات البتلات',
          description: 'رتّب البتلات الكبيرة ثم الوسطى فالصغيرة وثبّتها لتكوين زهرة بارزة.',
        },
        {
          stepNumber: 3,
          title: 'إضافة الأوراق والتفاصيل',
          description: 'نسّق أوراق الشجر الخضراء ومركز الزهرة الذهبي لإخراج لوحة فنية متكاملة.',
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
        'مشروع فني متقن لتكوين لوحة زخرفية نباتية وهندسية من طبقات الجوخ المنسّقة داخل إطار خشبي فاخر.',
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
          title: 'التشطيب والتأطير',
          description: 'راجع تناسق القطع وثبّت العمل النهائي داخل الإطار الخشبي للعرض.',
        },
      ],
      price: 360,
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}
