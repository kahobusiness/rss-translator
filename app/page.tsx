import { getEnabledFeeds, type FeedConfig } from '@/config/feeds';
import { CopyButton } from './components/CopyButton';
import styles from './page.module.css';
import { RestoreFeedPosition } from './components/ReadingNavigation';
import { Suspense } from 'react';
import { loadPreview, FeedArticlePreview } from './components/FeedArticlePreview';
import { MODEL_NAME } from '@/lib/model-config';

export const dynamic = 'force-dynamic';

const FEED_CATEGORIES: Record<string, string[]> = {
  'AI 与深度思考': [
    'simonwillison-net',
    'dwarkesh-com',
    'minimaxir-com',
    'garymarcus-substack-com',
    'wheresyoured-at',
  ],
  '系统与工程实践': [
    'antirez-com',
    'seangoedecke-com',
    'eli-thegreenplace-net',
    'lucumr-pocoo-org',
    'mitchellh-com',
  ],
  '科技行业与文化': [
    'daringfireball-net',
    'construction-physics-com',
    'paulgraham-com',
    'pluralistic-net',
    'anildash-com',
    'tedium-co',
  ],
  安全: ['krebsonsecurity-com', 'troyhunt-com', 'lcamtuf-substack-com', 'nesbitt-io'],
  '硬件与底层': ['righto-com', 'fabiensanglard-net', 'jeffgeerling-com', 'devblogs-microsoft-com-oldnewthing'],
};

const AGGREGATE_PATH = '/api/feed/all';

const API_ROUTES: Array<[string, string]> = [
  [AGGREGATE_PATH, '聚合所有源的翻译 RSS（推荐订阅）'],
  ['/api/feed/[id]', '单个源的翻译 RSS'],
  ['/api/feeds', '可用源列表（JSON）'],
];

export default async function Home() {
  const feeds = await getEnabledFeeds();
  const feedMap = new Map(feeds.map((f) => [f.id, f]));

  return (
    <main className={styles.main}>
      <RestoreFeedPosition />
      <header className={styles.header}>
        <p className={styles.eyebrow}>RSS · 中文翻译</p>
        <h1 className={styles.title}>HN Popular Blogs 2025 博客精选 &amp; 翻译</h1>
        <p className={styles.subtitle}>
          精选 {feeds.length} 个博客，由 {MODEL_NAME} 自动翻译，每 6 小时更新。
        </p>
      </header>

      <section className={styles.subscribeCard}>
        <p className={styles.subscribeLabel}>聚合订阅（推荐）</p>
        <div className={styles.subscribeRow}>
          <code className={styles.subscribeUrl}>{AGGREGATE_PATH}</code>
          <CopyButton path={AGGREGATE_PATH} />
        </div>
        <p className={styles.subscribeHint}>
          在 Reeder、NetNewsWire 等阅读器中订阅此地址，即可获取所有源的翻译内容。
        </p>
      </section>

      <section>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>信源</h2>
          <p className={styles.sectionDesc}>
            从 HN Popular Blogs 2025 中精选，覆盖 AI、系统、科技、安全、硬件 5 个领域。
          </p>
        </div>

        {Object.entries(FEED_CATEGORIES).map(([category, ids]) => {
          const categoryFeeds = ids
            .map((id) => feedMap.get(id))
            .filter((f): f is NonNullable<typeof f> => !!f);
          if (categoryFeeds.length === 0) return null;

          return (
            <div key={category} className={styles.category}>
              <h3 className={styles.categoryTitle}>
                <span>{category}</span>
                <span className={styles.categoryCount}>
                  {categoryFeeds.length}
                </span>
              </h3>
              <div className={styles.feedList}>
                <Suspense fallback={categoryFeeds.map(feed => (
                  <FeedCard key={feed.id} feed={feed}>
                    <p className={styles.articleEmpty}>正在加载最新译文…</p>
                  </FeedCard>
                ))}>
                  <SortedFeeds feeds={categoryFeeds} />
                </Suspense>
              </div>
            </div>
          );
        })}
      </section>

      <section>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>API</h2>
        </div>
        <table className={styles.apiTable}>
          <tbody>
            {API_ROUTES.map(([path, desc]) => (
              <tr key={path}>
                <td className={styles.apiPath}>{path}</td>
                <td className={styles.apiDesc}>{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}

async function SortedFeeds({ feeds }: { feeds: FeedConfig[] }) {
  const rows = await Promise.all(feeds.map(async feed => ({ feed, preview: await loadPreview(feed.id) })));
  rows.sort((a, b) => (b.preview?.timestamp ?? -1) - (a.preview?.timestamp ?? -1));
  return rows.map(({ feed, preview }) => (
    <FeedCard key={feed.id} feed={feed}>
      <FeedArticlePreview feedId={feed.id} article={preview} />
    </FeedCard>
  ));
}

function FeedCard({ feed, children }: { feed: FeedConfig; children: React.ReactNode }) {
  return (
    <article id={`feed-${feed.id}`} className={styles.feedCard}>
      <div className={styles.feedItem}>
        <div className={styles.feedMeta}>
          <span className={styles.feedName}>{feed.name}</span>
          {feed.htmlUrl && (
            <a
              href={feed.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.feedLink}
            >
              {feed.htmlUrl.replace(/^https?:\/\//, '')}
            </a>
          )}
        </div>
        <div className={styles.feedSubscribe}>
          <code className={styles.feedPath}>/api/feed/{feed.id}</code>
          <CopyButton path={`/api/feed/${feed.id}`} label={`复制 ${feed.name} 的订阅地址`} />
        </div>
      </div>
      {children}
    </article>
  );
}
