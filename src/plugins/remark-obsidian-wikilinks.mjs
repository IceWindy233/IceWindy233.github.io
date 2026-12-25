import fs from "node:fs";
import path from "node:path";
import { visit } from "unist-util-visit";

/**
 * Matches Astro's / github-slugger's slugging algorithm for post filenames and headings:
 * lowercase, strip punctuation (preserving Unicode letters/numbers, spaces, hyphens),
 * collapse whitespace to single hyphens.
 */
function slugifySegment(str) {
	return String(str)
		.trim()
		.toLowerCase()
		.replace(/[.,/#!$%^&*;:{}=_`~()[\]"'<>?@+|\\，。！？、；：“”‘’（）【】《》·—…]/g, "")
		.replace(/\s+/g, "-")
		.replace(/-+/g, "-")
		.replace(/^-|-$/g, "");
}

function slugifyHeading(str) {
	return String(str)
		.trim()
		.toLowerCase()
		.replace(/[^\p{L}\p{N}\s_-]/gu, "")
		.replace(/\s+/g, "-");
}

function buildPostIndex() {
	const postsDir = path.resolve(process.cwd(), "src/content/posts");
	const map = new Map();
	if (!fs.existsSync(postsDir)) return map;

	for (const entry of fs.readdirSync(postsDir, { withFileTypes: true })) {
		if (!entry.isFile() || !/\.(md|mdx)$/i.test(entry.name)) continue;
		const stem = entry.name.replace(/\.(md|mdx)$/i, "");
		const fullPath = path.join(postsDir, entry.name);
		const raw = fs.readFileSync(fullPath, "utf-8");

		// Skip drafts in production matching content-utils
		const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
		let title = "";
		if (fmMatch) {
			const fm = fmMatch[1];
			if (/^draft:\s*true\s*$/m.test(fm) && process.env.NODE_ENV === "production") {
				continue;
			}
			const titleMatch = fm.match(/^title:\s*(.+)$/m);
			if (titleMatch) {
				title = titleMatch[1].trim().replace(/^["']|["']$/g, "");
			}
		}

		const slug = slugifySegment(stem);
		const href = `/posts/${slug}/`;

		map.set(stem.toLowerCase(), href);
		map.set(slug, href);
		if (title) {
			map.set(title.toLowerCase(), href);
		}
	}
	return map;
}

const WIKILINK_RE = /(?<!!)\[\[([^\[\]]+)\]\]/g;
const SKIP_PARENTS = new Set(["code", "inlineCode", "link", "linkReference", "html"]);

export function remarkObsidianWikilinks() {
	// Built once lazily per transform run so newly added files are seen in dev
	return (tree) => {
		const postIndex = buildPostIndex();

		visit(tree, "text", (node, index, parent) => {
			if (!parent || index === undefined || SKIP_PARENTS.has(parent.type)) {
				return;
			}
			const value = node.value;
			if (!value || !value.includes("[[")) {
				return;
			}

			const children = [];
			let lastIndex = 0;
			WIKILINK_RE.lastIndex = 0;
			let match;

			while ((match = WIKILINK_RE.exec(value)) !== null) {
				if (match.index > lastIndex) {
					children.push({
						type: "text",
						value: value.slice(lastIndex, match.index),
					});
				}

				const rawInner = match[1].trim();
				const pipeIdx = rawInner.indexOf("|");
				const targetPart = (pipeIdx >= 0 ? rawInner.slice(0, pipeIdx) : rawInner).trim();
				const alias = pipeIdx >= 0 ? rawInner.slice(pipeIdx + 1).trim() : "";

				const hashIdx = targetPart.indexOf("#");
				const pagePart = (hashIdx >= 0 ? targetPart.slice(0, hashIdx) : targetPart).trim();
				const headingPart = hashIdx >= 0 ? targetPart.slice(hashIdx + 1).trim() : "";

				if (!pagePart && headingPart) {
					// Same-page anchor link [[#Section]]
					const href = `#${slugifyHeading(headingPart)}`;
					children.push({
						type: "link",
						url: href,
						children: [{ type: "text", value: alias || headingPart }],
					});
				} else {
					const cleanPage = pagePart.replace(/\.md$/i, "").trim();
					const matchedUrl =
						postIndex.get(cleanPage.toLowerCase()) ||
						postIndex.get(slugifySegment(cleanPage));

					if (matchedUrl) {
						const href = headingPart
							? `${matchedUrl}#${slugifyHeading(headingPart)}`
							: matchedUrl;
						const label =
							alias || (headingPart ? `${cleanPage} > ${headingPart}` : cleanPage);
						children.push({
							type: "link",
							url: href,
							children: [{ type: "text", value: label }],
						});
					} else {
						// Unpublished or private note -> downgrade cleanly to plain text
						children.push({
							type: "text",
							value: alias || cleanPage,
						});
					}
				}

				lastIndex = WIKILINK_RE.lastIndex;
			}

			if (children.length === 0) {
				return;
			}

			if (lastIndex < value.length) {
				children.push({
					type: "text",
					value: value.slice(lastIndex),
				});
			}

			parent.children.splice(index, 1, ...children);
			return index + children.length;
		});
	};
}
