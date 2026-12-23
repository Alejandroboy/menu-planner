import { YieldKind } from '@prisma/client';

export type StarterUnit = {
  name: string;
  gramsPerUnit: number | null;
};

export type StarterProcessingType = {
  name: string;
  yieldKind: YieldKind;
};

export type StarterIngredient = {
  name: string;
  unit: string;
  gramsPerUnit: number;
  lossCold: number;
  lossFry: number;
  lossBoil: number;
  lossBake: number;
};

export type StarterRecipeRow = {
  ingredient: string;
  grossWeightG: number;
  applyColdProcessing: boolean;
  yieldKind: YieldKind;
};

export type StarterRecipe = {
  name: string;
  portionWeightG: number;
  defaultServings: number;
  ingredients: StarterRecipeRow[];
};

export const STARTER_UNITS: StarterUnit[] = [
  { name: 'гр.', gramsPerUnit: 1 },
  { name: 'кг.', gramsPerUnit: 1000 },
  { name: 'шт.', gramsPerUnit: null },
  { name: 'л.', gramsPerUnit: 1000 },
];

export const STARTER_PROCESSING_TYPES: StarterProcessingType[] = [
  { name: 'Варка', yieldKind: 'BOIL' },
  { name: 'Жарка', yieldKind: 'FRY' },
  { name: 'Запекание', yieldKind: 'BAKE' },
  { name: 'Нет обработки', yieldKind: 'NONE' },
];

export const STARTER_INGREDIENTS: StarterIngredient[] = [
  { name: 'Лук репчатый', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.84, lossFry: 0.5, lossBoil: 0.5, lossBake: 0.5 },
  { name: 'Морковь', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.75, lossFry: 0.7, lossBoil: 0.68, lossBake: 0.7 },
  { name: 'Картофель', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.75, lossFry: 0.7, lossBoil: 0.97, lossBake: 0.8 },
  { name: 'Капуста белокачанная', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.8, lossFry: 0.8, lossBoil: 0.79, lossBake: 0.8 },
  { name: 'Свекла', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.75, lossFry: 0.62, lossBoil: 0.98, lossBake: 0.62 },
  { name: 'Огурцы свежие', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.8, lossFry: 1, lossBoil: 1, lossBake: 1 },
  { name: 'Томаты свежие', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.85, lossFry: 0.63, lossBoil: 0.63, lossBake: 0.63 },
  { name: 'Перец болгарский', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.75, lossFry: 0.78, lossBoil: 0.78, lossBake: 0.78 },
  { name: 'Брокколи', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.97, lossFry: 0.95, lossBoil: 0.95, lossBake: 0.95 },
  { name: 'Капуста цветная', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.7, lossFry: 0.8, lossBoil: 0.7, lossBake: 0.8 },
  { name: 'Шампиньоны свежие', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 0.4, lossBoil: 0.7, lossBake: 0.5 },
  { name: 'Чеснок', unit: 'гр.', gramsPerUnit: 1, lossCold: 0.78, lossFry: 0.6, lossBoil: 0.6, lossBake: 0.6 },
  { name: 'Фасоль стручковая замороженная', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.93, lossFry: 0.95, lossBoil: 0.95, lossBake: 0.95 },
  { name: 'Огурцы соленые', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.8, lossFry: 0.85, lossBoil: 0.85, lossBake: 0.85 },
  { name: 'Тыква', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.7, lossFry: 0.83, lossBoil: 0.83, lossBake: 0.78 },
  { name: 'Яблоки', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.88, lossFry: 0.8, lossBoil: 0.8, lossBake: 0.8 },
  { name: 'Лимон', unit: 'гр.', gramsPerUnit: 1, lossCold: 1, lossFry: 0.6, lossBoil: 0.6, lossBake: 0.6 },
  { name: 'Говядина мякоть', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.95, lossFry: 0.65, lossBoil: 0.62, lossBake: 0.6 },
  { name: 'Фарш говяжий', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 0.7, lossBoil: 0.7, lossBake: 0.7 },
  { name: 'Курица филе', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.94, lossFry: 0.75, lossBoil: 0.8, lossBake: 0.8 },
  { name: 'Свинина мякоть', unit: 'кг.', gramsPerUnit: 1000, lossCold: 0.95, lossFry: 0.78, lossBoil: 0.6, lossBake: 0.78 },
  { name: 'Яйцо куриное', unit: 'шт.', gramsPerUnit: 50, lossCold: 0.88, lossFry: 0.92, lossBoil: 0.9, lossBake: 0.9 },
  { name: 'Молоко', unit: 'л.', gramsPerUnit: 1029, lossCold: 1, lossFry: 0.85, lossBoil: 0.85, lossBake: 0.7 },
  { name: 'Сметана', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 0.67, lossBoil: 0.8, lossBake: 0.67 },
  { name: 'Сливки', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 0.34, lossBoil: 0.88, lossBake: 0.88 },
  { name: 'Масло сливочное', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 1, lossBoil: 1, lossBake: 1 },
  { name: 'Сыр твердый', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 1, lossBoil: 1, lossBake: 0.77 },
  { name: 'Творог', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 1, lossBoil: 1, lossBake: 1 },
  { name: 'Овсяные хлопья', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 1, lossBoil: 2.5, lossBake: 1 },
  { name: 'Крупа гречневая', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 1, lossBoil: 2.1, lossBake: 1 },
  { name: 'Рис', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 1, lossBoil: 2.8, lossBake: 1 },
  { name: 'Крупа перловая', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 1, lossBoil: 3, lossBake: 1 },
  { name: 'Крупа пшенная', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 1, lossBoil: 2.5, lossBake: 1 },
  { name: 'Лапша', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 1, lossBoil: 2.28, lossBake: 1 },
  { name: 'Мука пшеничная', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 1, lossBoil: 1, lossBake: 1 },
  { name: 'Хлеб', unit: 'кг.', gramsPerUnit: 1000, lossCold: 1, lossFry: 1, lossBoil: 1, lossBake: 1 },
  { name: 'Томатная паста', unit: 'гр.', gramsPerUnit: 1, lossCold: 1, lossFry: 0.75, lossBoil: 0.9, lossBake: 0.75 },
  { name: 'Растительное масло', unit: 'гр.', gramsPerUnit: 1, lossCold: 1, lossFry: 0.8, lossBoil: 0.8, lossBake: 0.8 },
  { name: 'Уксус', unit: 'л.', gramsPerUnit: 1000, lossCold: 1, lossFry: 1, lossBoil: 1, lossBake: 1 },
  { name: 'Вода', unit: 'л.', gramsPerUnit: 1000, lossCold: 1, lossFry: 1, lossBoil: 0.88, lossBake: 1 },
];

