---
title: golang基础笔记（1）：环境配置
published: 2023-01-18T15:05:32+08:00
category: 后端与编程语言
tags:
  - Go
draft: false
publish: true
series: "Golang 基础笔记"
---

## Golang安装

Go语言支持大部分常见系统与处理器架构：

- Linux
- MacOS
- Windows
- ...

我们可以前往Golang的官方网站[下载](https://go.dev/dl/)对应安装包或者二进制包

![image-20230118152006239](https://image.icewindy.cn/202301181520285.png)

本文以Linux平台作为演示，类Unix使用二进制包安装的流程大致相同

![image-20230128144902213](https://image.icewindy.cn/202301281449255.png)

步骤大致如下

1. 下载二进制包 go1.x.x.linux-amd64.tar.gz

2. 进入保存的文件夹，将二进制包解压到/usr/local目录下：

   ```bash
   tar -C /usr/local -xzf go1.x.x.linux-amd64.tar.gz
   ```

3. 将/usr/local/go/bin目录添加到PATH环境变量下：

   直接使用命令只能临时添加，因此我们选用编辑终端的配置文件，首先我们需要确定自己的终端配置文件是哪个

   我是zsh终端，因此我们需要修改~/.zshrc，将命令添加到该文件末尾（最好做上注释）。

   ```bash
   #golang
   export PATH=$PATH:/usr/local/go/bin
   ```

4. 测试

   ![image-20230118154146591](https://image.icewindy.cn/202301181541611.png)

   安装完成！
