---
title: 工作流自动化平台n8n
published: 2025-08-25T15:20:27+08:00
category: 工程与效率
tags:
  - 自动化
  - 自建服务
draft: false
publish: true
---

## Dokcer部署

```shell
docker run -it --rm \
 --name n8n \
 -p 5678:5678 \
 -v /Users/icewindy/editor-ui/dist:/usr/local/lib/node_modules/n8n/node_modules/n8n-editor-ui/dist \
 -v n8n_data:/home/node/.n8n \
 -e N8N_DEFAULT_LOCALE=zh-CN \
 -e N8N_SECURE_COOKIE=false \
 docker.n8n.io/n8nio/n8n
```

