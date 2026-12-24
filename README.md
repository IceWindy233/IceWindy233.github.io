# IceWindy's Blog

个人技术笔记与学习记录，主要涵盖网络安全、AI 与大模型、后端与前端开发、软考及工程效率工具。

在线访问：https://www.icewindy.cn

## 技术栈

- **框架 & 主题**：Astro 5 + [Fuwari](https://github.com/saicaca/fuwari)（定制暗黑绯红毛玻璃样式）
- **搜索**：Pagefind 静态分片索引
- **部署**：GitHub Pages + GitHub Actions 自动构建发布

## 本地常用命令

```bash
pnpm install     # 安装依赖
pnpm dev         # 本地预览 http://localhost:4321
pnpm build       # 构建静态站点并生成 Pagefind 搜索索引
pnpm preview     # 预览构建产物
```

## 写作与发布工作流

1. **新建文章**（自动生成带 `+08:00` 时间戳的 Frontmatter，未写完可加 `--draft`）：

   ```bash
   pnpm new-post "文章标题" --cat "AI 与大模型" --tags "LLM推理"
   ```

   当前 6 个标准分类：`网络安全` / `AI 与大模型` / `后端与编程语言` / `前端开发` / `软考与认证` / `工程与效率`。

2. **编辑与插图**：使用任意 Markdown 编辑器编写，文件位于 `src/content/posts/`；图片统一上传至图床 `image.icewindy.cn`。

3. **自动发布**：推送至 `main` 后，GitHub Actions 会自动构建并部署到 https://www.icewindy.cn。

   ```bash
   git add . && git commit -m "post: 文章标题" && git push
   ```

## 许可

- 博客主题基于 [Fuwari](https://github.com/saicaca/fuwari)（MIT License）修改。
- 原创文章采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 协议。
