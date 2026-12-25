import { getSortedPosts } from "@utils/content-utils";
import { formatDateToYYYYMMDD } from "@utils/date-utils";
import { generateOgImage } from "@utils/og-image";
import type { APIRoute, GetStaticPaths } from "astro";

export const getStaticPaths: GetStaticPaths = async () => {
	const posts = await getSortedPosts();
	return posts.map((entry) => ({
		params: { slug: entry.slug },
		props: { entry },
	}));
};

export const GET: APIRoute = async ({ props }) => {
	const { entry } = props;
	const png = await generateOgImage({
		title: entry.data.title,
		category: entry.data.category,
		series: entry.data.series || undefined,
		date: formatDateToYYYYMMDD(new Date(entry.data.published)),
	});
	return new Response(new Uint8Array(png), {
		headers: {
			"Content-Type": "image/png",
			"Cache-Control": "public, max-age=31536000, immutable",
		},
	});
};
