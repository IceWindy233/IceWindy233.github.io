import { getSortedPosts } from "@utils/content-utils";
import { formatDateToYYYYMMDD } from "@utils/date-utils";
import type { APIRoute } from "astro";
import { profileConfig, siteConfig } from "@/config";
import { STANDARD_CATEGORIES } from "@/content/config";

export const GET: APIRoute = async ({ site }) => {
	const baseUrl = (site ?? new URL("https://www.icewindy.cn"))
		.toString()
		.replace(/\/$/, "");
	const posts = await getSortedPosts();

	const byCategory = new Map<string, typeof posts>();
	for (const cat of STANDARD_CATEGORIES) {
		byCategory.set(cat, []);
	}
	for (const post of posts) {
		const bucket = byCategory.get(post.data.category) || [];
		bucket.push(post);
		byCategory.set(post.data.category, bucket);
	}

	const lines: string[] = [
		`# ${siteConfig.title}`,
		"",
		`> ${siteConfig.subtitle} — ${profileConfig.name} 的个人技术笔记与学习记录（共 ${posts.length} 篇）。`,
		"",
		`- 主站: ${baseUrl}/`,
		`- 完整语料: ${baseUrl}/llms-full.txt`,
		`- RSS: ${baseUrl}/rss.xml`,
		`- Sitemap: ${baseUrl}/sitemap-index.xml`,
		"",
	];

	for (const [cat, items] of byCategory) {
		if (items.length === 0) continue;
		lines.push(`## ${cat} (${items.length})`);
		lines.push("");
		for (const post of items) {
			const date = formatDateToYYYYMMDD(new Date(post.data.published));
			const url = `${baseUrl}/posts/${post.slug}/`;
			const tagStr =
				post.data.tags.length > 0 ? ` — ${post.data.tags.join(", ")}` : "";
			lines.push(`- [${post.data.title}](${url}) (${date})${tagStr}`);
		}
		lines.push("");
	}

	return new Response(lines.join("\n"), {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
		},
	});
};
