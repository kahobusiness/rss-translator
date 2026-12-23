import assert from 'node:assert/strict';
import { test } from 'node:test';
import { extractFromHtml } from '@extractus/article-extractor';

test('the parser shared with linkedom extracts article text and links offline', async () => {
  const paragraph = '<p>Local fixture for the article reader. This paragraph includes punctuation, markup, and enough prose for readability to recognize a complete article.</p>';
  const html = `<!doctype html><html><head><title>Offline reader</title></head>
    <body><article><h1>Offline reader</h1>${paragraph.repeat(6)}
    <p>Read the <a href="/notes">project notes</a> for more details about the reader.</p>
    </article></body></html>`;
  const article = await extractFromHtml(html, 'https://example.org/article');
  assert.match(article?.content || '', /Local fixture for the article reader/);
  assert.match(article?.content || '', /href="https:\/\/example\.org\/notes"/);
});
