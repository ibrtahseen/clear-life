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
  /** Gym exercises: the per-set target; the sets and RIR come from the current progression phase. */
  perSet?: Text;
}

export interface PlanBlock {
  id: string;
  title: Text;
  icon: string;
  /** Short guidance shown under the block title. */
  note?: Text;
  exercises: PlanExercise[];
}

const COMPOUND_REST = 120;
const ISOLATION_REST = 75;

const t = (en: string, ar: string): Text => ({ en, ar });
const sameText = (value: string): Text => ({ en: value, ar: value });

// ---------------------------------------------------------------- 8-week progression

export interface ProgressionPhase {
  /** First and last week of the phase; the last phase has no end and holds from then on. */
  fromWeek: number;
  toWeek: number | null;
  sets: Text;
  rir: string;
  note: Text;
}

/** Gym progression. Only gym exercises (those with `perSet`) follow it; home doses stay fixed. */
export const PROGRESSION: ProgressionPhase[] = [
  {
    fromWeek: 1,
    toWeek: 2,
    sets: t('2', '2'),
    rir: '3–4',
    note: t('Starting phase: 2 sets per exercise. Don’t train to failure.', 'مرحلة البداية: مجموعتان لكل تمرين. لا تصل للفشل العضلي.'),
  },
  {
    fromWeek: 3,
    toWeek: 4,
    sets: t('2–3', '2–3'),
    rir: '2–3',
    note: t('Add a third set where it feels good.', 'أضف مجموعة ثالثة حيث يكون ذلك مريحًا.'),
  },
  { fromWeek: 5, toWeek: 6, sets: t('3', '3'), rir: '2', note: t('3 sets per exercise.', '3 مجموعات لكل تمرين.') },
  {
    fromWeek: 7,
    toWeek: null,
    sets: t('3 as needed', '3 حسب الحاجة'),
    rir: '1–3',
    note: t('3 sets as needed.', '3 مجموعات حسب الحاجة.'),
  },
];

export const PLAN_WEEKS = 8;

export function phaseForWeek(week: number): ProgressionPhase {
  return PROGRESSION.find((p) => week >= p.fromWeek && (p.toWeek === null || week <= p.toWeek)) ?? PROGRESSION[0];
}

function doseForPhase(perSet: Text, phase: ProgressionPhase): Text {
  return t(`${phase.sets.en} × ${perSet.en} · RIR ${phase.rir}`, `${phase.sets.ar} × ${perSet.ar} · RIR ${phase.rir}`);
}

/** The dose to show for the given week: gym exercises follow the progression, the rest is fixed. */
export function doseForWeek(exercise: PlanExercise, week: number): Text {
  return exercise.perSet ? doseForPhase(exercise.perSet, phaseForWeek(week)) : exercise.dose;
}

// ---------------------------------------------------------------- neck & upper back

const chinTuck: PlanExercise = {
  id: 'chin-tuck',
  name: sameText('Chin Tuck'),
  dose: t('2 × 10', '2 × 10'),
  steps: [
    t('Sit or stand tall, eyes level.', 'اجلس أو قف مستقيمًا والنظر للأمام.'),
    t('Glide the chin straight back (a “double chin”) without tilting the head.', 'اسحب الذقن للخلف بشكل مستقيم (كأنك تصنع ذقنًا مزدوجة) دون إمالة الرأس.'),
    t('Hold briefly, then relax.', 'ثبّت قليلًا ثم أرخِ.'),
  ],
  tip: t('Gentle effort; don’t press hard.', 'جهد خفيف، ولا تضغط بقوة.'),
  video: 'Chin tuck',
};

