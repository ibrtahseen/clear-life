import { HabitCategory, Language, WeekDay } from '../models/common.model';

/** A string in both supported languages. */
export interface Text {
  en: string;
  ar: string;
}

export interface PlanExercise {
  /** Stable key — stored in the exercise log, so never rename an existing id. */
  id: string;
  name: Text;
  dose: Text;
  steps?: Text[];
  tip?: Text;
  /** English name used for the YouTube demo search. */
  video: string;
  /** Suggested rest between sets (gym lifts only). */
  restSeconds?: number;
}

export interface PlanBlock {
  id: string;
  title: Text;
  icon: string;
  exercises: PlanExercise[];
}

const GYM_SETS: Text = { en: '2 sets (3 after 2–3 weeks)', ar: 'مجموعتان (ثم 3 بعد 2–3 أسابيع)' };
const gymDose = (en: string, ar: string): Text => ({ en: `${GYM_SETS.en} × ${en}`, ar: `${GYM_SETS.ar} × ${ar}` });

const COMPOUND_REST = 120;
const ISOLATION_REST = 75;

// ---------------------------------------------------------------- home exercises

const chinNod: PlanExercise = {
  id: 'chin-nod',
  name: { en: 'Lying deep neck flexor (chin nod)', ar: 'إيماءة الذقن مستلقيًا (العضلات العميقة للرقبة)' },
  dose: { en: '2 × 8–10, hold 5 s', ar: '2 × 8–10، ثبّت 5 ثوانٍ' },
  steps: [
    { en: 'Lie on your back, knees bent; a thin towel under the head is fine.', ar: 'استلقِ على ظهرك والركبتان مثنيتان، ويمكنك وضع منشفة رقيقة تحت الرأس.' },
    { en: 'Make a very small “yes” nod without lifting the head.', ar: 'أومئ بالرأس كأنك تقول «نعم» بحركة صغيرة جدًا دون رفع الرأس.' },
    { en: 'Hold with only 20–30% effort; don’t clench the jaw.', ar: 'ثبّت بجهد خفيف (20–30%) ولا تشدّ بالفك.' },
  ],
  tip: { en: 'Skull-base pain, headache or dizziness → stop and get checked.', ar: 'إن زاد الألم أسفل الجمجمة أو ظهر صداع أو دوخة فأوقفه واطلب تقييمًا.' },
  video: 'Supine deep neck flexor chin nod',
};

const neckIsometrics: PlanExercise = {
  id: 'neck-isometrics',
  name: { en: 'Neck isometrics', ar: 'مقاومة الرقبة الثابتة' },
  dose: { en: '5 × 5 s each direction, very light', ar: '5 × 5 ثوانٍ لكل اتجاه، بمقاومة خفيفة جدًا' },
  steps: [
    { en: 'Palm on the forehead; press gently with no actual movement.', ar: 'ضع كفّك على الجبهة وادفع برفق دون أي حركة فعلية.' },
    { en: 'Repeat at the side of the head, then behind it if comfortable.', ar: 'كرر على الجانب ثم خلف الرأس إن كان مريحًا.' },
  ],
  tip: { en: 'Effort ≈ 20–30%. Never push into pain; keep breathing.', ar: 'الجهد 20–30%. لا تدفع حتى الألم ولا تحبس النفس.' },
  video: 'Neck isometrics',
};

const proneYT: PlanExercise = {
  id: 'prone-y-t',
  name: { en: 'Prone Y–T raises', ar: 'رفعات Y و T على البطن' },
  dose: { en: '2 × 8 each shape, no weights', ar: '2 × 8 لكل شكل، بلا أوزان' },
  steps: [
    { en: 'Lie face-down, forehead on a folded towel, neck neutral.', ar: 'استلقِ على بطنك والجبهة على منشفة مطوية والرقبة محايدة.' },
    { en: 'Lift the arms into a “Y” from the shoulder blades; hold 1 s.', ar: 'ارفع الذراعين على شكل Y بحركة من لوحي الكتف وثبّت ثانية.' },
    { en: 'Repeat sideways as a “T”.', ar: 'كرر على شكل T للجانبين.' },
  ],
  tip: { en: 'Don’t lift the head or arch the lower back.', ar: 'لا ترفع الرأس ولا تُقوّس أسفل الظهر.' },
  video: 'Prone Y T raises',
};

