// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkBreaks from "remark-breaks";
import remarkLinkCard from 'remark-link-card-plus';
import remarkGithubAlerts from 'remark-github-alerts';
import yaml from '@rollup/plugin-yaml';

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
				remarkBreaks,
				remarkLinkCard,
				remarkGithubAlerts
			]
		})
	}
});
