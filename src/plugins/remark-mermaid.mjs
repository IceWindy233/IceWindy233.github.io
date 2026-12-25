import { visit } from "unist-util-visit";

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

export function remarkMermaid() {
	return (tree) => {
		visit(tree, "code", (node, index, parent) => {
			if (!parent || index === undefined) return;
			if ((node.lang || "").toLowerCase() !== "mermaid") return;

			const code = node.value || "";
			const escaped = escapeHtml(code);
			parent.children[index] = {
				type: "html",
				value: `<div class="mermaid-block" data-pagefind-ignore><pre class="mermaid">${escaped}</pre></div>`,
			};
		});
	};
}