const thoracicExtension: PlanExercise = {
  // Id kept from the earlier foam-roller version so logged history stays linked.
  id: 'thoracic-extension',
  name: { en: 'Chair thoracic extension', ar: 'تمدد الصدر الأوسط على الكرسي' },
  dose: { en: '8–10 slow reps · also great as a desk break', ar: '8–10 تكرارات بطيئة · مناسب أيضًا كاستراحة على المكتب' },
  steps: [
    {
      en: 'Sit tall on a chair whose backrest reaches just below your shoulder blades, feet flat.',
      ar: 'اجلس مستقيمًا على كرسي يصل مسنده إلى أسفل لوحي الكتف تقريبًا، والقدمان على الأرض.',
    },
    {
      en: 'Hands behind the head, elbows forward; lean back over the backrest as you exhale, then return.',
      ar: 'ضع يديك خلف رأسك والمرفقان للأمام، ومِل للخلف فوق المسند مع الزفير ثم عُد.',
    },
    {
      en: 'No suitable chair? Lie over a tightly rolled towel placed across the upper back.',
      ar: 'لا يوجد كرسي مناسب؟ استلقِ فوق منشفة ملفوفة بإحكام موضوعة عرضيًا خلف أعلى الظهر.',
    },
  ],
  tip: {
    en: 'Movement comes from the mid-back; keep the head supported and don’t arch the lower back.',
    ar: 'الحركة من منتصف الظهر؛ أبقِ الرأس مسنودًا ولا تُقوّس أسفل الظهر.',
  },
  video: 'Chair thoracic extension',
};

const wallAngel: PlanExercise = {
  id: 'wall-angel',
  name: { en: 'Wall angel', ar: 'ملاك الجدار' },
  dose: { en: '2 × 10 slow reps', ar: '2 × 10 تكرارات بطيئة' },
  steps: [
    { en: 'Back and head near the wall, arms in a “W”.', ar: 'الظهر والرأس قرب الجدار والذراعان على شكل W.' },
    { en: 'Slide the arms up while keeping contact, then lower.', ar: 'انزلق بالذراعين للأعلى مع بقاء التلامس ثم انزل.' },
  ],
  tip: { en: 'Don’t arch the lower back to reach higher.', ar: 'لا تُقوّس أسفل الظهر لتصل أعلى.' },
  video: 'Wall angel',
};

const clamshell: PlanExercise = {
  id: 'clamshell',
  name: { en: 'Clamshell', ar: 'المحار (تقوية الورك الجانبي)' },
  dose: { en: '2 × 15 each side', ar: '2 × 15 لكل جهة' },
  steps: [
    { en: 'Lie on your side, knees bent, feet together.', ar: 'استلقِ على جانبك والركبتان مثنيتان والقدمان متلامستان.' },
    { en: 'Open the top knee without rolling the pelvis back; lower slowly.', ar: 'افتح الركبة العليا دون أن يدور الحوض للخلف ثم أنزلها ببطء.' },
  ],
  tip: { en: 'Feel it at the side of the glute, not the lower back.', ar: 'الشعور في جانب المؤخرة وليس في أسفل الظهر.' },
  video: 'Clamshell',
};

const adductorRockBack: PlanExercise = {
  id: 'adductor-rock-back',
  name: { en: 'Adductor rock-back', ar: 'هزّ الحوض للخلف (الفخذ الداخلي)' },
  dose: { en: '2 × 10 each side, slowly', ar: '2 × 10 لكل جهة، ببطء' },
  steps: [
    { en: 'On hands and knees, extend one leg out to the side.', ar: 'على اليدين والركبتين، مدّ إحدى الرجلين إلى الجانب.' },
    { en: 'Shift the hips back to a light inner-thigh stretch, then return.', ar: 'حرّك الحوض للخلف حتى شدّ خفيف في الفخذ الداخلي ثم ارجع.' },
  ],
  tip: { en: 'Deep hip or groin pain → stop.', ar: 'إن ظهر ألم عميق في الورك أو المغبن فأوقفه.' },
  video: 'Adductor rock back',
};

