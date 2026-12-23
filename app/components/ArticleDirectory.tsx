'use client';

import Link from 'next/link';
import { useLayoutEffect, useRef, useState } from 'react';
import styles from '../page.module.css';

type Entry = { guid: string; title: string; href: string; date: string | null };

export function ArticleDirectory({ entries, current }: { entries: Entry[]; current: string }) {
  const [expanded, setExpanded] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    const container = list.current;
    const active = container?.querySelector<HTMLElement>('[aria-current]');
    if (!container || !active) return;
    const reveal = () => {
      container.scrollTop = active.offsetTop - (container.clientHeight - active.offsetHeight) / 2;
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(container);
    return () => observer.disconnect();
  }, [current]);

  return (
    <nav className={styles.directory} aria-label="本源文章">
      <div className={styles.directoryHeading}>文章目录 <span>{entries.length} 篇</span></div>
      <button type="button" aria-expanded={expanded} aria-controls="feed-articles"
        onClick={() => setExpanded(!expanded)}>
        文章目录 · {entries.length} 篇 <span>{expanded ? '收起 ↑' : '展开 ↓'}</span>
      </button>
      <ol ref={list} id="feed-articles">
        {entries.map(entry => (
          <li key={entry.guid}>
            <Link href={entry.href + '#reader'} prefetch={false} title={entry.title}
              aria-current={entry.guid === current ? 'page' : undefined}
              onNavigate={() => setExpanded(false)}>
              {entry.date && <time>{entry.date}</time>}
              <span>{entry.title}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