const deepNeckFlexor: PlanExercise = {
  // Id kept from the earlier plan so logged history stays linked.
  id: 'chin-nod',
  name: sameText('Deep Neck Flexor Activation'),
  dose: t('2 × 8', '2 × 8'),
  steps: [
    t('Lie on your back, knees bent; a thin towel under the head is fine.', 'استلقِ على ظهرك والركبتان مثنيتان، ويمكنك وضع منشفة رقيقة تحت الرأس.'),
    t('Make a very small “yes” nod without lifting the head.', 'أومئ بالرأس كأنك تقول «نعم» بحركة صغيرة جدًا دون رفع الرأس.'),
    t('Hold with only 20–30% effort; don’t clench the jaw.', 'ثبّت بجهد خفيف (20–30%) ولا تشدّ بالفك.'),
  ],
  tip: t('Headache or dizziness → stop and get checked.', 'إن ظهر صداع أو دوخة فأوقفه واطلب تقييمًا.'),
  video: 'Supine deep neck flexor activation',
};

const neckIsometrics: PlanExercise = {
  id: 'neck-isometrics',
  name: sameText('Neck Isometric'),
  dose: t('3 × 5 s each direction — front, right, left', '3 × 5 ثوانٍ لكل اتجاه — أمام ويمين ويسار'),
  steps: [
    t('Palm on the forehead; press gently with no actual movement.', 'ضع كفّك على الجبهة وادفع برفق دون أي حركة فعلية.'),
    t('Repeat on the right and left side of the head.', 'كرر على الجانب الأيمن ثم الأيسر من الرأس.'),
  ],
  tip: t('Start with the comfortable directions; add backward resistance only if it feels comfortable.', 'ابدأ بالاتجاهات المريحة، ولا تضف مقاومة للخلف إلا إذا كانت مريحة.'),
  video: 'Neck isometrics',
};

const wallSlides: PlanExercise = {
  id: 'wall-slides',
  name: sameText('Wall Slides'),
  dose: t('2 × 10', '2 × 10'),
  steps: [
    t('Forearms on the wall, elbows at shoulder height.', 'الساعدان على الجدار والمرفقان بمستوى الكتفين.'),
    t('Slide the arms up while the shoulder blades move around the ribs, then lower.', 'انزلق بالذراعين للأعلى مع حركة لوحي الكتف حول القفص الصدري ثم انزل.'),
  ],
  tip: t('Don’t shrug toward the ears.', 'لا ترفع الكتفين نحو الأذنين.'),
  video: 'Wall slides',
};

const wallAngels: PlanExercise = {
  id: 'wall-angel',
  name: sameText('Wall Angels'),
  dose: t('2 × 10', '2 × 10'),
  steps: [
    t('Back near the wall, arms in a “W”.', 'الظهر قرب الجدار والذراعان على شكل W.'),
    t('Slide the arms up while keeping contact, then lower.', 'انزلق بالذراعين للأعلى مع بقاء التلامس ثم انزل.'),
  ],
  tip: t('Don’t force the head back to the wall or arch the lower back.', 'لا تُجبر الرأس على لمس الجدار ولا تُقوّس أسفل الظهر.'),
  video: 'Wall angel',
};

const bandPullApart: PlanExercise = {
  id: 'band-pull-apart',
  name: sameText('Band Pull Apart'),
  dose: t('2 × 15', '2 × 15'),
  steps: [
    t('Hold a light band at shoulder height, arms straight.', 'أمسك شريطًا خفيفًا بمستوى الكتفين والذراعان ممدودتان.'),
    t('Pull the band apart by squeezing the shoulder blades, then return slowly.', 'افتح الشريط بضم لوحي الكتف ثم ارجع ببطء.'),
  ],
  tip: t('Ribs down, neck relaxed.', 'الأضلاع للأسفل والرقبة مسترخية.'),
  video: 'Band pull apart',
};

