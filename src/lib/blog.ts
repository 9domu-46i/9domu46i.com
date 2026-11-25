import type { ImageMetadata } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;

export const PAGE_SIZE = 10;

export const BLOG_BASE = "/Blog";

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

export function postTransitionName(post: Post): string {
  return `post-${post.id.replace(/[^\p{L}\p{N}_-]/gu, "_")}`;
}

export function summaryImage(post: Post): ImageMetadata | string {
  return post.data.image ?? generatedImageUrl(post);
}

export function generatedImageUrl(post: Post): string {
  return `/og/${post.id}.jpg`;
}

export function tagUrl(tag: string): string {
  return `${BLOG_BASE}/tags/${encodeURIComponent(tag)}`;
}

export function pageUrl(base: string, n: number): string {
  return n === 1 ? base : `${base}/page/${n}`;
}

export interface Pagination {
  posts: Post[];
  current: number;
  last: number;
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

export function restPageNumbers(total: number): number[] {
  const last = Math.ceil(total / PAGE_SIZE);
  return Array.from({ length: Math.max(0, last - 1) }, (_, i) => i + 2);
}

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
