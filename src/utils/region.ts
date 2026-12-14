import { BulgarianRegion, Locale, type IRegion } from '../types';

export const REGION_BG_NAMES: Record<BulgarianRegion, string> = {
  [BulgarianRegion.BLAGOEVGRAD]: 'Благоевград',
  [BulgarianRegion.BURGAS]: 'Бургас',
  [BulgarianRegion.DOBRICH]: 'Добрич',
  [BulgarianRegion.GABROVO]: 'Габрово',
  [BulgarianRegion.HASKOVO]: 'Хасково',
  [BulgarianRegion.KARDZHALI]: 'Кърджали',
  [BulgarianRegion.KYUSTENDIL]: 'Кюстендил',
  [BulgarianRegion.LOVECH]: 'Ловеч',
  [BulgarianRegion.MONTANA]: 'Монтана',
  [BulgarianRegion.PAZARDZHIK]: 'Пазарджик',
  [BulgarianRegion.PERNIK]: 'Перник',
  [BulgarianRegion.PLEVEN]: 'Плевен',
  [BulgarianRegion.PLOVDIV]: 'Пловдив',
  [BulgarianRegion.RAZGRAD]: 'Разград',
  [BulgarianRegion.RUSE]: 'Русе',
  [BulgarianRegion.SHUMEN]: 'Шумен',
  [BulgarianRegion.SILISTRA]: 'Силистра',
  [BulgarianRegion.SLIVEN]: 'Сливен',
  [BulgarianRegion.SMOLYAN]: 'Смолян',
  [BulgarianRegion.SOFIA]: 'Софийска област',
  [BulgarianRegion.SOFIA_CITY]: 'София-град',
  [BulgarianRegion.STARA_ZAGORA]: 'Стара Загора',
  [BulgarianRegion.TARGOVISHTE]: 'Търговище',
  [BulgarianRegion.VARNA]: 'Варна',
  [BulgarianRegion.VELIKO_TARNOVO]: 'Велико Търново',
  [BulgarianRegion.VIDIN]: 'Видин',
  [BulgarianRegion.VRATSA]: 'Враца',
  [BulgarianRegion.YAMBOL]: 'Ямбол',
};

export function getRegionDisplayName(
  region: IRegion | null | undefined,
  language?: string,
): string {
  if (!region) return '';
  const isBg = !language?.toLowerCase().startsWith(Locale.EN);
  if (isBg) {
    return region.nameBg || REGION_BG_NAMES[region.code] || region.name;
  }
  return region.name;
}
