// Convert Markdown `reply` text into plain text suitable for text-to-speech.
export function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ") // fenced code blocks
    .replace(/`([^`]+)`/g, "$1") // inline code
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // images
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // links → link text
    .replace(/^\s{0,3}#{1,6}\s+/gm, "") // headings
    .replace(/(\*\*|__)(.*?)\1/g, "$2") // bold
    .replace(/(\*|_)(.*?)\1/g, "$2") // italic
    .replace(/^\s*>\s?/gm, "") // blockquotes
    .replace(/^\s*([-*+]|\d+\.)\s+/gm, "") // list markers
    .replace(/\|/g, " ") // table pipes
    .replace(/\s+/g, " ") // collapse whitespace
    .trim();
}
