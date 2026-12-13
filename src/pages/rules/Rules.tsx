import { useTranslation } from 'react-i18next';
import Card from '../../components/card/Card';
import SectionBanner from '../../components/section-banner/SectionBanner';
import RulesSection, { type RuleBlock } from './components/RulesSection';

export function Rules() {
  const { t } = useTranslation();

  const submissionBlocks: RuleBlock[] = [
    {
      title: t('rules.submission.video.title'),
      items: [
        { text: t('rules.submission.video.item1') },
        { text: t('rules.submission.video.item2') },
        { text: t('rules.submission.video.item3') },
      ],
    },
    {
      title: t('rules.submission.hacks.title'),
      items: [
        { text: t('rules.submission.hacks.item1') },
        { text: t('rules.submission.hacks.item2') },
      ],
    },
    {
      title: t('rules.submission.officialCopy.title'),
      items: [
        { text: t('rules.submission.officialCopy.item1') },
        { text: t('rules.submission.officialCopy.item2') },
      ],
    },
  ];

  const placementBlocks: RuleBlock[] = [
    {
      title: t('rules.placement.extreme.title'),
      lead: t('rules.placement.extreme.lead'),
      items: [
        { text: t('rules.placement.extreme.item1') },
        { text: t('rules.placement.extreme.item2') },
        { text: t('rules.placement.extreme.item3') },
      ],
    },
    {
      title: t('rules.placement.unacceptable.title'),
      items: [
        { text: t('rules.placement.unacceptable.item1') },
        { text: t('rules.placement.unacceptable.item2') },
      ],
    },
    {
      title: t('rules.placement.unrated.title'),
      lead: t('rules.placement.unrated.lead'),
      items: [
        { text: t('rules.placement.unrated.item1') },
        { text: t('rules.placement.unrated.item2') },
      ],
    },
  ];

  const additionalBlocks: RuleBlock[] = [
    {
      title: t('rules.additional.twoPlayer.title'),
      items: [{ text: t('rules.additional.twoPlayer.item1') }],
    },
    {
      title: t('rules.additional.ldm.title'),
      items: [
        { text: t('rules.additional.ldm.item1') },
        {
          text: t('rules.additional.ldm.item2'),
          subItems: [
            t('rules.additional.ldm.sub1'),
            t('rules.additional.ldm.sub2'),
          ],
        },
      ],
    },
  ];

  return (
    <div className="bgdl-container py-8 sm:py-12 flex flex-col gap-10 sm:gap-12">
      {/* Intro Section */}
      <section className="flex flex-col gap-5">
        <SectionBanner title={t('rules.pageTitle')} />

        <Card variant="box" className="p-5 sm:p-8">
          <Card
            variant="content"
            className="px-6 sm:px-12 py-8 sm:py-10 text-center flex flex-col gap-2"
          >
            <p className="text-white/90 text-sm sm:text-base font-normal leading-7 max-w-3xl mx-auto">
              {t('rules.introLine1')}
            </p>
            <p className="text-white/90 text-sm sm:text-base font-normal leading-7 max-w-3xl mx-auto">
              {t('rules.introLine2')}
            </p>
            <p className="text-white/90 text-sm sm:text-base font-normal leading-7 max-w-3xl mx-auto">
              {t('rules.introLine3')}
            </p>
          </Card>
        </Card>
      </section>

      <RulesSection
        title={t('rules.submission.sectionTitle')}
        blocks={submissionBlocks}
      />

      <RulesSection
        title={t('rules.placement.sectionTitle')}
        blocks={placementBlocks}
      />

      <RulesSection
        title={t('rules.additional.sectionTitle')}
        blocks={additionalBlocks}
      />
    </div>
  );
}

export default Rules;