const hipAbduction: PlanExercise = {
  // Id kept from the earlier band version so logged history stays linked.
  id: 'hip-abduction',
  name: { en: 'Side-lying hip abduction + pillow squeeze', ar: 'رفع الرجل جانبًا + ضغط الوسادة بين الركبتين' },
  dose: {
    en: 'Abduction 2 × 12 each side · squeeze 2 × 8, hold 5 s, if pain-free',
    ar: 'رفع 2 × 12 لكل جهة · ضغط 2 × 8، ثبّت 5 ثوانٍ، إن لم يؤلم',
  },
  steps: [
    {
      en: 'Lying on your side, lift the top leg a little and lower slowly.',
      ar: 'على جانبك، ارفع الرجل العليا قليلًا ثم أنزلها ببطء.',
    },
    {
      en: 'Squeeze: on your back, knees bent, a folded pillow between the knees; squeeze gently (30–50%) for 5 s, then relax.',
      ar: 'الضغط: على ظهرك والركبتان مثنيتان ووسادة مطوية بينهما؛ اضغطها برفق (30–50%) لمدة 5 ثوانٍ ثم أرخِ.',
    },
  ],
  tip: {
    en: 'Skip the squeeze if it provokes inner-thigh or groin pain.',
    ar: 'استبعد الضغط إن أثار ألم باطن الفخذ أو المغبن.',
  },
  video: 'Side lying hip abduction',
};

const hipFlexorStretch: PlanExercise = {
  id: 'hip-flexor-stretch',
  name: { en: 'Half-kneeling hip flexor stretch', ar: 'تمدد محرك الورك (نصف الركوع)' },
  dose: { en: '2 × 30–45 s each side', ar: '2 × 30–45 ثانية لكل جهة' },
  steps: [
    { en: 'Kneel on one knee (pad underneath), other foot in front.', ar: 'اركع على ركبة واحدة (على وسادة) والقدم الأخرى أمامك.' },
    { en: 'Squeeze the glute and tuck the pelvis, then shift forward slightly.', ar: 'اضغط المؤخرة وأمِل الحوض للخلف، ثم مِل للأمام قليلًا.' },
  ],
  tip: { en: 'Feel it in the front of the hip, not the lower back.', ar: 'الشعور في مقدمة الورك وليس في الظهر.' },
  video: 'Half kneeling hip flexor stretch',
};

const figure4: PlanExercise = {
  id: 'figure-4',
  name: { en: 'Figure-4 stretch', ar: 'تمدد الرقم 4' },
  dose: { en: '2 × 30–45 s each side', ar: '2 × 30–45 ثانية لكل جهة' },
  steps: [
    { en: 'On your back, cross one ankle over the opposite knee.', ar: 'على ظهرك، ضع كاحل رجل على ركبة الأخرى.' },
    { en: 'Draw the lower thigh toward the chest until the hip stretches.', ar: 'اسحب الفخذ السفلى نحو صدرك حتى تشعر بتمدد مؤخرة الورك.' },
  ],
  tip: { en: 'Keep the head and neck relaxed on the floor.', ar: 'أبقِ الرأس والرقبة مرتخيين على الأرض.' },
  video: 'Figure 4 stretch',
};

const catCow: PlanExercise = {
  id: 'cat-cow',
  name: { en: 'Cat–cow', ar: 'القط والبقرة' },
  dose: { en: '2 × 10 slow reps with breathing', ar: '2 × 10 تكرارات بطيئة مع التنفس' },
  steps: [
    { en: 'Hands under shoulders, knees under hips.', ar: 'اليدان تحت الكتفين والركبتان تحت الحوض.' },
    { en: 'Exhale: round up, tuck the chin. Inhale: lower the belly, lift the chest.', ar: 'زفير: قوّس الظهر وأدخل الذقن. شهيق: أنزل البطن وارفع الصدر.' },
  ],
  tip: { en: 'Comfortable range; don’t force the neck back.', ar: 'مدى مريح دون إجبار الرقبة للخلف.' },
  video: 'Cat cow',
};

const childsPose: PlanExercise = {
  id: 'childs-pose',
  name: { en: 'Child’s pose', ar: 'وضعية الطفل' },
  dose: { en: '2 × 30–45 s', ar: '2 × 30–45 ثانية' },
  steps: [{ en: 'Sit back on your heels, reach forward and breathe into the lower back.', ar: 'اجلس على كعبيك ومدّ اليدين للأمام وتنفس إلى أسفل الظهر.' }],
  video: 'Child’s pose',
};

