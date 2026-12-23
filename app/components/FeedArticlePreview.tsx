import { ArticleLink } from './ReadingNavigation';
import { loadFeed } from '@/lib/storage';
import { feedPreview, articleDate } from '@/lib/article-preview';
import styles from '../page.module.css';

export async function loadPreview(feedId: string) {
  try {
    return feedPreview((await loadFeed(feedId))?.items || []);
  } catch (error) {
    console.error('Article preview unavailable:', feedId, error instanceof Error ? error.message : 'Storage error');
    return null;
  }
}

export function FeedArticlePreview({ feedId, article }: {
  feedId: string; article: Awaited<ReturnType<typeof loadPreview>>;
}) {
  if (article === null) return <p className={styles.articleEmpty}>译文暂时无法加载，请稍后再试。</p>;
  if (!article) return <p className={styles.articleEmpty}>暂无译文，翻译完成后会在这里展示。</p>;
  const date = articleDate(article.pubDate);
  const path = `/read/${feedId}?guid=${encodeURIComponent(article.guid)}`;
  return (
    <div className={styles.articlePreview}>
      <div className={styles.articleMeta}>
        <span>最新译文</span>
        {date && <time dateTime={article.pubDate}>{date}</time>}
      </div>
      <h4 className={styles.articleTitle}><ArticleLink feedId={feedId} href={path}>{article.translatedTitle}</ArticleLink></h4>
      <p className={styles.articleExcerpt}>{article.excerpt}</p>
      <ArticleLink feedId={feedId} className={styles.readLink} href={path}>阅读全文 <span aria-hidden="true">→</span></ArticleLink>
      {article.recent.length > 0 && (
        <ul className={styles.recentList} aria-label="近期文章">
          {article.recent.map(item => {
            const published = articleDate(item.pubDate);
            return (
              <li key={item.guid}>
                <ArticleLink feedId={feedId} href={`/read/${feedId}?guid=${encodeURIComponent(item.guid)}`}
                  prefetch={false} title={item.translatedTitle}>
                  <span>{item.translatedTitle}</span>
                  {published && <time dateTime={item.pubDate}>{published}</time>}
                </ArticleLink>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
