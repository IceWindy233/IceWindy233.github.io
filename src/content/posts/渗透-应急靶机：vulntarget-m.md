---
title: 渗透+应急靶机：vulntarget-m
published: 2025-05-27T19:23:50+08:00
category: 网络安全
tags:
  - 靶机实战
  - 蓝队
draft: false
publish: true
---

## 靶机拓扑图及配置

![图片](https://image.icewindy.cn/2025/05/da2a004bae0949da0684cc0302064bed.)

靶机配置：https://mp.weixin.qq.com/s?__biz=Mzg3NDYwNjQyMw==&mid=2247490554&idx=1&sn=4405de5d10e421cf7d0ed51e2e298eb4&scene=21#wechat_redirect

## 入口机1

### 尝试获取立足点

![image-20250527205047040](https://image.icewindy.cn/2025/05/d5293e53f1c01053842d5a0ec7bd313f.png)

通过fscan扫描发现一个nacos网页和两个nacos漏洞