const gluteBridge: PlanExercise = {
  id: 'glute-bridge',
  name: { en: 'Glute bridge', ar: 'جسر المؤخرة' },
  dose: { en: '3 × 12, hold 2 s at the top', ar: '3 × 12، ثبّت ثانيتين في الأعلى' },
  steps: [
    { en: 'On your back, knees bent, feet hip-width.', ar: 'على ظهرك والركبتان مثنيتان والقدمان بعرض الحوض.' },
    { en: 'Drive through the heels until shoulders, hips and knees line up.', ar: 'ادفع بالكعبين حتى يصبح الجسم خطًا من الكتفين للركبتين.' },
  ],
  tip: { en: 'Don’t over-lift into a lower-back arch.', ar: 'لا تبالغ بالرفع حتى يتقوّس أسفل الظهر.' },
  video: 'Glute bridge',
};

const deadBug: PlanExercise = {
  id: 'dead-bug',
  name: { en: 'Dead bug', ar: 'الخنفساء الميتة' },
  dose: { en: '3 × 8 each side', ar: '3 × 8 لكل جهة' },
  steps: [
    { en: 'On your back, arms up, knees bent 90° over the hips.', ar: 'على ظهرك والذراعان للأعلى والركبتان فوق الحوض بزاوية 90°.' },
    { en: 'Keep the lower back down; lower the opposite arm and leg slowly.', ar: 'ثبّت أسفل الظهر وأنزل الذراع والرجل المتعاكستين ببطء.' },
  ],
  tip: { en: 'If the lower back lifts, shorten the range.', ar: 'إذا انفصل أسفل ظهرك عن الأرض فقلّل المدى.' },
  video: 'Dead bug',
};

const birdDog: PlanExercise = {
  id: 'bird-dog',
  name: { en: 'Bird dog', ar: 'الكلب والطائر' },
  dose: { en: '3 × 8 each side, hold 3 s', ar: '3 × 8 لكل جهة، ثبّت 3 ثوانٍ' },
  steps: [
    { en: 'Hands and knees, neutral spine.', ar: 'على اليدين والركبتين، ظهر محايد.' },
    { en: 'Reach one arm and the opposite leg level with the body; hold.', ar: 'مدّ ذراعًا والرجل المعاكسة بمستوى الجسم وثبّت.' },
  ],
  tip: { en: 'Imagine a glass of water on your lower back.', ar: 'تخيّل كوب ماء على أسفل ظهرك لا يجب أن يقع.' },
  video: 'Bird dog',
};

const plank: PlanExercise = {
  id: 'forearm-plank',
  name: { en: 'Forearm plank', ar: 'البلانك على الساعدين' },
  dose: { en: '3 × 20–40 s', ar: '3 × 20–40 ثانية' },
  steps: [{ en: 'Elbows under shoulders, straight line head to heels; brace abs and glutes.', ar: 'المرفقان تحت الكتفين والجسم خط مستقيم، وشدّ البطن والمؤخرة.' }],
  tip: { en: 'Lower-back pain → go back to dead bug or bird dog.', ar: 'إن آلمك أسفل الظهر فارجع إلى الخنفساء الميتة أو الكلب والطائر.' },
  video: 'Forearm plank',
};

// ---------------------------------------------------------------- gym lifts

const gym = (
  id: string,
  name: string,
  reps: Text,
  tip: Text,
  restSeconds: number,
  nameAr?: string,
): PlanExercise => ({
  id,
  name: { en: name, ar: nameAr ?? name },
  dose: gymDose(reps.en, reps.ar),
  tip,
  video: name,
  restSeconds,
});

const reps = (en: string, ar = en): Text => ({ en, ar });

// ---------------------------------------------------------------- blocks

