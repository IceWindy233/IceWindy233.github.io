import { generateOgImage } from "@utils/og-image";
import type { APIRoute } from "astro";
import { siteConfig } from "@/config";

export const GET: APIRoute = async () => {
	const png = await generateOgImage({
		title: siteConfig.title,
		subtitle: siteConfig.subtitle,
	});
	return new Response(new Uint8Array(png), {
		headers: {
			"Content-Type": "image/png",
			"Cache-Control": "public, max-age=31536000, immutable",
		},
	});
};
