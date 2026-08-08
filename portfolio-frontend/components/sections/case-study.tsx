import Markdown from 'react-markdown';
import type { Components } from 'react-markdown';

/**
 * Renders a project's long-form case study.
 *
 * The `.prose-dark` class in globals.css carries most of the styling;
 * these overrides handle the elements that need structure rather than just
 * type — code blocks scroll horizontally instead of widening the page, and
 * external links open safely.
 */
const components: Components = {
  pre: ({ children }) => (
    <pre className="my-6 overflow-x-auto rounded-xl border border-white/[0.06] bg-black/50 p-4 font-mono text-[0.8125rem] leading-relaxed">
      {children}
    </pre>
  ),
  code: ({ className, children, ...props }) => {
    const isBlock = /language-/.test(className ?? '');
    if (isBlock) {
      return (
        <code className="border-0 bg-transparent p-0 text-slate-300" {...props}>
          {children}
        </code>
      );
    }
    return (
      <code
        className="rounded-md border border-white/[0.06] bg-black/40 px-1.5 py-0.5 font-mono text-[0.8125em] text-signal"
        {...props}
      >
        {children}
      </code>
    );
  },
  a: ({ href, children }) => {
    const external = href?.startsWith('http');
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
      >
        {children}
      </a>
    );
  },
  hr: () => <hr className="my-10 border-white/[0.06]" />,
  blockquote: ({ children }) => (
    <blockquote className="my-6 rounded-r-xl border-l-2 border-signal bg-white/[0.02] py-1 pl-5 italic">
      {children}
    </blockquote>
  ),
};

export function CaseStudy({ content }: { content: string }) {
  return (
    <div className="prose-dark">
      <Markdown components={components}>{content}</Markdown>
    </div>
  );
}
