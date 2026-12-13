import Card from '../../../components/card/Card';
import SectionBanner from '../../../components/section-banner/SectionBanner';

export interface RuleBulletItem {
  text: string;
  subItems?: string[];
}

export interface RuleBlock {
  title: string;
  lead?: string;
  items: RuleBulletItem[];
}

interface RulesSectionProps {
  title: string;
  blocks: RuleBlock[];
}

export function RulesSection({ title, blocks }: RulesSectionProps) {
  return (
    <section className="flex flex-col gap-5">
      <SectionBanner title={title} />

      <Card variant="box" className="p-5 sm:p-8 flex flex-col gap-5">
        {blocks.map((block) => (
          <Card
            key={block.title}
            variant="content"
            className="px-6 sm:px-10 lg:px-16 py-6 sm:py-8 flex flex-col gap-3"
          >
            <h4 className="text-white font-semibold text-base sm:text-lg leading-6">
              {block.title}
            </h4>

            {block.lead && (
              <p className="text-text-gray text-sm sm:text-base font-light leading-6">
                {block.lead}
              </p>
            )}

            <ul className="list-disc pl-5 flex flex-col gap-1.5 text-text-gray text-sm sm:text-base font-light leading-6">
              {block.items.map((item, idx) => (
                <li key={idx}>
                  <span>{item.text}</span>
                  {item.subItems && item.subItems.length > 0 && (
                    <ul className="list-disc pl-5 mt-1.5 flex flex-col gap-1">
                      {item.subItems.map((sub, subIdx) => (
                        <li key={subIdx}>{sub}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </Card>
    </section>
  );
}

export default RulesSection;
