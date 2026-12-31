'use client';

import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export interface LightboxImageItem {
  src: string;
  alt: string;
  caption?: string;
}

interface ImageLightboxModalProps {
  items: LightboxImageItem[];
  index: number;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function ImageLightboxModal({
  items,
  index,
  onClose,
  onNavigate,
}: ImageLightboxModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const current = items[index];
  const hasMultiple = items.length > 1;

  useEffect(() => {
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (hasMultiple && e.key === 'ArrowRight') {
        e.preventDefault();
        onNavigate((index + 1) % items.length);
      } else if (hasMultiple && e.key === 'ArrowLeft') {
        e.preventDefault();
        onNavigate((index - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      prevFocusRef.current?.focus?.();
    };
  }, [hasMultiple, index, items.length, onClose, onNavigate]);

  if (!current || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={current.caption || current.alt || '이미지 확대 보기'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lightbox-dialog">
        <div className="lightbox-header">
          <span className="lightbox-counter">
            {hasMultiple ? `${index + 1} / ${items.length}` : '이미지 확대 보기'}
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            className="lightbox-close-btn"
            onClick={onClose}
            aria-label="확대 모달 닫기"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 5L15 15M15 5L5 15"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="lightbox-stage">
          <img
            src={current.src}
            alt={current.alt}
            className="lightbox-img"
          />
        </div>

        <div className="lightbox-footer">
          {current.caption ? (
            <p className="lightbox-caption">{current.caption}</p>
          ) : (
            <span />
          )}

          {hasMultiple && (
            <div className="lightbox-nav">
              <button
                type="button"
                className="service-gallery__nav-btn"
                onClick={() =>
                  onNavigate((index - 1 + items.length) % items.length)
                }
                aria-label="이전 이미지"
              >
                이전
              </button>
              <button
                type="button"
                className="service-gallery__nav-btn"
                onClick={() => onNavigate((index + 1) % items.length)}
                aria-label="다음 이미지"
              >
                다음
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
