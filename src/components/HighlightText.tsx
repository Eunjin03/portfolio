import React from 'react';

interface HighlightTextProps {
  text: string;
  highlights?: string[];
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Renders plain text with specified phrases visually emphasized via <mark className="text-highlight">.
 * Never injects raw HTML or exposes Markdown syntax.
 */
export function HighlightText({ text, highlights }: HighlightTextProps) {
  const validHighlights = (highlights ?? [])
    .map((h) => h.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  if (validHighlights.length === 0) {
    return <>{text}</>;
  }

  const pattern = new RegExp(
    `(${validHighlights.map(escapeRegExp).join('|')})`,
    'g'
  );
  const parts = text.split(pattern);
  const highlightSet = new Set(validHighlights);

  return (
    <>
      {parts.map((part, idx) =>
        highlightSet.has(part) ? (
          <mark key={idx} className="text-highlight">
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}
