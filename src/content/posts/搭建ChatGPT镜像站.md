---
title: 搭建ChatGPT镜像站
published: 2023-04-11T18:03:30+08:00
category: AI 与大模型
tags:
  - AI应用
  - 自建服务
draft: false
publish: true
---

## 需要准备的东西

- 一个ChatGPT帐号

  如果没有帐号，请参考https://mirror.xyz/0x6E12A28086548B11dfcc20c75440E0B3c10721f5/9O9CSqyKDj4BKUIil7NC1Sa1LJM-3hsPqaeW_QjfFBc

- 一台服务器

- 所使用的项目地址：https://github.com/Chanzhaoyu/chatgpt-web

## 使用Docker部署教程

为了便利部署，这里使用docker进行部署。

在服务器上使用docker拉取`chatgpt-web`

```shell
docker pull chenzhaoyu94/chatgpt-web
```

登录ChatGPT帐号后，打开https://chat.openai.com/api/auth/session

打开后会有一串JSON字符串，找到`"accessToken":`，将后面双引号的内容复制下来。

```shell
docker run --name chatgpt-web -d -p 3002:3002 --env OPENAI_ACCESS_TOKEN=[刚刚复制的内容] chatgpt-web
```

然后从外网使用`[你的ip]:3002`即可访问你的镜像站。

### 可以使用的环境参数

```dockerfile
 # 二选一
 OPENAI_API_KEY: sk-xxx
 # 二选一
 OPENAI_ACCESS_TOKEN: xxx
 # API接口地址，可选，设置 OPENAI_API_KEY 时可用
 OPENAI_API_BASE_URL: xxx
 # API模型，可选，设置 OPENAI_API_KEY 时可用，https://platform.openai.com/docs/models
 # gpt-4, gpt-4-0314, gpt-4-32k, gpt-4-32k-0314, gpt-3.5-turbo, gpt-3.5-turbo-0301, text-davinci-003, text-davinci-002, code-davinci-002
 OPENAI_API_MODEL: xxx
 # 反向代理，可选
 API_REVERSE_PROXY: xxx
 # 访问权限密钥，可选
 AUTH_SECRET_KEY: xxx
 # 每小时最大请求次数，可选，默认无限
 MAX_REQUEST_PER_HOUR: 0
 # 超时，单位毫秒，可选
 TIMEOUT_MS: 60000
 # Socks代理，可选，和 SOCKS_PROXY_PORT 一起时生效
 SOCKS_PROXY_HOST: xxx
 # Socks代理端口，可选，和 SOCKS_PROXY_HOST 一起时生效
 SOCKS_PROXY_PORT: xxx
 # HTTPS 代理，可选，支持 http，https，socks5
 HTTPS_PROXY: http://xxx:7890
```

