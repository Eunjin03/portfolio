import React from 'react';

export type TooltipPlacement = 'top' | 'top-start' | 'left' | 'bottom';

export interface TooltipProps {
  content: string;
  placement?: TooltipPlacement;
  id?: string;
}

/**
 * Shared Tooltip component unified from existing repository tooltip patterns
 * (.landing__favicon-tooltip, .award-doc-tooltip).
 * Place inside a trigger element carrying the `ui-tooltip-trigger` class.
 */
export function Tooltip({ content, placement = 'top', id }: TooltipProps) {
  return (
    <span
      id={id}
      className={`ui-tooltip ui-tooltip--${placement}`}
      role="tooltip"
    >
      {content}
    </span>
  );
}