const thoracicExtension: PlanExercise = {
  id: 'thoracic-extension',
  name: sameText('Thoracic Extension'),
  dose: t('8 reps', '8 تكرارات'),
  steps: [
    t('Sit tall on a chair whose backrest reaches just below your shoulder blades.', 'اجلس مستقيمًا على كرسي يصل مسنده إلى أسفل لوحي الكتف تقريبًا.'),
    t('Hands behind the head, elbows forward; lean back over the backrest as you exhale, then return.', 'ضع يديك خلف رأسك والمرفقان للأمام، ومِل للخلف فوق المسند مع الزفير ثم عُد.'),
  ],
  tip: t('Movement comes from the mid-back; keep the head supported.', 'الحركة من منتصف الظهر؛ أبقِ الرأس مسنودًا.'),
  video: 'Chair thoracic extension',
};

const openBook: PlanExercise = {
  id: 'open-book',
  name: sameText('Thoracic Rotation (Open Book)'),
  dose: t('2 × 8 each side', '2 × 8 لكل جهة'),
  steps: [
    t('Lie on your side, knees bent, arms straight in front.', 'استلقِ على جانبك والركبتان مثنيتان والذراعان ممدودتان أمامك.'),
    t('Open the top arm across to the other side, following it with the chest, then return.', 'افتح الذراع العليا للجهة الأخرى مع دوران الصدر ثم ارجع.'),
  ],
  tip: t('Keep the knees together; let the head rest on a pillow.', 'أبقِ الركبتين معًا والرأس على وسادة.'),
  video: 'Open book thoracic rotation',
};

const bandExternalRotation: PlanExercise = {
  id: 'band-external-rotation',
  name: sameText('Band External Rotation'),
  dose: t('2 × 12 each arm', '2 × 12 لكل ذراع'),
  steps: [
    t('Elbow bent 90° at your side, a small towel between elbow and body.', 'المرفق مثني 90° بجانب الجسم ومنشفة صغيرة بينه وبين الجسم.'),
    t('Rotate the forearm outward against the band, then return slowly.', 'دوّر الساعد للخارج ضد الشريط ثم ارجع ببطء.'),
  ],
  video: 'Band external rotation',
};

// ---------------------------------------------------------------- trunk & mobility

const catCamel: PlanExercise = {
  // Id kept from the earlier plan so logged history stays linked.
  id: 'cat-cow',
  name: sameText('Cat-Camel'),
  dose: t('1 × 10', '1 × 10'),
  steps: [
    t('Hands under shoulders, knees under hips.', 'اليدان تحت الكتفين والركبتان تحت الحوض.'),
    t('Slowly round then flatten the back with your breathing.', 'قوّس الظهر ثم أعده ببطء مع التنفس.'),
  ],
  tip: t('Comfortable range; don’t force the neck back.', 'مدى مريح دون إجبار الرقبة للخلف.'),
  video: 'Cat camel',
};

const birdDog: PlanExercise = {
  id: 'bird-dog',
  name: sameText('Bird Dog'),
  dose: t('2 × 8 each side', '2 × 8 لكل جهة'),
  steps: [
    t('Hands and knees, neutral spine.', 'على اليدين والركبتين، ظهر محايد.'),
    t('Reach one arm and the opposite leg level with the body; hold.', 'مدّ ذراعًا والرجل المعاكسة بمستوى الجسم وثبّت.'),
  ],
  tip: t('Imagine a glass of water on your lower back.', 'تخيّل كوب ماء على أسفل ظهرك لا يجب أن يقع.'),
  video: 'Bird dog',
};

const deadBug: PlanExercise = {
  id: 'dead-bug',
  name: sameText('Dead Bug'),
  dose: t('2 × 10 each side', '2 × 10 لكل جهة'),
  steps: [
    t('On your back, arms up, knees bent 90° over the hips.', 'على ظهرك والذراعان للأعلى والركبتان فوق الحوض بزاوية 90°.'),
    t('Keep the lower back down; lower the opposite arm and leg slowly.', 'ثبّت أسفل الظهر وأنزل الذراع والرجل المتعاكستين ببطء.'),
  ],
  tip: t('If the lower back lifts, shorten the range.', 'إذا انفصل أسفل ظهرك عن الأرض فقلّل المدى.'),
  video: 'Dead bug',
};

