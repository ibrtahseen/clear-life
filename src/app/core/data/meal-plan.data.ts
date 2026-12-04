import { Text } from './exercise-plan.data';

export interface MealSlot {
  id: string;
  name: Text;
  time: Text;
  /** Share of the day's calories and protein given to this meal (each column sums to 1). */
  calorieShare: number;
  proteinShare: number;
  /** Example meals, written for roughly a 2,700 kcal / 135 g protein day. */
  options: Text[];
}

export const MEAL_SLOTS: MealSlot[] = [
  {
    id: 'breakfast',
    name: { en: 'Breakfast', ar: 'الفطور' },
    time: { en: 'Morning', ar: 'صباحًا' },
    calorieShare: 0.25,
    proteinShare: 0.25,
    options: [
      {
        en: '3 eggs + vegetables and olives + 2 slices whole-grain bread/samoon + yoghurt or labneh',
        ar: '3 بيضات + خضار وزيتون + شريحتا خبز أسمر/صمون + لبن أو لبنة',
      },
      {
        en: '80 g oats cooked in 300 ml milk + 1 banana + a handful of nuts',
        ar: '80 غ شوفان مطبوخ بـ 300 مل حليب + موزة + حفنة مكسرات',
      },
    ],
  },
  {
    id: 'lunch',
    name: { en: 'Lunch', ar: 'الغداء' },
    time: { en: 'Midday', ar: 'الظهر' },
    calorieShare: 0.3,
    proteinShare: 0.3,
    options: [
      {
        en: '150–200 g grilled chicken + 1½ cups cooked rice or bulgur + large salad with olive oil',
        ar: '150–200 غ دجاج مشوي + كوب ونصف رز أو برغل مطبوخ + سلطة كبيرة بزيت الزيتون',
      },
      {
        en: '200 g grilled fish (masgouf/carp) + rice + salad; oily fish twice a week',
        ar: '200 غ سمك مشوي (مسكوف/شبوط) + رز + سلطة؛ السمك الدهني مرتين أسبوعيًا',
      },
    ],
  },
  {
    id: 'snack',
    name: { en: 'Snack / pre-gym', ar: 'سناك / قبل الجيم' },
    time: { en: '60–90 min before training', ar: 'قبل التمرين بـ 60–90 دقيقة' },
    calorieShare: 0.15,
    proteinShare: 0.15,
    options: [
      {
        en: '200 g Greek yoghurt or laban + fruit + a handful of almonds/walnuts',
        ar: '200 غ زبادي يوناني أو لبن + فاكهة + حفنة لوز/جوز',
      },
      { en: 'Milk + banana + oats, or bread with peanut butter', ar: 'حليب + موز + شوفان، أو خبز مع زبدة فول سوداني' },
    ],
  },
  {
    id: 'post-gym',
    name: { en: 'After training', ar: 'بعد التمرين' },
    time: { en: 'Within ~2 h of training', ar: 'خلال ساعتين تقريبًا من التمرين' },
    calorieShare: 0.1,
    proteinShare: 0.15,
    options: [
      { en: 'Protein shake (1 scoop whey) + banana', ar: 'بروتين شيك (سكوب واي) + موزة' },
      { en: 'Tuna sandwich on whole-grain bread', ar: 'ساندويش تونة بخبز أسمر' },
    ],
  },
  {
    id: 'dinner',
    name: { en: 'Dinner', ar: 'العشاء' },
    time: { en: '2–3 h before bed', ar: 'قبل النوم بـ 2–3 ساعات' },
    calorieShare: 0.2,
    proteinShare: 0.15,
    options: [
      {
        en: 'Lentils, chickpeas or beans (ful) with vegetables + bread',
        ar: 'عدس أو حمص أو فول مع خضار + خبز',
      },
      {
        en: 'Eggs, tuna or white cheese with salad and bread; moderate portion',
        ar: 'بيض أو تونة أو جبن أبيض مع سلطة وخبز، بكمية معتدلة',
      },
    ],
  },
];

/** Protein in common foods, to help hit each meal's protein number. */
export const PROTEIN_REFERENCE: { food: Text; protein: number }[] = [
  { food: { en: '1 egg', ar: 'بيضة واحدة' }, protein: 6 },
  { food: { en: '100 g chicken breast (cooked)', ar: '100 غ صدر دجاج مطبوخ' }, protein: 31 },
  { food: { en: '100 g fish (cooked)', ar: '100 غ سمك مطبوخ' }, protein: 22 },
  { food: { en: '1 can tuna (drained, ~120 g)', ar: 'علبة تونة مصفّاة (~120 غ)' }, protein: 28 },
  { food: { en: '200 g Greek yoghurt', ar: '200 غ زبادي يوناني' }, protein: 20 },
  { food: { en: '250 ml milk or laban', ar: '250 مل حليب أو لبن' }, protein: 8 },
  { food: { en: '1 cup cooked lentils / chickpeas', ar: 'كوب عدس / حمص مطبوخ' }, protein: 16 },
  { food: { en: '1 scoop whey protein', ar: 'سكوب بروتين واي' }, protein: 24 },
];
