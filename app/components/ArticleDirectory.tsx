'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import styles from '../page.module.css';

type Entry = { guid: string; title: string; href: string };

export function ArticleDirectory({ entries, current }: { entries: Entry[]; current: string }) {
  const [expanded, setExpanded] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const index = entries.findIndex(entry => entry.guid === current);
  const count = Math.min(entries.length, 13);
  const start = Math.max(0, Math.min(index - Math.floor(count / 2), entries.length - count));

  useLayoutEffect(() => {
    const container = list.current;
    const active = container?.querySelector<HTMLElement>('[aria-current]');
    if (!expanded || !container || !active) return;
    const reveal = () => {
      container.scrollTop = active.offsetTop - (container.clientHeight - active.offsetHeight) / 2;
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(container);
    return () => observer.disconnect();
  }, [current, expanded]);

  useEffect(() => {
    if (!expanded) return;
    const dismiss = (event: PointerEvent) => {
      if (!nav.current?.contains(event.target as Node)) setExpanded(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (nav.current?.contains(document.activeElement)) trigger.current?.focus({ preventScroll: true });
      setExpanded(false);
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [expanded]);

  return (
    <nav ref={nav} className={styles.directory} aria-label="本源文章"
      onPointerEnter={event => {
        if (event.pointerType === 'mouse' && window.matchMedia('(min-width: 901px)').matches) setExpanded(true);
      }}
      onPointerLeave={event => {
        if (event.pointerType === 'mouse' && !list.current?.contains(document.activeElement)
          && window.matchMedia('(min-width: 901px)').matches) setExpanded(false);
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
      }}>
      <button ref={trigger} type="button" aria-label="文章目录" aria-expanded={expanded} aria-controls="feed-articles"
        onClick={() => setExpanded(open => !open)}>
        <span className={styles.directoryLabel}>文章目录</span>
        <span className={styles.bars} aria-hidden="true">
          {entries.slice(start, start + count).map((entry, i) => (
            <span key={entry.guid} data-active={entry.guid === current}
              style={{ transitionDelay: expanded ? `${i * 8}ms` : `${(count - i - 1) * 6}ms` }} />
          ))}
        </span>
      </button>
      <div className={styles.directoryPanel} inert={!expanded}>
        <ol ref={list} id="feed-articles">
          {entries.map(entry => (
            <li key={entry.guid}>
              <Link href={entry.href + '#reader'} prefetch={false} title={entry.title}
                aria-current={entry.guid === current ? 'page' : undefined}
                onNavigate={() => setExpanded(false)}>
                <span>{entry.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