const chestStretch: PlanExercise = {
  id: 'chest-stretch',
  name: t('Chest stretch', 'تمدد الصدر'),
  dose: t('2 × 20 s', '2 × 20 ثانية'),
  steps: [t('Forearm on a door frame, step through gently until the chest stretches.', 'ضع ساعدك على إطار الباب وتقدّم برفق حتى تشعر بتمدد الصدر.')],
  video: 'Doorway chest stretch',
};

const foamRollerThoracic: PlanExercise = {
  id: 'foam-roller-thoracic',
  name: t('Foam roller thoracic mobility', 'حركة الصدر على Foam Roller'),
  dose: t('8 reps, if comfortable', '8 تكرارات إذا كانت مريحة'),
  steps: [t('Roller across the upper back, hands supporting the head; extend gently over it.', 'الرول عرضيًا خلف أعلى الظهر واليدان تسندان الرأس؛ مِل للخلف فوقه برفق.')],
  tip: t('Skip it if it’s uncomfortable.', 'اتركه إن لم يكن مريحًا.'),
  video: 'Foam roller thoracic extension',
};

const walk = (id: string, en: string, ar: string): PlanExercise => ({
  id,
  name: t('Walk', 'مشي'),
  dose: t(en, ar),
  video: 'Brisk walking',
});

// ---------------------------------------------------------------- gym

/** A gym exercise: `perSet` is the reps (or time) per set; sets × RIR follow the progression phase. */
const gym = (id: string, name: string, perSet: Text, restSeconds: number, tip?: Text): PlanExercise => ({
  id,
  name: sameText(name),
  dose: doseForPhase(perSet, PROGRESSION[0]),
  perSet,
  tip,
  video: name,
  restSeconds,
});

const progressive = (exercise: PlanExercise, id: string, perSet: Text): PlanExercise => ({
  ...exercise,
  id,
  dose: doseForPhase(perSet, PROGRESSION[0]),
  perSet,
});

const sets = (reps: string): Text => sameText(reps);
const setsEach = (reps: string, en: string, ar: string): Text => t(`${reps} ${en}`, `${reps} ${ar}`);

const cableLateralRaise = gym('cable-lateral-raise', 'Cable Lateral Raise', sets('15'), ISOLATION_REST, t('Don’t hike the shoulders.', 'لا ترفع الكتفين نحو الأذنين.'));

// ---------------------------------------------------------------- blocks

