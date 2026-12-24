// biome-ignore lint/suspicious/noShadowRestrictedNames: <toString from mdast-util-to-string>
import { toString } from "mdast-util-to-string";

const MAX_LENGTH = 160;

/* Collect clean plain-text excerpt across initial paragraph/list nodes */
export function remarkExcerpt() {
	return (tree, { data }) => {
		const parts = [];
		let length = 0;

		for (const node of tree.children) {
			if (node.type !== "paragraph" && node.type !== "list") {
				continue;
			}
			const text = toString(node).replace(/\s+/g, " ").trim();
			if (!text) {
				continue;
			}
			parts.push(text);
			length += text.length;
			if (length >= MAX_LENGTH) {
				break;
			}
		}

		let excerpt = parts.join(" ").replace(/\s+/g, " ").trim();
		if (excerpt.length > MAX_LENGTH) {
			excerpt = `${excerpt.slice(0, MAX_LENGTH).trimEnd()}…`;
		}
		data.astro.frontmatter.excerpt = excerpt;
	};
}
