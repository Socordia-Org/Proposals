import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { createHighlighter } from 'shiki';

export async function createTextmateHighlighter(root, languages) {
  const registrations = await Promise.all(languages.map(async ({ name, path, aliases = [] }) => {
    let grammar;
    if (/^https?:\/\//i.test(path)) {
      const response = await fetch(path);
      if (!response.ok) {
        throw new Error(`Failed to load TextMate grammar ${path}: ${response.status} ${response.statusText}`);
      }
      grammar = await response.json();
    } else {
      grammar = JSON.parse(await readFile(resolve(root, path), 'utf8'));
    }
    return { ...grammar, name, aliases };
  }));
  const highlighter = await createHighlighter({
    langs: registrations,
    themes: ['github-light', 'github-dark']
  });
  const names = new Set(registrations.flatMap(({ name, aliases }) => [name, ...aliases]));
  return { highlighter, names };
}

export function highlightMarkdown(content, { highlighter, names }) {
  const replacements = [];
  function visit(node) {
    if (node.type === 'code' && names.has(node.lang)) {
      const html = highlighter.codeToHtml(node.value, {
        lang: node.lang,
        themes: { light: 'github-light', dark: 'github-dark' }
      }).replace('<code>', '<code class="nohighlight">').replaceAll('\n', '&#10;');
      replacements.push({ start: node.position.start.offset, end: node.position.end.offset, html });
    }
    for (const child of node.children ?? []) visit(child);
  }
  visit(fromMarkdown(content));
  for (const { start, end, html } of replacements.reverse()) {
    content = content.slice(0, start) + html + content.slice(end);
  }
  return content;
}

export function highlightBook(book, highlighter) {
  function processItems(items) {
    for (const item of items) {
      if (item.Chapter) {
        item.Chapter.content = highlightMarkdown(item.Chapter.content, highlighter);
        processItems(item.Chapter.sub_items);
      }
    }
  }
  processItems(book.items);
  return book;
}

async function main() {
  if (process.argv[2] === 'supports') {
    process.exitCode = process.argv[3] === 'html' ? 0 : 1;
    return;
  }
  let input = '';
  for await (const chunk of process.stdin) input += chunk;
  const [context, book] = JSON.parse(input);
  const languages = context.config.preprocessor.textmate.languages;
  const highlighter = await createTextmateHighlighter(context.root, languages);
  process.stdout.write(JSON.stringify(highlightBook(book, highlighter)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