export const PLAN_BLOCKS: Record<string, PlanBlock> = {
  neck: {
    id: 'neck',
    title: { en: 'Neck & shoulder blades', ar: 'الرقبة ولوح الكتف' },
    icon: 'self_improvement',
    exercises: [chinNod, neckIsometrics, proneYT, thoracicExtension, wallAngel],
  },
  neckShort: {
    id: 'neckShort',
    title: { en: 'Short neck routine', ar: 'روتين رقبة قصير' },
    icon: 'self_improvement',
    exercises: [chinNod, thoracicExtension],
  },
  hips: {
    id: 'hips',
    title: { en: 'Hips & inner thigh', ar: 'الورك والفخذ الداخلي' },
    icon: 'accessibility_new',
    exercises: [clamshell, adductorRockBack, hipAbduction, hipFlexorStretch, figure4],
  },
  core: {
    id: 'core',
    title: { en: 'Core & glutes', ar: 'الجذع والمؤخرة' },
    icon: 'sports_gymnastics',
    exercises: [catCow, gluteBridge, deadBug, birdDog, plank],
  },
  mobility: {
    id: 'mobility',
    title: { en: 'Light movement', ar: 'حركة خفيفة' },
    icon: 'spa',
    exercises: [catCow, hipFlexorStretch, childsPose],
  },
  walk: {
    id: 'walk',
    title: { en: 'Walk', ar: 'المشي' },
    icon: 'directions_walk',
    exercises: [
      {
        id: 'brisk-walk',
        name: { en: 'Brisk walk', ar: 'مشي سريع' },
        dose: { en: '25–30 min', ar: '25–30 دقيقة' },
        video: 'Brisk walking',
      },
    ],
  },
  cardio: {
    id: 'cardio',
    title: { en: 'Cardio', ar: 'كارديو' },
    icon: 'directions_bike',
    exercises: [
      {
        id: 'cardio-session',
        name: { en: 'Bike or elliptical', ar: 'دراجة ثابتة أو إهليلجي' },
        dose: { en: '25–30 min, moderate', ar: '25–30 دقيقة بجهد معتدل' },
        tip: { en: 'Switch to walking if the saddle aggravates the inner thighs.', ar: 'بدّل إلى المشي إن زاد الجلوس على المقعد ألم الفخذ.' },
        video: 'Stationary bike workout beginner',
      },
    ],
  },
  gymA: {
    id: 'gymA',
    title: { en: 'Gym A — back & shoulder blades', ar: 'جيم A — الظهر ولوح الكتف' },
    icon: 'fitness_center',
    exercises: [
      gym('chest-supported-row', 'Chest-supported row', reps('10–12'), { en: 'Neutral neck, eyes down.', ar: 'الرقبة محايدة والنظر للأرض.' }, COMPOUND_REST),
      gym('machine-chest-press', 'Machine chest press', reps('8–12'), { en: 'Head and back supported, neck relaxed.', ar: 'الرأس والظهر مسنودان والرقبة مسترخية.' }, COMPOUND_REST),
      gym('leg-press', 'Leg press', reps('10–12'), { en: 'Don’t let the pelvis curl off the seat.', ar: 'لا تنزل لمدى يرفع الحوض عن المسند.' }, COMPOUND_REST),
      gym('lat-pulldown', 'Neutral-grip lat pulldown', reps('10–12'), { en: 'Pull to the upper chest; no neck jutting.', ar: 'اسحب إلى أعلى الصدر دون دفع الرأس.' }, COMPOUND_REST),
      gym('seated-leg-curl', 'Seated leg curl', reps('12–15'), { en: 'Control the lowering.', ar: 'تحكّم في النزول.' }, ISOLATION_REST),
      gym('face-pull', 'Face pull', reps('15'), { en: 'Light; no shrugging.', ar: 'وزن خفيف دون رفع الكتفين.' }, ISOLATION_REST),
      { ...deadBug, id: 'gym-dead-bug', dose: { en: '2 × 8 each side', ar: '2 × 8 لكل جهة' } },
    ],
  },
  gymB: {
    id: 'gymB',
    title: { en: 'Gym B — glutes, trunk & hips', ar: 'جيم B — الأرداف والجذع والورك' },
    icon: 'fitness_center',
    exercises: [
      gym('goblet-squat', 'Goblet squat', reps('10–12'), { en: 'Comfortable depth for the hips.', ar: 'اعتمد مدى مريحًا للورك.' }, COMPOUND_REST),
      gym('seated-cable-row', 'Seated cable row', reps('10–12'), { en: 'Steady torso, no rocking.', ar: 'جذع ثابت بلا تأرجح.' }, COMPOUND_REST),
      gym('incline-db-press', 'Incline dumbbell press', reps('10'), { en: 'A weight you control without straining the neck.', ar: 'وزن تتحكم به دون شدّ الرقبة.' }, COMPOUND_REST),
      gym('hip-thrust', 'Hip thrust', reps('10–12'), { en: 'Squeeze the glutes without arching.', ar: 'اعصر المؤخرة دون تقويس أسفل الظهر.' }, COMPOUND_REST),
      gym('pallof-press', 'Pallof press', { en: '12 each side', ar: '12 لكل جهة' }, { en: 'Hips and shoulders square.', ar: 'ثبّت الحوض والكتفين للأمام.' }, ISOLATION_REST),
    ],
  },
  gymC: {
    id: 'gymC',
    title: { en: 'Gym C — balance & general strength', ar: 'جيم C — توازن وقوة عامة' },
    icon: 'fitness_center',
    exercises: [
      gym('cable-pull-through', 'Cable pull-through', reps('10'), { en: 'Light; hip hinge with a neutral back.', ar: 'خفيف؛ حركة مفصلية للورك بظهر محايد.' }, COMPOUND_REST),
      gym('cs-db-row', 'Chest-supported dumbbell row', reps('10–12'), { en: 'Slow and controlled.', ar: 'تحكّم وبدون تأرجح.' }, COMPOUND_REST),
      gym('lateral-raise', 'Machine lateral raise', reps('12–15'), { en: 'Don’t hike the shoulders.', ar: 'لا ترفع الكتفين نحو الأذنين.' }, ISOLATION_REST),
      gym('low-step-up', 'Low step-up', { en: '10 each leg', ar: '10 لكل رجل' }, { en: 'Low box first.', ar: 'ارتفاع منخفض في البداية.' }, COMPOUND_REST),
      gym('triceps-pushdown', 'Triceps pushdown', reps('10–12'), { en: 'Elbows pinned at your sides.', ar: 'المرفقان ثابتان بجانب الجسم.' }, ISOLATION_REST),
      gym('db-curl', 'Dumbbell biceps curl', reps('10–12'), { en: 'No swinging.', ar: 'بلا تأرجح.' }, ISOLATION_REST),
      { ...birdDog, id: 'gym-bird-dog', dose: { en: '2 × 8 each side, hold 3 s', ar: '2 × 8 لكل جهة، ثبّت 3 ثوانٍ' } },
    ],
  },
};

