import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import featureDemons from '../../../assets/home/feature-demons.png';
import featureLeaderboard from '../../../assets/home/feature-leaderboard.png';
import featureRules from '../../../assets/home/feature-rules.png';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import Card from '../../../components/card/Card';
import { RoutePage } from '../../../types';

export function HomeFeatureCards() {
  const { t } = useTranslation();

  const cards = [
    {
      key: 'rules',
      image: featureRules,
      prefix: t('home.features.rules.titlePrefix'),
      highlight: t('home.features.rules.titleHighlight'),
      suffix: t('home.features.rules.titleSuffix'),
      description: t('home.features.rules.description'),
      to: RoutePage.RULES,
    },
    {
      key: 'demons',
      image: featureDemons,
      prefix: t('home.features.demons.titlePrefix'),
      highlight: t('home.features.demons.titleHighlight'),
      suffix: t('home.features.demons.titleSuffix'),
      description: t('home.features.demons.description'),
      to: RoutePage.DEMON_LIST,
    },
    {
      key: 'leaderboard',
      image: featureLeaderboard,
      prefix: t('home.features.leaderboard.titlePrefix'),
      highlight: t('home.features.leaderboard.titleHighlight'),
      suffix: t('home.features.leaderboard.titleSuffix'),
      description: t('home.features.leaderboard.description'),
      to: RoutePage.LEADERBOARD,
    },
  ];

  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {cards.map((item) => (
        <Card
          key={item.key}
          variant="box"
          className="p-5 sm:p-6 flex flex-col items-center text-center justify-between gap-5 hover:border-red/60 transition-colors"
        >
          <div className="w-full flex flex-col items-center gap-5">
            <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-box-outline/70 bg-content-box">
              <img
                src={item.image}
                alt={item.highlight}
                loading="lazy"
                className="w-full h-full object-cover object-top"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-box/90 pointer-events-none"
              />
            </div>

            <h3 className="text-white font-semibold text-2xl leading-snug">
              {item.prefix}
              <span className="text-red">{item.highlight}</span>
              {item.suffix}
            </h3>

            <p className="text-text-gray font-light text-sm leading-relaxed">
              {item.description}
            </p>
          </div>

          <Link
            to={item.to}
            className={getButtonClasses('primary', 'md', 'mt-1 min-w-[132px]')}
          >
            {t('home.features.cta')}
          </Link>
        </Card>
      ))}
    </section>
  );
}

export default HomeFeatureCards;
