import { visit } from "unist-util-visit";

const CALLOUT_TYPE_MAP = {
	note: "note",
	info: "note",
	todo: "note",
	tip: "tip",
	hint: "tip",
	success: "tip",
	check: "tip",
	done: "tip",
	important: "important",
	abstract: "important",
	summary: "important",
	tldr: "important",
	example: "important",
	quote: "important",
	cite: "important",
	warning: "warning",
	attention: "warning",
	question: "warning",
	help: "warning",
	faq: "warning",
	caution: "caution",
	danger: "caution",
	error: "caution",
	bug: "caution",
	failure: "caution",
	fail: "caution",
	missing: "caution",
};

const CALLOUT_HEADER_RE = /^\[!([a-zA-Z0-9_-]+)\]([+-])?(?:[ \t]+([^\n]*))?(?:\n|$)/;

export function remarkObsidianCallouts() {
	return (tree) => {
		visit(tree, "blockquote", (node, index, parent) => {
			if (!parent || index === undefined || !Array.isArray(node.children) || node.children.length === 0) {
				return;
			}

			const firstChild = node.children[0];
			if (firstChild.type !== "paragraph" || !Array.isArray(firstChild.children) || firstChild.children.length === 0) {
				return;
			}

			const firstTextNode = firstChild.children[0];
			if (firstTextNode.type !== "text" || typeof firstTextNode.value !== "string") {
				return;
			}

			const match = firstTextNode.value.match(CALLOUT_HEADER_RE);
			if (!match) {
				return;
			}

			const rawType = match[1].toLowerCase();
			const mappedType = CALLOUT_TYPE_MAP[rawType];
			if (!mappedType) {
				return;
			}

			const customTitle = (match[3] || "").trim();
			const hasNewline = match[0].endsWith("\n");
			const remainingInFirstText = firstTextNode.value.slice(match[0].length);

			const bodyChildren = [];
			const restOfFirstPara = firstChild.children.slice(1);

			if (hasNewline) {
				// First line ended with newline; remainder is body text of the same paragraph
				const nextChildren = [];
				if (remainingInFirstText) {
					nextChildren.push({ type: "text", value: remainingInFirstText });
				}
				nextChildren.push(...restOfFirstPara);
				if (nextChildren.length > 0) {
					bodyChildren.push({ type: "paragraph", children: nextChildren });
				}
			} else if (restOfFirstPara.length > 0) {
				// Handle markdown break/soft break right after header line (e.g., hardbreak plugin)
				const trimmed =
					restOfFirstPara[0].type === "break"
						? restOfFirstPara.slice(1)
						: restOfFirstPara;
				if (trimmed.length > 0) {
					bodyChildren.push({ type: "paragraph", children: trimmed });
				}
			}

			bodyChildren.push(...node.children.slice(1));

			// Avoid empty body being dropped by AdmonitionComponent
			if (bodyChildren.length === 0) {
				bodyChildren.push({ type: "paragraph", children: [{ type: "text", value: "" }] });
			}

			const labelNode = {
				type: "paragraph",
				data: { directiveLabel: true },
				children: [
					{
						type: "text",
						value: customTitle || rawType.toUpperCase(),
					},
				],
			};

			parent.children[index] = {
				type: "containerDirective",
				name: mappedType,
				attributes: {},
				children: [labelNode, ...bodyChildren],
			};
		});
	};
}
