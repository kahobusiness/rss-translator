import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchArticleContent } from '../lib/article-fetcher.ts';

test('the extractor retries the directory URL with the same deadline and resolves relative links', async t => {
  const paragraph = '<p>Local fixture for the article reader. This paragraph includes punctuation, markup, and enough prose for readability to recognize a complete article.</p>';
  const html = `<!doctype html><html><head><title>Offline reader</title></head>
    <body><article><h1>Offline reader</h1>${paragraph.repeat(6)}
    <p>Read the <a href="/notes">project notes</a> for more details about the reader.</p>
    </article></body></html>`;
  const fetchMock = t.mock.method(globalThis, 'fetch', async (input: RequestInfo | URL) => {
    return String(input).endsWith('index.html') ? new Response(null, { status: 404 }) : new Response(html);
  });
  const article = await fetchArticleContent('https://example.org/article/index.html');
  const calls = fetchMock.mock.calls.map(call => call.arguments);
  assert.deepEqual(calls.map(([url]) => url), ['https://example.org/article/index.html', 'https://example.org/article/']);
  assert.ok(calls[0][1]?.signal instanceof AbortSignal);
  assert.equal(calls[1][1]?.signal, calls[0][1].signal);
  assert.equal(article.url, 'https://example.org/article/');
  assert.match(article.content || '', /Local fixture for the article reader/);
  assert.match(article.content || '', /href="https:\/\/example\.org\/notes"/);
});

for (const source of ['caller', 'deadline']) {
  test(`${source} cancellation reaches the extractor and prevents fallback requests`, async t => {
    const caller = new AbortController();
    const deadline = new AbortController();
    const timeout = t.mock.method(AbortSignal, 'timeout', () => deadline.signal);
    const fetchMock = t.mock.method(globalThis, 'fetch', async (_input: RequestInfo | URL, init?: RequestInit) => {
      (source === 'caller' ? caller : deadline).abort();
      init?.signal?.throwIfAborted();
      return new Response(null);
    });
    const result = await fetchArticleContent('https://example.org/article/index.html', caller.signal);
    assert.deepEqual(timeout.mock.calls[0].arguments, [12_000]);
    assert.equal(fetchMock.mock.callCount(), 1);
    assert.equal(fetchMock.mock.calls[0].arguments[1]?.signal?.aborted, true);
    assert.equal(result.content, null);
    assert.equal(result.attempted, true);
  });
}
