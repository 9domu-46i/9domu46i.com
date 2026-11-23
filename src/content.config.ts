import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// ブログ記事: src/content/blog/ 以下の .md がそのまま記事になる。
// ファイル名（拡張子なし）が URL のスラッグ（/Blog/<slug>）になる。
const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().optional(),
      // 公開日。一覧はこの値の新しい順に並ぶ
      date: z.coerce.date(),
      // 更新日（任意）
      updated: z.coerce.date().optional(),
      // サマリー画像（任意）。md ファイルからの相対パスで指定する
      image: image().optional(),
      tags: z.array(z.string()).default([]),
      // true にすると本番ビルドでは出力されない（dev では表示される）
      draft: z.boolean().default(false),
    }),
});

export const collections = { blog };
