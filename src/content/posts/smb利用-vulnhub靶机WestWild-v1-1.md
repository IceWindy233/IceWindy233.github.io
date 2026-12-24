---
title: smb利用-vulnhub靶机WestWild v1.1
published: 2023-12-10T11:15:51+08:00
category: 网络安全
tags:
  - 靶机实战
  - 渗透测试
draft: false
publish: true
---

下载地址：https://www.vulnhub.com/entry/westwild-11,338/

![image-20231212191455232](https://image.icewindy.cn/2023/12/4e52f131eec0b3214bc1df68f8dab356.png)

用netdiscover扫描本网段的存活主机

![image-20231212192040192](https://image.icewindy.cn/2023/12/833df19c0cd16504cdbb8db37178828a.png)

确定机子为VMware的主机，ip为192.168.31.89

## 端口扫描

### tcp端口扫描

![image-20231212192309263](https://image.icewindy.cn/2023/12/6f35f2276cae7f329f154e54ad4a8fcc.png)

### 详细信息扫描

![image-20231212192427356](https://image.icewindy.cn/2023/12/5dd317c29a47a0f2209b526855c517d7.png)

## 访问网页

![image-20231212192633329](https://image.icewindy.cn/2023/12/db898f396af3e90e42f17b4e18b444c6.png)

没什么信息，源码里也什么都没有。

### 目录爆破

既然没东西，那还是目录爆破一下，看看有什么可用目录

![image-20231212192926439](https://image.icewindy.cn/2023/12/a402b2a3cfe813356e322b7670a9be93.png)

![image-20231212192955439](https://image.icewindy.cn/2023/12/cb9685659f4b718cb456a58c5b587007.png)

![image-20231212193006751](https://image.icewindy.cn/2023/12/8921aa3dfb19f1004f58747736e039f5.png)

一个没有权限，一个是网站主页，没有价值。

## smb共享（445端口）

在详细信息扫描那里，我们看到了靶机开启了SMB服务，也就是存在共享文件

我们用enum4linux枚举一下用户和共享文件夹

![image-20231212193317229](https://image.icewindy.cn/2023/12/511a467206c153688259a3d65b2024e8.png)

![image-20231212193343126](https://image.icewindy.cn/2023/12/73e7cebb3a4c2c42dc8c140bd75e5ee0.png)

可能为空密码，且存在一个wave的文件夹，直接用smbclient访问

![image-20231212193641827](https://image.icewindy.cn/2023/12/213abfe16264cc8e0722616a8d236cda.png)

还真没密码啊？

![image-20231212193717776](https://image.icewindy.cn/2023/12/130273a117f73b9857e2a5dc56bc2f61.png)

应该是什么编码，解码一下

![image-20231212193746613](https://image.icewindy.cn/2023/12/9351567718bfce1fad1ec89b5d850c27.png)

base64解码得到用户名密码和flag1

## 提权

用上面得到的用户名密码通过ssh连接

![image-20231212194040369](https://image.icewindy.cn/2023/12/de3a7b4beb26b85a660135f19088bf35.png)

这个用户看起来并没有提权到root的权限，我们来看看这个用户有什么有写权限的文件

使用下面这个命令我们可以查到

```bash
find / -perm 0777 -type f 2>/dev/null
```

![image-20231212194146845](https://image.icewindy.cn/2023/12/17d64e86c8fc0cb9f5f61f916c676412.png)

直接执行一下这个.sh文件看看

![image-20231212194223399](https://image.icewindy.cn/2023/12/7e0239e8bef446b7294ef38d3f76f173.png)

另外一个用户名密码，我们用ssh登录

![image-20231212194314454](https://image.icewindy.cn/2023/12/c19ad68869e71bc3a279bd6a661e29a3.png)

拿到root权限

![image-20231212194351316](https://image.icewindy.cn/2023/12/4dcc4a17147ac27027e61d1d78878635.png)

并且回到root目录下，拿到flag2。完成此靶机渗透
