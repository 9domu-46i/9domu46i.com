import type { ImageMetadata } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;

/** 一覧 1 ページあたりの記事数 */
export const PAGE_SIZE = 10;

export const BLOG_BASE = "/Blog";

/**
 * 公開対象の記事を新しい順に返す。
 * getCollection() の返す順番はファイルシステム依存で保証されないので、必ずここで並べ替える。
 * 並び順: date の降順 → 同じ日付なら updated の降順 → それも同じならスラッグの昇順
 */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection(
    "blog",
    ({ data }) => !(import.meta.env.PROD && data.draft),
  );
  return posts.sort(
    (a, b) =>
      b.data.date.getTime() - a.data.date.getTime() ||
      (b.data.updated?.getTime() ?? 0) - (a.data.updated?.getTime() ?? 0) ||
      a.id.localeCompare(b.id),
  );
}

export interface TagCount {
  name: string;
  count: number;
}

/** 使われているタグを記事数の多い順（同数なら名前順）で返す */
export function getTags(posts: Post[]): TagCount[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ja"));
}

export function postUrl(post: Post): string {
  return `${BLOG_BASE}/${post.id}`;
}

/**
 * 記事のサマリー画像。フロントマターの image があればそれ、
 * 無ければビルド時に生成される /og/<slug>.jpg（src/pages/og/[slug].jpg.ts）
 */
export function summaryImage(post: Post): ImageMetadata | string {
  return post.data.image ?? generatedImageUrl(post);
}

/** タイトルから生成した画像の URL（image 未指定の記事のみ生成される） */
export function generatedImageUrl(post: Post): string {
  return `/og/${post.id}.jpg`;
}

export function tagUrl(tag: string): string {
  return `${BLOG_BASE}/tags/${encodeURIComponent(tag)}`;
}

/** 一覧の n ページ目の URL。1 ページ目は base そのもの、2 ページ目以降は base/page/n */
export function pageUrl(base: string, n: number): string {
  return n === 1 ? base : `${base}/page/${n}`;
}

export interface Pagination {
  posts: Post[];
  current: number;
  last: number;
  /** ページ番号から URL を作る（Pagination コンポーネント用） */
  base: string;
}

export function paginate(
  posts: Post[],
  current: number,
  base: string,
): Pagination {
  const start = (current - 1) * PAGE_SIZE;
  return {
    posts: posts.slice(start, start + PAGE_SIZE),
    current,
    last: Math.max(1, Math.ceil(posts.length / PAGE_SIZE)),
    base,
  };
}

/** 2 ページ目以降のページ番号（getStaticPaths 用） */
export function restPageNumbers(total: number): number[] {
  const last = Math.ceil(total / PAGE_SIZE);
  return Array.from({ length: Math.max(0, last - 1) }, (_, i) => i + 2);
}

/** 2026.06.18 形式 */
export function formatDate(date: Date): string {
  return date
    .toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone: "Asia/Tokyo",
    })
    .replaceAll("/", ".");
}
