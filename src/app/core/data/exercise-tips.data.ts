import { Text } from './exercise-plan.data';

export interface TipSection {
  id: string;
  icon: string;
  title: Text;
  intro?: Text;
  items: Text[];
  /** Shown after the items, e.g. a closing caveat. */
  footer?: Text;
}

const t = (en: string, ar: string): Text => ({ en, ar });

/** General training and lifestyle advice shown in the plan's "Tips" tab. */
export const EXERCISE_TIPS: TipSection[] = [
  {
    id: 'gym',
    icon: 'fitness_center',
    title: t('Gym training', 'تمارين الجيم'),
    items: [
      t(
        'Returning after a break? Don’t jump straight back to your old volume. Start at roughly 50–60% of your previous weights; what matters is clean technique, not a fixed percentage.',
        'إذا كنت تعود بعد انقطاع، فلا تعد مباشرة إلى حجم تدريبك السابق. ابدأ بنحو 50–60% من أوزانك السابقة؛ الأهم أن تنفّذ الحركة بتكنيك جيد، لا نسبة وزن ثابتة.',
      ),
      t('Increase weights gradually, and only when the reps feel easier than the target RIR.', 'زِد الأوزان تدريجيًا، وفقط عندما تصبح التكرارات أسهل من الـ RIR المطلوب.'),
      t('Use Chest Supported Row as your main rowing exercise at the start.', 'اجعل Chest Supported Row تمرين التجديف الأساسي في البداية.'),
      t('You can move the training days around the week, as long as you keep the recovery gaps.', 'يمكنك تغيير أيام التدريب حسب ظروفك مع الحفاظ على فترات التعافي.'),
    ],
  },
  {
    id: 'rdl',
    icon: 'sports_gymnastics',
    title: t('Romanian Deadlift technique', 'أداء Romanian Deadlift'),
    items: [
      t('Start with a light weight.', 'ابدأ بوزن خفيف.'),
      t('Push the hips back.', 'ادفع الوركين للخلف.'),
      t('Keep the back and neck in a comfortable, neutral position.', 'حافظ على وضع مريح ومحايد للظهر والرقبة.'),
      t('Stop at the range you can control.', 'توقف عند المدى الذي تستطيع التحكم فيه.'),
    ],
  },
  {
    id: 'swaps',
    icon: 'swap_horiz',
    title: t('Exercises to swap or postpone at the start', 'تمارين تستبدلها أو تؤجلها في البداية'),
    items: [
      t('Bent-over Barbell Row → Chest Supported Row.', 'Barbell Row المنحني ← استبدله بـ Chest Supported Row.'),
      t('Heavy Shrugs → postpone at first.', 'Heavy Shrugs ← أجّلها في البداية.'),
      t('Heavy Overhead Press → use Landmine Press.', 'Heavy Overhead Press ← استخدم Landmine Press.'),
      t('Dead Hang → optional, only if comfortable.', 'Dead Hang ← اختياري، فقط إذا كان مريحًا.'),
      t('Neck Harness → don’t use it for now.', 'Neck Harness ← لا تستخدمه حاليًا.'),
      t('Weighted neck flexion/extension → postpone; progress gradually.', 'Neck Weighted Flexion/Extension ← أجّلهما وتدرّج قبلهما.'),
    ],
    footer: t(
      'These exercises aren’t always harmful; there’s just no need to take the risk while building up.',
      'لا يعني هذا أن هذه التمارين ضارة دائمًا، وإنما لا توجد ضرورة للمخاطرة بها في مرحلة البناء التدريجي.',
    ),
  },
  {
    id: 'home',
    icon: 'self_improvement',
    title: t('Home neck & upper-back exercises', 'تمارين الرقبة والظهر العلوي في المنزل'),
    intro: t(
      'Three goals: comfortable movement, activating the deep neck muscles, and better endurance of the shoulder and upper-back muscles.',
      'ثلاثة أهداف: استعادة الحركة المريحة، وتنشيط عضلات الرقبة العميقة، وتحسين تحمل عضلات الكتف والظهر العلوي.',
    ),
    items: [
      t('Don’t do all the exercises hard every day; spread them out to avoid fatigue.', 'لا تنفذ جميع التمارين بكثافة يوميًا؛ وزّعها لتجنب الإرهاق.'),
      t(
        'On the other days, light movement: neck turns in a comfortable range (5 each side), shoulder movement (10), a 15–30 min walk and gentle mid-back movement.',
        'في الأيام الأخرى حركة خفيفة: تدوير الرقبة ضمن المدى المريح (5 مرات لكل جهة)، حركة الكتفين (10 مرات)، مشي 15–30 دقيقة، وحركة لطيفة للعمود الصدري.',
      ),
      t(
        'After two weeks of regular practice: add reps gradually, lengthen holds to 8–10 s, and add a light band if needed.',
        'بعد أسبوعين من الأداء المنتظم: زد التكرارات تدريجيًا، وزد مدة الثبات إلى 8–10 ثوانٍ، وأضف مقاومة مطاطية خفيفة عند الحاجة.',
      ),
      t('Don’t move on to weighted neck exercises just because the earlier ones feel easy.', 'لا تنتقل إلى تمارين الرقبة بالأوزان لمجرد أنك أصبحت قادرًا على أداء التمارين السابقة.'),
    ],
  },
  {
    id: 'desk',
    icon: 'computer',
    title: t('Sitting & desk work', 'الجلوس والعمل على الكمبيوتر'),
    items: [
      t('Screen straight in front of you, its top at roughly eye level.', 'الشاشة أمامك مباشرة، وأعلاها عند مستوى العين تقريبًا.'),
      t('Keyboard and mouse close; elbows near the body; feet on the floor.', 'لوحة المفاتيح والفأرة قريبتان منك، والمرفقان قريبان من الجسم، والقدمان على الأرض.'),
      t('Avoid leaning toward the screen for long stretches.', 'تجنب الانحناء المستمر نحو الشاشة.'),
      t(
        'Every 30–45 minutes: stand up, walk for a minute or two, move your shoulders, settle your neck comfortably, then carry on.',
        'كل 30–45 دقيقة: قف من الكرسي، امشِ دقيقة أو دقيقتين، حرّك الكتفين، أعد الرقبة إلى وضع مريح، ثم استأنف العمل.',
      ),
      t('Don’t try to hold a “perfect” posture all day — changing position is what matters.', 'لا تحاول تثبيت وضعية مثالية طوال اليوم؛ تغيير الوضعية هو الأهم.'),
      t('Raise your phone instead of dropping your head; use a stand for long reading.', 'ارفع الهاتف بدل خفض رأسك، واستخدم حاملًا عند القراءة الطويلة.'),
    ],
  },
  {
    id: 'sleep',
    icon: 'bedtime',
    title: t('Sleep', 'النوم'),
    items: [
      t('Aim for 7–9 hours.', 'حافظ على 7–9 ساعات من النوم.'),
      t('Use a pillow that keeps your neck comfortable.', 'استخدم وسادة تسمح ببقاء الرقبة في وضع مريح.'),
      t('Sleeping on your back or side is fine if it’s comfortable.', 'النوم على الظهر أو الجانب مناسب إذا كان مريحًا.'),
      t('No need for an expensive medical pillow without a reason.', 'لا تحتاج إلى شراء وسادة طبية باهظة الثمن دون سبب.'),
    ],
  },
  {
    id: 'supplements',
    icon: 'medication',
    title: t('Supplements for muscle building', 'المكملات لبناء العضلات'),
    items: [
      t('Creatine Monohydrate: 3–5 g a day — strong evidence for muscle building.', 'Creatine Monohydrate: ‏3–5 غ يوميًا، وعليه دليل قوي لبناء العضلات.'),
      t('Whey Protein: only as needed to reach your daily protein; not essential if food covers it.', 'Whey Protein: حسب حاجتك لإكمال البروتين اليومي، وليس ضروريًا إذا غطّاه طعامك.'),
      t('Vitamin D3: test 25-OH Vitamin D if you have risk factors, then dose by the result.', 'Vitamin D3: يُفضّل فحص 25-OH Vitamin D عند وجود عوامل خطر للنقص، ثم تحديد الجرعة حسب النتيجة.'),
      t('Omega-3: can come from oily fish twice a week.', 'Omega-3: يمكن الحصول عليه من الأسماك الدهنية مرتين أسبوعيًا.'),
    ],
  },
  {
    id: 'progress',
    icon: 'insights',
    title: t('Measuring progress', 'كيف تقيس تقدّمك'),
    items: [
      t('Training: record your current weights and reps, and track how they increase.', 'الأداء الرياضي: سجّل أوزانك وتكراراتك الحالية، وتابع زيادتها.'),
      t('Review after 2, 6 and 12 weeks.', 'راجع النتائج بعد 2 و6 و12 أسبوعًا.'),
    ],
  },
];