export const PLAN_BLOCKS: Record<string, PlanBlock> = {
  warmup: {
    id: 'warmup',
    title: t('Warm-up before the gym', 'الإحماء قبل الجيم'),
    icon: 'local_fire_department',
    exercises: [
      { id: 'warmup-cardio', name: t('Walk or bike', 'مشي أو دراجة'), dose: t('5 min', '5 دقائق'), video: 'Warm up bike' },
      { id: 'warmup-shoulders', name: t('Shoulder mobility', 'حركة الكتفين'), dose: t('10 reps', '10 تكرارات'), video: 'Shoulder mobility warm up' },
      { id: 'warmup-thoracic', name: t('Light thoracic mobility', 'حركات خفيفة للعمود الصدري'), dose: t('A few easy reps', 'تكرارات خفيفة'), video: 'Thoracic mobility warm up' },
      { id: 'warmup-sets', name: t('Warm-up sets', 'مجموعات إحمائية'), dose: t('2 light sets of the first exercise', 'مجموعتان إحمائيتان للتمرين الأول'), video: 'Warm up sets' },
    ],
  },
  upperA: {
    id: 'upperA',
    title: t('Gym — Upper A', 'الجيم — Upper A'),
    icon: 'fitness_center',
    exercises: [
      gym('incline-db-press', 'Incline Dumbbell Press', sets('10'), COMPOUND_REST, t('A weight you control without straining the neck.', 'وزن تتحكم به دون شدّ الرقبة.')),
      gym('chest-supported-row', 'Chest Supported Row', sets('10'), COMPOUND_REST, t('Neutral neck, eyes down.', 'الرقبة محايدة والنظر للأرض.')),
      gym('machine-chest-press', 'Machine Chest Press', sets('12'), COMPOUND_REST),
      gym('lat-pulldown', 'Neutral Grip Lat Pulldown', sets('12'), COMPOUND_REST, t('Pull to the upper chest; no neck jutting.', 'اسحب إلى أعلى الصدر دون دفع الرأس.')),
      cableLateralRaise,
      gym('triceps-pushdown', 'Rope Triceps Pushdown', sets('12'), ISOLATION_REST),
      gym('db-curl', 'Dumbbell Biceps Curl', sets('12'), ISOLATION_REST),
      gym('face-pull', 'Face Pull', sets('15'), ISOLATION_REST, t('Light; no shrugging.', 'وزن خفيف دون رفع الكتفين.')),
    ],
  },
  lowerA: {
    id: 'lowerA',
    title: t('Gym — Lower A', 'الجيم — Lower A'),
    icon: 'fitness_center',
    exercises: [
      gym('hack-squat', 'Hack Squat', sets('10'), COMPOUND_REST),
      gym('romanian-deadlift', 'Romanian Deadlift', sets('10'), COMPOUND_REST, t('If it bothers your lower back, swap it for Hip Thrust.', 'إذا أزعج أسفل ظهرك، استبدله بـ Hip Thrust.')),
      gym('bulgarian-split-squat', 'Bulgarian Split Squat', setsEach('10', 'each leg', 'لكل رجل'), COMPOUND_REST),
      gym('seated-leg-curl', 'Seated Leg Curl', sets('12'), ISOLATION_REST),
      gym('standing-calf-raise', 'Standing Calf Raise', sets('15'), ISOLATION_REST),
      progressive(deadBug, 'gym-dead-bug', t('10 each side', '10 لكل جهة')),
      gym('side-plank', 'Side Plank', t('20 s each side', '20 ثانية لكل جهة'), ISOLATION_REST),
    ],
  },
  upperB: {
    id: 'upperB',
    title: t('Gym — Upper B', 'الجيم — Upper B'),
    icon: 'fitness_center',
    exercises: [
      gym('flat-db-press', 'Flat Dumbbell Press', sets('10'), COMPOUND_REST),
      gym('cs-machine-row', 'Chest Supported Machine Row', sets('10'), COMPOUND_REST),
      gym('single-arm-cable-row', 'Single Arm Cable Row', sets('12'), COMPOUND_REST),
      gym('landmine-press', 'Landmine Press', sets('10'), COMPOUND_REST),
      gym('rear-delt-fly', 'Rear Delt Fly', sets('15'), ISOLATION_REST),
      cableLateralRaise,
      gym('hammer-curl', 'Hammer Curl', sets('12'), ISOLATION_REST),
      gym('triceps-pushdown', 'Triceps Cable Pushdown', sets('12'), ISOLATION_REST),
    ],
  },
  lowerB: {
    id: 'lowerB',
    title: t('Gym — Lower B', 'الجيم — Lower B'),
    icon: 'fitness_center',
    exercises: [
      gym('leg-press', 'Leg Press', sets('12'), COMPOUND_REST),
      gym('hip-thrust', 'Hip Thrust', sets('10'), COMPOUND_REST, t('Squeeze the glutes without arching.', 'اعصر المؤخرة دون تقويس أسفل الظهر.')),
      gym('walking-lunges', 'Walking Lunges', setsEach('10', 'each leg', 'لكل رجل'), COMPOUND_REST),
      gym('leg-extension', 'Leg Extension', sets('12'), ISOLATION_REST),
      gym('lying-leg-curl', 'Lying Leg Curl', sets('12'), ISOLATION_REST),
      gym('calf-raise', 'Calf Raise', sets('15'), ISOLATION_REST),
      gym('pallof-press', 'Pallof Press', setsEach('12', 'each side', 'لكل جهة'), ISOLATION_REST, t('Hips and shoulders square.', 'ثبّت الحوض والكتفين للأمام.')),
      progressive(birdDog, 'gym-bird-dog', t('8 each side', '8 لكل جهة')),
    ],
  },
  neckA: {
    id: 'neckA',
    title: t('Home — neck & upper back', 'المنزل — الرقبة والظهر العلوي'),
    icon: 'self_improvement',
    note: t('After the gym or at a separate time.', 'بعد الجيم أو في وقت منفصل.'),
    exercises: [
      chinTuck,
      deepNeckFlexor,
      neckIsometrics,
      wallSlides,
      bandPullApart,
      thoracicExtension,
    ],
  },
  neckB: {
    id: 'neckB',
    title: t('Home — neck & upper back', 'المنزل — الرقبة والظهر العلوي'),
    icon: 'self_improvement',
    note: t('After the gym or at a separate time.', 'بعد الجيم أو في وقت منفصل.'),
    exercises: [chinTuck, deepNeckFlexor, neckIsometrics, bandPullApart, wallSlides, openBook],
  },
  trunkA: {
    id: 'trunkA',
    title: t('Home — trunk & mobility', 'المنزل — الجذع والحركة'),
    icon: 'accessibility_new',
    exercises: [walk('walk-short', '10–15 min, light', '10–15 دقيقة، خفيف'), catCamel, birdDog, chestStretch],
  },
  trunkB: {
    id: 'trunkB',
    title: t('Home — recovery & mobility', 'المنزل — تعافٍ وحركة'),
    icon: 'accessibility_new',
    exercises: [walk('walk-short', '10–15 min', '10–15 دقيقة'), chestStretch, foamRollerThoracic],
  },
  rehabFull: {
    id: 'rehabFull',
    title: t('Home session — 20 min', 'جلسة منزلية — 20 دقيقة'),
    icon: 'self_improvement',
    exercises: [
      { ...chinTuck, dose: t('2 × 10, hold 5 s', '2 × 10، تثبيت 5 ثوانٍ') },
      { ...deepNeckFlexor, dose: t('2 × 8, hold 5 s', '2 × 8، تثبيت 5 ثوانٍ') },
      wallAngels,
      { ...thoracicExtension, dose: t('2 × 8', '2 × 8') },
      birdDog,
      bandExternalRotation,
    ],
  },
  rehabLight: {
    id: 'rehabLight',
    title: t('Home — lighter session', 'المنزل — جلسة أخف'),
    icon: 'spa',
    exercises: [
      chinTuck,
      { ...neckIsometrics, dose: t('2 × 5 s each direction — front and sides', '2 × 5 ثوانٍ لكل اتجاه — أمام وجانبين') },
      wallSlides,
      bandPullApart,
      openBook,
      catCamel,
    ],
  },
  walk: {
    id: 'walk',
    title: t('Walk', 'المشي'),
    icon: 'directions_walk',
    exercises: [walk('brisk-walk', '20–30 min, comfortable pace', '20–30 دقيقة بوتيرة مريحة')],
  },
};

