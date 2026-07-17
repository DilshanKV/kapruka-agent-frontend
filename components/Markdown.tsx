import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * Renders the assistant `reply` as GitHub-flavored Markdown.
 * Styling is scoped via the `md` class (see globals.css).
 */
export default function Markdown({ children }: { children: string }) {
  return (
    <div className="md text-sm leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: (props) => (
            <a
              {...props}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 underline underline-offset-2 hover:text-emerald-800 dark:text-emerald-400"
            />
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