/** Weekly schedule from the plan (Saturday-first week). Friday is rest. */
export const PLAN_SCHEDULE: Record<WeekDay, string[]> = {
  6: ['gymA', 'neck'],
  0: ['walk', 'hips'],
  1: ['gymB', 'neckShort'],
  2: ['walk', 'neck', 'core'],
  3: ['gymC'],
  4: ['cardio', 'mobility'],
  5: [],
};

export function blocksForDay(day: WeekDay): PlanBlock[] {
  return PLAN_SCHEDULE[day].map((id) => PLAN_BLOCKS[id]);
}

export function localize(text: Text, language: Language): string {
  return language === 'ar' ? text.ar : text.en;
}

/** Unique exercise ids across the given blocks (an exercise may appear in more than one). */
export function exerciseIdsOf(blocks: PlanBlock[]): Set<string> {
  return new Set(blocks.flatMap((b) => b.exercises.map((e) => e.id)));
}

export function videoSearchUrl(exercise: PlanExercise): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${exercise.video} exercise proper form`)}`;
}

/**
 * Habits the "add to my habits" button creates — one per recurring part of the plan.
 * Finishing every exercise of a habit's `blocks` scheduled today ticks the habit off too.
 */
export interface PlanHabitTemplate {
  title: Text;
  category: Exclude<HabitCategory, 'custom'>;
  schedule: WeekDay[];
  blocks: string[];
}

export const PLAN_HABITS: PlanHabitTemplate[] = [
  {
    title: { en: 'Gym — full body', ar: 'الجيم — جسم كامل' },
    category: 'exercise',
    schedule: [1, 3, 6],
    blocks: ['gymA', 'gymB', 'gymC'],
  },
  {
    title: { en: 'Neck routine', ar: 'روتين الرقبة' },
    category: 'health',
    schedule: [1, 2, 6],
    blocks: ['neck', 'neckShort'],
  },
  {
    title: { en: 'Walk / cardio 25–30 min', ar: 'مشي / كارديو 25–30 دقيقة' },
    category: 'exercise',
    schedule: [0, 2, 4],
    blocks: ['walk', 'cardio'],
  },
  {
    title: { en: 'Hips & core routine', ar: 'روتين الورك والجذع' },
    category: 'health',
    schedule: [0, 2],
    blocks: ['hips', 'core'],
  },
];