/** Each day's headline and focus, as in the weekly table. */
export const PLAN_DAYS: Record<WeekDay, { title: Text; focus: Text }> = {
  6: { title: t('Upper A + home exercises', 'Upper A + تمارين منزلية'), focus: t('Chest, back, shoulders and arms', 'صدر وظهر وأكتاف وذراعان') },
  0: { title: t('Lower A + trunk work', 'Lower A + تمارين الجذع'), focus: t('Legs and trunk muscles', 'أرجل وعضلات الجذع') },
  1: { title: t('Home exercises + walk', 'تمارين منزلية + مشي'), focus: t('Neck and upper-back mobility', 'حركة الرقبة والظهر العلوي') },
  2: { title: t('Rest & light activity', 'راحة ونشاط خفيف'), focus: t('Walking and moving through the day', 'مشي وحركة خلال اليوم') },
  3: { title: t('Upper B + home exercises', 'Upper B + تمارين منزلية'), focus: t('Chest, back, shoulders and arms', 'صدر وظهر وأكتاف وذراعان') },
  4: { title: t('Lower B + trunk work', 'Lower B + تمارين الجذع'), focus: t('Legs, hips and trunk muscles', 'أرجل وورك وعضلات الجذع') },
  5: { title: t('Home exercises + walk', 'تمارين منزلية + مشي'), focus: t('Recovery and light movement', 'تعافٍ وحركة خفيفة') },
};

