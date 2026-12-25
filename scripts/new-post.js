/* Create a new post markdown file with standardized front-matter */

import fs from "node:fs";
import path from "node:path";

const STANDARD_CATEGORIES = [
	"网络安全",
	"AI 与大模型",
	"后端与编程语言",
	"前端开发",
	"软考与认证",
	"工程与效率",
];

function getLocalIsoTimestamp() {
	const now = new Date();
	const pad = (n) => String(n).padStart(2, "0");
	const tzOffset = -now.getTimezoneOffset();
	const sign = tzOffset >= 0 ? "+" : "-";
	const absOffset = Math.abs(tzOffset);
	const tzHours = pad(Math.floor(absOffset / 60));
	const tzMinutes = pad(absOffset % 60);

	return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}${sign}${tzHours}:${tzMinutes}`;
}

function sanitizeFilename(title) {
	return title
		.replace(/[\\/:*?"<>|]/g, "-")
		.replace(/\s+/g, "-")
		.replace(/-+/g, "-")
		.replace(/^-|-$/g, "");
}

function printUsage() {
	console.log(`用法:
  pnpm new-post "文章标题" [--cat "分类"] [--tags "标签1,标签2"] [--draft]

可选标准分类:
  ${STANDARD_CATEGORIES.join(" / ")}

示例:
  pnpm new-post "vLLM PagedAttention 笔记" --cat "AI 与大模型" --tags "LLM推理"
  pnpm new-post "草稿文章" --cat "网络安全" --tags "Web安全,SQL注入" --draft`);
}

function parseArgs(argv) {
	const result = { title: "", category: "", tags: [], draft: false, help: false };
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		if (arg === "--help" || arg === "-h") {
			result.help = true;
		} else if (arg === "--draft") {
			result.draft = true;
		} else if (arg === "--cat" || arg === "-c") {
			result.category = argv[++i] || "";
		} else if (arg === "--tags" || arg === "-t") {
			const raw = argv[++i] || "";
			result.tags = raw
				.split(",")
				.map((t) => t.trim())
				.filter(Boolean);
		} else if (!arg.startsWith("-") && !result.title) {
			result.title = arg;
		}
	}
	return result;
}

const opts = parseArgs(process.argv.slice(2));

if (opts.help || !opts.title) {
	if (!opts.help) {
		console.error("错误: 请提供文章标题。\n");
	}
	printUsage();
	process.exit(opts.help ? 0 : 1);
}

const cleanTitle = opts.title.replace(/\.(md|mdx)$/i, "");
const fileName = `${sanitizeFilename(cleanTitle) || "new-post"}.md`;
const targetDir = "./src/content/posts/";
const fullPath = path.join(targetDir, fileName);

if (fs.existsSync(fullPath)) {
	console.error(`错误: 文件 ${fullPath} 已存在。`);
	process.exit(1);
}

fs.mkdirSync(path.dirname(fullPath), { recursive: true });

if (opts.category && !STANDARD_CATEGORIES.includes(opts.category)) {
	console.warn(
		`提示: "${opts.category}" 不在当前 6 个标准分类中（${STANDARD_CATEGORIES.join(" / ")}），已按原样写入。`,
	);
}

const tagsYaml = `[${opts.tags.map((t) => JSON.stringify(t)).join(", ")}]`;
const content = `---
title: ${JSON.stringify(cleanTitle)}
published: ${getLocalIsoTimestamp()}
category: ${JSON.stringify(opts.category)}
tags: ${tagsYaml}
series: ""
description: ""
draft: ${opts.draft}
---

`;

fs.writeFileSync(fullPath, content, "utf-8");

console.log(`已创建文章: ${fullPath}`);
console.log(`标准分类参考: ${STANDARD_CATEGORIES.join(" / ")}`);