export const STARTER_RECIPES: StarterRecipe[] = [
  {
    name: 'Каша овсяная',
    portionWeightG: 200,
    defaultServings: 15,
    ingredients: [
      { ingredient: 'Овсяные хлопья', grossWeightG: 60, applyColdProcessing: false, yieldKind: 'BOIL' },
      { ingredient: 'Вода', grossWeightG: 100, applyColdProcessing: false, yieldKind: 'BOIL' },
    ],
  },
  {
    name: 'Омлет',
    portionWeightG: 119,
    defaultServings: 20,
    ingredients: [
      { ingredient: 'Яйцо куриное', grossWeightG: 100, applyColdProcessing: true, yieldKind: 'BAKE' },
      { ingredient: 'Молоко', grossWeightG: 50, applyColdProcessing: false, yieldKind: 'BAKE' },
      { ingredient: 'Масло сливочное', grossWeightG: 5, applyColdProcessing: false, yieldKind: 'NONE' },
    ],
  },
  {
    name: 'Салат из помидоров и огурцов',
    portionWeightG: 126,
    defaultServings: 22,
    ingredients: [
      { ingredient: 'Томаты свежие', grossWeightG: 70, applyColdProcessing: true, yieldKind: 'NONE' },
      { ingredient: 'Огурцы свежие', grossWeightG: 70, applyColdProcessing: true, yieldKind: 'NONE' },
      { ingredient: 'Сметана', grossWeightG: 10, applyColdProcessing: false, yieldKind: 'NONE' },
    ],
  },
  {
    name: 'Салат из капусты',
    portionWeightG: 162,
    defaultServings: 30,
    ingredients: [
      { ingredient: 'Капуста белокачанная', grossWeightG: 100, applyColdProcessing: true, yieldKind: 'NONE' },
      { ingredient: 'Морковь', grossWeightG: 50, applyColdProcessing: true, yieldKind: 'NONE' },
      { ingredient: 'Яблоки', grossWeightG: 50, applyColdProcessing: true, yieldKind: 'NONE' },
      { ingredient: 'Лимон', grossWeightG: 1, applyColdProcessing: true, yieldKind: 'NONE' },
    ],
  },
  {
    name: 'Борщ',
    portionWeightG: 318,
    defaultServings: 33,
    ingredients: [
      { ingredient: 'Капуста белокачанная', grossWeightG: 30, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Свекла', grossWeightG: 40, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Картофель', grossWeightG: 52, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Морковь', grossWeightG: 16, applyColdProcessing: true, yieldKind: 'FRY' },
      { ingredient: 'Лук репчатый', grossWeightG: 9, applyColdProcessing: true, yieldKind: 'FRY' },
      { ingredient: 'Томатная паста', grossWeightG: 9, applyColdProcessing: false, yieldKind: 'FRY' },
      { ingredient: 'Лимон', grossWeightG: 3, applyColdProcessing: true, yieldKind: 'NONE' },
      { ingredient: 'Вода', grossWeightG: 200, applyColdProcessing: false, yieldKind: 'BOIL' },
      { ingredient: 'Говядина мякоть', grossWeightG: 40, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Сметана', grossWeightG: 10, applyColdProcessing: false, yieldKind: 'NONE' },
    ],
  },
  {
    name: 'Суп с фрикадельками',
    portionWeightG: 305,
    defaultServings: 30,
    ingredients: [
      { ingredient: 'Фарш говяжий', grossWeightG: 80, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Вода', grossWeightG: 200, applyColdProcessing: false, yieldKind: 'BOIL' },
      { ingredient: 'Картофель', grossWeightG: 60, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Морковь', grossWeightG: 50, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Лук репчатый', grossWeightG: 10, applyColdProcessing: true, yieldKind: 'BOIL' },
    ],
  },
  {
    name: 'Рассольник',
    portionWeightG: 301,
    defaultServings: 20,
    ingredients: [
      { ingredient: 'Картофель', grossWeightG: 50, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Крупа перловая', grossWeightG: 7, applyColdProcessing: false, yieldKind: 'BOIL' },
      { ingredient: 'Морковь', grossWeightG: 20, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Лук репчатый', grossWeightG: 10, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Огурцы соленые', grossWeightG: 30, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Масло сливочное', grossWeightG: 5, applyColdProcessing: false, yieldKind: 'NONE' },
      { ingredient: 'Вода', grossWeightG: 200, applyColdProcessing: false, yieldKind: 'BOIL' },
      { ingredient: 'Сметана', grossWeightG: 10, applyColdProcessing: false, yieldKind: 'NONE' },
      { ingredient: 'Говядина мякоть', grossWeightG: 30, applyColdProcessing: true, yieldKind: 'BOIL' },
    ],
  },
  {
    name: 'Греча с грибами',
    portionWeightG: 237,
    defaultServings: 33,
    ingredients: [
      { ingredient: 'Крупа гречневая', grossWeightG: 70, applyColdProcessing: false, yieldKind: 'BOIL' },
      { ingredient: 'Шампиньоны свежие', grossWeightG: 125, applyColdProcessing: true, yieldKind: 'FRY' },
      { ingredient: 'Лук репчатый', grossWeightG: 48, applyColdProcessing: true, yieldKind: 'FRY' },
      { ingredient: 'Сливки', grossWeightG: 23, applyColdProcessing: false, yieldKind: 'BOIL' },
    ],
  },
  {
    name: 'Пюре картофельное',
    portionWeightG: 164,
    defaultServings: 22,
    ingredients: [
      { ingredient: 'Картофель', grossWeightG: 150, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Молоко', grossWeightG: 40, applyColdProcessing: false, yieldKind: 'NONE' },
      { ingredient: 'Масло сливочное', grossWeightG: 15, applyColdProcessing: false, yieldKind: 'NONE' },
    ],
  },
  {
    name: 'Гуляш',
    portionWeightG: 125,
    defaultServings: 22,
    ingredients: [
      { ingredient: 'Говядина мякоть', grossWeightG: 90, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Вода', grossWeightG: 50, applyColdProcessing: false, yieldKind: 'BOIL' },
      { ingredient: 'Лук репчатый', grossWeightG: 15, applyColdProcessing: true, yieldKind: 'FRY' },
      { ingredient: 'Морковь', grossWeightG: 15, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Томатная паста', grossWeightG: 10, applyColdProcessing: false, yieldKind: 'BOIL' },
      { ingredient: 'Мука пшеничная', grossWeightG: 5, applyColdProcessing: true, yieldKind: 'FRY' },
    ],
  },
  {
    name: 'Овощи с фаршем в сметане',
    portionWeightG: 230,
    defaultServings: 15,
    ingredients: [
      { ingredient: 'Фасоль стручковая замороженная', grossWeightG: 86, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Брокколи', grossWeightG: 77, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Фарш говяжий', grossWeightG: 69, applyColdProcessing: true, yieldKind: 'FRY' },
      { ingredient: 'Морковь', grossWeightG: 52, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Сметана', grossWeightG: 9, applyColdProcessing: true, yieldKind: 'NONE' },
    ],
  },
  {
    name: 'Лапша с овощами',
    portionWeightG: 200,
    defaultServings: 25,
    ingredients: [
      { ingredient: 'Капуста белокачанная', grossWeightG: 51, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Лапша', grossWeightG: 44, applyColdProcessing: false, yieldKind: 'BOIL' },
      { ingredient: 'Морковь', grossWeightG: 44, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Томаты свежие', grossWeightG: 44, applyColdProcessing: true, yieldKind: 'BOIL' },
      { ingredient: 'Перец болгарский', grossWeightG: 37, applyColdProcessing: true, yieldKind: 'BOIL' },
    ],
  },
];
