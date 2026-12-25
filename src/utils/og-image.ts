import { readFile } from "node:fs/promises";
import path from "node:path";
import satori from "satori";
import sharp from "sharp";
import { profileConfig, siteConfig } from "@/config";

export interface OgImageOptions {
	title: string;
	subtitle?: string;
	category?: string;
	series?: string;
	date?: string;
}

let cachedAssets: {
	cjkBold: Buffer;
	latinRegular: Buffer;
	latinBold: Buffer;
	avatarDataUri: string;
} | null = null;

async function loadAssets() {
	if (cachedAssets) return cachedAssets;

	const root = process.cwd();
	const [cjkBold, latinRegular, latinBold, avatarRaw] = await Promise.all([
		readFile(path.join(root, "src/assets/fonts/NotoSansCN-Bold.otf")),
		readFile(
			path.join(
				root,
				"node_modules/@fontsource/roboto/files/roboto-latin-400-normal.woff",
			),
		),
		readFile(
			path.join(
				root,
				"node_modules/@fontsource/roboto/files/roboto-latin-700-normal.woff",
			),
		),
		readFile(path.join(root, "src/assets/images/avatar.jpg")),
	]);

	const avatarPng = await sharp(avatarRaw)
		.resize(96, 96, { fit: "cover" })
		.png()
		.toBuffer();

	cachedAssets = {
		cjkBold,
		latinRegular,
		latinBold,
		avatarDataUri: `data:image/png;base64,${avatarPng.toString("base64")}`,
	};
	return cachedAssets;
}

function getTitleFontSize(title: string): number {
	const len = title.length;
	if (len <= 18) return 60;
	if (len <= 32) return 50;
	return 40;
}

function truncateTitle(title: string, maxLen = 58): string {
	return title.length > maxLen ? `${title.slice(0, maxLen).trimEnd()}…` : title;
}

