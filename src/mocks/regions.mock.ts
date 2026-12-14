import { BulgarianRegion, type IRegion } from '../types';

export const MOCK_REGIONS: IRegion[] = [
  { code: BulgarianRegion.BLAGOEVGRAD, name: 'Blagoevgrad', nameBg: 'Благоевград', flagPath: '/regions/flags/blagoevgrad.png' },
  { code: BulgarianRegion.BURGAS, name: 'Burgas', nameBg: 'Бургас', flagPath: '/regions/flags/burgas.png' },
  { code: BulgarianRegion.DOBRICH, name: 'Dobrich', nameBg: 'Добрич', flagPath: '/regions/flags/dobrich.png' },
  { code: BulgarianRegion.GABROVO, name: 'Gabrovo', nameBg: 'Габрово', flagPath: '/regions/flags/gabrovo.png' },
  { code: BulgarianRegion.HASKOVO, name: 'Haskovo', nameBg: 'Хасково', flagPath: '/regions/flags/haskovo.png' },
  { code: BulgarianRegion.KARDZHALI, name: 'Kardzhali', nameBg: 'Кърджали', flagPath: '/regions/flags/kardzhali.png' },
  { code: BulgarianRegion.KYUSTENDIL, name: 'Kyustendil', nameBg: 'Кюстендил', flagPath: '/regions/flags/kyustendil.png' },
  { code: BulgarianRegion.LOVECH, name: 'Lovech', nameBg: 'Ловеч', flagPath: '/regions/flags/lovech.png' },
  { code: BulgarianRegion.MONTANA, name: 'Montana', nameBg: 'Монтана', flagPath: '/regions/flags/montana.png' },
  { code: BulgarianRegion.PAZARDZHIK, name: 'Pazardzhik', nameBg: 'Пазарджик', flagPath: '/regions/flags/pazardzhik.png' },
  { code: BulgarianRegion.PERNIK, name: 'Pernik', nameBg: 'Перник', flagPath: '/regions/flags/pernik.png' },
  { code: BulgarianRegion.PLEVEN, name: 'Pleven', nameBg: 'Плевен', flagPath: '/regions/flags/pleven.png' },
  { code: BulgarianRegion.PLOVDIV, name: 'Plovdiv', nameBg: 'Пловдив', flagPath: '/regions/flags/plovdiv.png' },
  { code: BulgarianRegion.RAZGRAD, name: 'Razgrad', nameBg: 'Разград', flagPath: '/regions/flags/razgrad.png' },
  { code: BulgarianRegion.RUSE, name: 'Ruse', nameBg: 'Русе', flagPath: '/regions/flags/ruse.png' },
  { code: BulgarianRegion.SHUMEN, name: 'Shumen', nameBg: 'Шумен', flagPath: '/regions/flags/shumen.png' },
  { code: BulgarianRegion.SILISTRA, name: 'Silistra', nameBg: 'Силистра', flagPath: '/regions/flags/silistra.png' },
  { code: BulgarianRegion.SLIVEN, name: 'Sliven', nameBg: 'Сливен', flagPath: '/regions/flags/sliven.png' },
  { code: BulgarianRegion.SMOLYAN, name: 'Smolyan', nameBg: 'Смолян', flagPath: '/regions/flags/smolyan.png' },
  { code: BulgarianRegion.SOFIA, name: 'Sofia Province', nameBg: 'Софийска област', flagPath: '/regions/flags/sofia.png' },
  { code: BulgarianRegion.SOFIA_CITY, name: 'Sofia (City)', nameBg: 'София-град', flagPath: '/regions/flags/sofia.png' },
  { code: BulgarianRegion.STARA_ZAGORA, name: 'Stara Zagora', nameBg: 'Стара Загора', flagPath: '/regions/flags/stara_zagora.png' },
  { code: BulgarianRegion.TARGOVISHTE, name: 'Targovishte', nameBg: 'Търговище', flagPath: '/regions/flags/targovishte.png' },
  { code: BulgarianRegion.VARNA, name: 'Varna', nameBg: 'Варна', flagPath: '/regions/flags/varna.png' },
  { code: BulgarianRegion.VELIKO_TARNOVO, name: 'Veliko Tarnovo', nameBg: 'Велико Търново', flagPath: '/regions/flags/veliko_tarnovo.png' },
  { code: BulgarianRegion.VIDIN, name: 'Vidin', nameBg: 'Видин', flagPath: '/regions/flags/vidin.png' },
  { code: BulgarianRegion.VRATSA, name: 'Vratsa', nameBg: 'Враца', flagPath: '/regions/flags/vratza.png' },
  { code: BulgarianRegion.YAMBOL, name: 'Yambol', nameBg: 'Ямбол', flagPath: '/regions/flags/yambol.png' },
];

export const REGION_BY_CODE: Record<BulgarianRegion, IRegion> =
  MOCK_REGIONS.reduce(
    (acc, region) => {
      acc[region.code] = region;
      return acc;
    },
    {} as Record<BulgarianRegion, IRegion>,
  );
