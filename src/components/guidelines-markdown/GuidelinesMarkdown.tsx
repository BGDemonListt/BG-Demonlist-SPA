import { memo } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { rehypeGuidelinesLayout } from './rehypeGuidelinesLayout';

const GuidelinesMarkdown = memo(function GuidelinesMarkdown({ markdown }: { markdown: string }) {
  return (
    <div className="guidelines-markdown">
      <Markdown skipHtml remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeGuidelinesLayout]}>
        {markdown}
      </Markdown>
    </div>
  );
});

export default GuidelinesMarkdown;