export async function generateOgImage(opts: OgImageOptions): Promise<Buffer> {
	const { cjkBold, latinRegular, latinBold, avatarDataUri } =
		await loadAssets();

	const title = truncateTitle(opts.title);
	const fontSize = getTitleFontSize(title);

	const topBadges = [];
	if (opts.category) {
		topBadges.push({
			type: "div",
			props: {
				style: {
					display: "flex",
					alignItems: "center",
					padding: "8px 20px",
					borderRadius: 999,
					backgroundColor: "rgba(224, 82, 114, 0.18)",
					border: "1px solid rgba(240, 106, 136, 0.4)",
					color: "#f78ca3",
					fontSize: 22,
					fontWeight: 700,
				},
				children: opts.category,
			},
		});
	}
	if (opts.series) {
		topBadges.push({
			type: "div",
			props: {
				style: {
					display: "flex",
					alignItems: "center",
					padding: "8px 18px",
					borderRadius: 999,
					backgroundColor: "rgba(255, 255, 255, 0.06)",
					border: "1px solid rgba(255, 255, 255, 0.14)",
					color: "rgba(243, 238, 240, 0.78)",
					fontSize: 20,
					fontWeight: 400,
				},
				children: opts.series,
			},
		});
	}

	const vnode = {
		type: "div",
		props: {
			style: {
				width: 1200,
				height: 630,
				boxSizing: "border-box",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				backgroundColor: "#120e13",
				backgroundImage:
					"radial-gradient(circle at 88% 12%, rgba(224, 82, 114, 0.28) 0%, rgba(18, 14, 19, 0) 46%), radial-gradient(circle at 12% 92%, rgba(168, 46, 80, 0.22) 0%, rgba(18, 14, 19, 0) 48%)",
				fontFamily: "Roboto, Noto Sans CN",
			},
			children: [
				{
					type: "div",
					props: {
						style: {
							width: 1112,
							height: 542,
							boxSizing: "border-box",
							display: "flex",
							flexDirection: "column",
							justifyContent: "space-between",
							borderRadius: 28,
							border: "1px solid rgba(255, 255, 255, 0.12)",
							backgroundColor: "rgba(26, 20, 26, 0.80)",
							padding: "44px 52px",
						},
						children: [
							// Top row
							{
								type: "div",
								props: {
									style: {
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										width: "100%",
									},
									children: [
										{
											type: "div",
											props: {
												style: {
													display: "flex",
													alignItems: "center",
													gap: 12,
												},
												children:
													topBadges.length > 0
														? topBadges
														: [
																{
																	type: "div",
																	props: {
																		style: {
																			display: "flex",
																			alignItems: "center",
																			gap: 10,
																			color: "#f78ca3",
																			fontSize: 22,
																			fontWeight: 700,
																		},
																		children: [
																			{
																				type: "div",
																				props: {
																					style: {
																						width: 12,
																						height: 12,
																						borderRadius: 999,
																						backgroundColor: "#e05272",
																					},
																				},
																			},
																			siteConfig.title,
																		],
																	},
																},
															],
											},
										},
										opts.date
											? {
													type: "div",
													props: {
														style: {
															color: "rgba(243, 238, 240, 0.55)",
															fontSize: 22,
															fontWeight: 400,
														},
														children: opts.date,
													},
												}
											: {
													type: "div",
													props: { style: { display: "flex" } },
												},
									],
								},
							},
							// Center title
							{
								type: "div",
								props: {
									style: {
										display: "flex",
										flexDirection: "column",
										gap: 18,
										marginTop: 12,
										marginBottom: 12,
									},
									children: [
										{
											type: "div",
											props: {
												style: {
													display: "flex",
													alignItems: "center",
												},
												children: [
													{
														type: "div",
														props: {
															style: {
																width: 6,
																height: fontSize * 1.15,
																borderRadius: 6,
																backgroundColor: "#e05272",
																marginRight: 22,
																flexShrink: 0,
															},
														},
													},
													{
														type: "div",
														props: {
															style: {
																flex: 1,
																display: "flex",
																color: "#f8f4f6",
																fontSize,
																fontWeight: 700,
																lineHeight: 1.28,
																letterSpacing: "-0.01em",
															},
															children: title,
														},
													},
												],
											},
										},
										opts.subtitle
											? {
													type: "div",
													props: {
														style: {
															color: "rgba(243, 238, 240, 0.65)",
															fontSize: 26,
															fontWeight: 400,
															paddingLeft: 28,
														},
														children: opts.subtitle,
													},
												}
											: null,
									].filter(Boolean),
								},
							},
							// Bottom footer
							{
								type: "div",
								props: {
									style: {
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										paddingTop: 24,
										borderTop: "1px solid rgba(255, 255, 255, 0.08)",
									},
									children: [
										{
											type: "div",
											props: {
												style: {
													display: "flex",
													alignItems: "center",
													gap: 16,
												},
												children: [
													{
														type: "img",
														props: {
															src: avatarDataUri,
															width: 56,
															height: 56,
															style: {
																borderRadius: 14,
																border: "2px solid rgba(224, 82, 114, 0.55)",
															},
														},
													},
													{
														type: "div",
														props: {
															style: {
																display: "flex",
																flexDirection: "column",
																gap: 2,
															},
															children: [
																{
																	type: "div",
																	props: {
																		style: {
																			color: "#f3eef0",
																			fontSize: 24,
																			fontWeight: 700,
																		},
																		children: profileConfig.name,
																	},
																},
																{
																	type: "div",
																	props: {
																		style: {
																			color: "rgba(243, 238, 240, 0.5)",
																			fontSize: 18,
																			fontWeight: 400,
																		},
																		children: siteConfig.subtitle,
																	},
																},
															],
														},
													},
												],
											},
										},
										{
											type: "div",
											props: {
												style: {
													color: "rgba(240, 106, 136, 0.88)",
													fontSize: 22,
													fontWeight: 700,
												},
												children: "www.icewindy.cn",
											},
										},
									],
								},
							},
						],
					},
				},
			],
		},
	};

	// biome-ignore lint/suspicious/noExplicitAny: satori accepts object vnodes
	const svg = await satori(vnode as any, {
		width: 1200,
		height: 630,
		fonts: [
			{
				name: "Roboto",
				data: latinRegular,
				weight: 400,
				style: "normal",
			},
			{
				name: "Roboto",
				data: latinBold,
				weight: 700,
				style: "normal",
			},
			{
				name: "Noto Sans CN",
				data: cjkBold,
				weight: 700,
				style: "normal",
			},
		],
	});

	return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
