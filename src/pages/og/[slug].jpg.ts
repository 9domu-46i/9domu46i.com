// /og/<slug>.jpg : サマリー画像（image）が未指定の記事の OG 画像をビルド時に生成する
import type { APIRoute, GetStaticPaths } from "astro";
import { getPosts, type Post } from "../../lib/blog";
import { renderOgImage } from "../../lib/og";

export const getStaticPaths = (async () => {
  const posts = await getPosts();
  return posts
    .filter((post) => !post.data.image)
    .map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ post: Post }> = async ({ props }) => {
  const jpeg = await renderOgImage(props.post.data.title);
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": "image/jpeg" },
  });
};
