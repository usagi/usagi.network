import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { Marked } from 'marked';
import markedFootnote from 'marked-footnote';

const essayDir = path.resolve('src/content/essays');
const essayQuotes = {
 renderer: {
  blockquote(token)
  {
   const isFlow = token.tokens.some(item => item.type === 'paragraph' && item.text.trim() === '↓');
   const className = isFlow ? 'essay-quote essay-flow' : 'essay-quote';
   return `<blockquote class="${className}">\n${this.parser.parse(token.tokens)}</blockquote>\n`;
  },
 },
};
const markdown = new Marked().use(markedFootnote(), essayQuotes);

function toSlug(file)
{
 return path.basename(file, path.extname(file));
}

export function getEssays()
{
 if (!fs.existsSync(essayDir)) return [];
 return fs.readdirSync(essayDir)
  .filter(file => file.endsWith('.md'))
  .map(file =>
  {
   const fullPath = path.join(essayDir, file);
   const raw = fs.readFileSync(fullPath, 'utf8');
   const parsed = matter(raw);
   const data = parsed.data || {};
   const normalizedData = {
    title: data.title || toSlug(file),
    subtitle: data.subtitle || '',
    author: data.author || 'USAGI.NETWORK',
    date: data.date ? new Date(data.date) : new Date(0),
    lang: data.lang || 'ja',
    description: data.description || '',
    tags: Array.isArray(data.tags) ? data.tags : [],
   };
   const displayBody = stripCoverBlock(parsed.content, normalizedData);
   const readingBody = displayBody.split(/^##\s+(?:References|註と参考文献)\s*$/im)[0];
   const text = readingBody.replace(/<[^>]*>/g, '').replace(/```[\s\S]*?```/g, '').replace(/[#>*_`~\-[\]()]/g, ' ').replace(/\s+/g, ' ').trim();
   const readingMinutes = Math.max(1, Math.ceil(text.length / 560));
   return {
    slug: toSlug(file),
    body: parsed.content,
    html: markdown.parse(displayBody),
    readingMinutes,
    data: normalizedData,
   };
  })
  .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function getEssay(slug)
{
 return getEssays().find(essay => essay.slug === slug);
}

function stripCoverBlock(content, data)
{
 const lines = String(content || '').split(/\r?\n/);
 let index = 0;
 while (index < lines.length && !lines[index].trim()) index++;

 const titlePattern = new RegExp(`^#\\s+${escapeRegExp(data.title)}\\s*$`);
 if (titlePattern.test(lines[index] || '')) {
  index++;
  while (index < lines.length && !lines[index].trim()) index++;
 }

 const plainSubtitle = String(data.subtitle || '').trim();
 if (plainSubtitle) {
  const subtitle = (lines[index] || '').trim().replace(/^[-—\s]+|[-—\s]+$/g, '').trim();
  if (subtitle === plainSubtitle) {
   index++;
   while (index < lines.length && !lines[index].trim()) index++;
  }
 }

 const coverLabels = new Set(['Author', 'Published', 'Keywords']);
 while (coverLabels.has((lines[index] || '').trim()) && /^\s*:\s*\S/.test(lines[index + 1] || '')) {
  index += 2;
  while (index < lines.length && !lines[index].trim()) index++;
 }

 const author = String(data.author || '').trim();
 const authorLine = (lines[index] || '').trim().replace(/^\*\*|\*\*$/g, '').trim();
 if (author && authorLine === author) {
  index++;
  while (index < lines.length && !lines[index].trim()) index++;
 }

 return lines.slice(index).join('\n');
}

function escapeRegExp(value)
{
 return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
