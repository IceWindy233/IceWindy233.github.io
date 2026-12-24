---
title: CobaltStrike流量特征
published: 2025-06-01T15:46:36+08:00
category: 网络安全
tags:
  - 蓝队
  - 流量分析
draft: false
publish: true
---

原文与图片来源：https://www.ddosi.org/cobaltstrike/

## 基础特征（修改profile/证书可隐藏）

### http请求

http-beacon通信中，在默认profile文件的情况下，会使用get方法向`/ca /dpixel /__utm.gif`等地址发起请求，同时会存在cookie字段、其值为base64编码后的非对称算法加密数据。

```json
# default c2-http profile
# define indicators for an HTTP GET
http-get {
    # Beacon will randomly choose from this pool of URIs
    set uri "/ca /dpixel /__utm.gif /pixel.gif /g.pixel /dot.gif /updates.rss /fwlink /cm /cx /pixel /match /visit.js /load /push /ptj /j.ad /ga.js /en_US/all.js /activity /IE9CompatViewList.xml";

    client {
        # base64 encode session metadata and store it in the Cookie header.
        metadata {
            base64;
            header "Cookie";
        }
    }

    server {
        # server should send output with no changes
        header "Content-Type" "application/octet-stream";

        output {
            print;
        }
    }
}
```

![CobaltStrike 流量分析与入侵检测](https://image.icewindy.cn/2025/06/d7dc72328b20ce817a315ecc908974f6.webp)

### https证书

https-beacon通信中，默认情况下使用空证书建立加密通信

![CobaltStrike 流量分析与入侵检测](https://image.icewindy.cn/2025/06/6a1c959be7cabea5a4743ecae1ec3ce7.webp)

### dns异常返回值

dns-beacon通信中，默认使用 “cdn.”、“www6.”、“api.”、“www.”、“post.” 为开头发起 dns 请求，并且查询结果伴随 0.0.0.0、0.0.0.80、0.0.0.241 等非常规 IP 。

![CobaltStrike 流量分析与入侵检测](https://image.icewindy.cn/2025/06/90ae7d030f094d118fd886fe151c7c81.webp)

## 强特征（需修改源码）

### chechsum8

采用staging模式的CS木马会向指定的服务器随机符合checksum8规则（路径的 ascii 之和与 256 取余计算值等于 92 ）的路径下载stage。即使修改下载地址，但c2服务器依然会对符合checksum8规则的地址作出响应。

![CobaltStrike 流量分析与入侵检测](https://image.icewindy.cn/2025/06/469e20c6d665153a0bc415831ed7b0ce.webp)

### ja3/ja3s

ja3 和 ja3s 分别代表 tls 握手阶段的 client-hello、server-hello 的数据集合计算出的哈希值（md5），相同版本相同系统下指纹相同，该特征与操作系统、cobaltstrike 版本有关，profile 文件无法对其修改。

```
# win10-https-beacon-ja3 指纹：72a589da586844d7f0818ce684948eea
```

![CobaltStrike 流量分析与入侵检测](https://image.icewindy.cn/2025/06/0ec7450b093fb714ad7f551a738684ab.webp)

```
# centos-cs4.4-ja3s 指纹：fd4bc6cea4877646ccd62f0792ec0b62
```

![CobaltStrike 流量分析与入侵检测](https://image.icewindy.cn/2025/06/5aa59d94f5cef14273a3337d76f48d86.webp)