/** What the plan is built around, shown above the rules. */
export const PLAN_INTRO: Text = t(
  'A weekly program that combines muscle building in the gym with neck, upper-back and trunk exercises at home, spread so the home work doesn’t pile on top of resistance-training fatigue.',
  'برنامج أسبوعي يجمع بين بناء العضلات في الجيم وتمارين الرقبة والظهر العلوي والجذع في المنزل، مع توزيع الأحمال بحيث لا تتراكم التمارين المنزلية فوق إجهاد تمارين المقاومة.',
);

/** Rules not to compromise on. */
export const PLAN_RULES: Text[] = [
  t('No neck harness or weights on the head.', 'لا تستخدم Neck Harness أو أوزانًا على الرأس.'),
  t('Don’t force the neck to look up.', 'لا تجبر الرقبة على النظر للأعلى.'),
  t('Don’t train to failure in the first two weeks.', 'لا تتدرب حتى الفشل العضلي في أول أسبوعين.'),
  t('If pain increases and lasts into the next day, reduce the load or volume.', 'إذا زاد الألم واستمر إلى اليوم التالي، قلل الحمل أو حجم التدريب.'),
  t('New weakness or numbness → stop the exercise and get a medical assessment.', 'إذا ظهر ضعف أو تنميل جديد، أوقف التمرين واطلب تقييمًا طبيًا.'),
  t('You don’t need to do the full home routine twice a day.', 'لا تحتاج إلى أداء التمارين المنزلية كاملة مرتين يوميًا.'),
];

/** Weekly schedule (Saturday-first week). Tuesday is rest. */
export const PLAN_SCHEDULE: Record<WeekDay, string[]> = {
  6: ['warmup', 'upperA', 'neckA'],
  0: ['warmup', 'lowerA', 'trunkA'],
  1: ['rehabFull', 'walk'],
  2: [],
  3: ['warmup', 'upperB', 'neckB'],
  4: ['warmup', 'lowerB', 'trunkB'],
  5: ['rehabLight', 'walk'],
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
  /** Earlier titles, so habits added under an old name stay linked. */
  formerTitles?: string[];
}

export const PLAN_HABITS: PlanHabitTemplate[] = [
  {
    title: t('Gym — upper / lower', 'الجيم — علوي / سفلي'),
    category: 'exercise',
    schedule: [6, 0, 3, 4],
    blocks: ['warmup', 'upperA', 'lowerA', 'upperB', 'lowerB'],
  },
  {
    title: t('Neck & upper-back routine', 'روتين الرقبة والظهر العلوي'),
    formerTitles: ['Neck & upper-back rehab', 'تأهيل الرقبة والظهر العلوي'],
    category: 'health',
    schedule: [6, 1, 3, 5],
    blocks: ['neckA', 'neckB', 'rehabFull', 'rehabLight'],
  },
  {
    title: t('Trunk & mobility', 'الجذع والحركة'),
    category: 'health',
    schedule: [0, 4],
    blocks: ['trunkA', 'trunkB'],
  },
  {
    title: t('Walk 20–30 min', 'مشي 20–30 دقيقة'),
    category: 'exercise',
    schedule: [1, 5],
    blocks: ['walk'],
  },
];
