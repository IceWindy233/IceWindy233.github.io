import { getSortedPosts } from "@utils/content-utils";
import { formatDateToYYYYMMDD } from "@utils/date-utils";
import type { APIRoute } from "astro";
import { profileConfig, siteConfig } from "@/config";

export const GET: APIRoute = async ({ site }) => {
	const baseUrl = (site ?? new URL("https://www.icewindy.cn"))
		.toString()
		.replace(/\/$/, "");
	const posts = await getSortedPosts();

	const chunks: string[] = [
		`# ${siteConfig.title} — Full Corpus`,
		"",
		`> ${siteConfig.subtitle} — ${profileConfig.name} 的全部公开文章 Markdown 汇总（共 ${posts.length} 篇）。`,
		`> 索引版: ${baseUrl}/llms.txt`,
		"",
		"---",
		"",
	];

	for (const post of posts) {
		const date = formatDateToYYYYMMDD(new Date(post.data.published));
		const url = `${baseUrl}/posts/${post.slug}/`;
		const body = (post.body || "").trim();
		chunks.push(
			`## ${post.data.title}`,
			"",
			`- URL: ${url}`,
			`- Date: ${date}`,
			`- Category: ${post.data.category}`,
			`- Tags: ${post.data.tags.join(", ") || "无"}`,
			...(post.data.series ? [`- Series: ${post.data.series}`] : []),
			"",
			body,
			"",
			"---",
			"",
		);
	}

	return new Response(chunks.join("\n"), {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
		},
	});
};
