// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkBreaks from "remark-breaks";
import remarkLinkCard from 'remark-link-card-plus';
import remarkGithubAlerts from 'remark-github-alerts';
import yaml from '@rollup/plugin-yaml';
import { CALLOUT_ICONS, CALLOUT_TITLES } from './src/lib/callout.ts';

// https://astro.build/config
export default defineConfig({
	site: "https://9domu46i.com",
	vite: {
		plugins: [yaml()]
	},
	fonts: [{
		provider: fontProviders.local(),
		name: "MOBO",
		cssVariable: "--font-mobo",
		options: {
			variants: [{
				src: ['./src/assets/MOBO-Regular.otf'],
				weight: 'normal',
				style: 'normal'
			}, {
				src: ['./src/assets/MOBO-Bold.otf'],
				weight: 'bold',
				style: 'normal'
			}]
		}
	}],
	markdown: {
		processor: unified({
			remarkPlugins: [
				// > [!NOTE] などのコールアウト（見た目は Blog/[slug].astro）
				// remarkBreaks より先に動かす。後だと [!NOTE] の後ろの改行が <br> になり、本文の頭に空行ができる
				// アイコン・タイトルは Callout.astro と共通（src/lib/callout.ts）
				[remarkGithubAlerts, { icons: CALLOUT_ICONS, titles: CALLOUT_TITLES }],
				remarkBreaks,
				// 行に URL だけを書くとリンクカードになる（見た目は Blog/[slug].astro）
				[remarkLinkCard, { thumbnailPosition: "left", shortenUrl: false }]
			]
		})
	}
});
