---
title: HTB靶机-APT
published: 2023-09-24T10:35:17+08:00
category: 网络安全
tags:
  - 靶机实战
  - 渗透测试
draft: false
publish: true
series: "HTB 靶机复盘"
---

## Nmap扫描

**tcp端口扫描**

![image-20240212151931745](https://image.icewindy.cn/2024/02/f79bf7b14fc620a9a8bfebcbd10fe1ca.png)

**udp端口扫描**

![image-20240212152025613](https://image.icewindy.cn/2024/02/73c99bb98d35c9b3f4156d94faf059cb.png)

无开放端口

**详细信息扫描**

![image-20240212152057563](https://image.icewindy.cn/2024/02/bab8f5d37c9580d73fb9ff7f14771bb0.png)

服务分别是

80：微软的IIS服务器，版本号为10.0，一个web服务

135：windows远程过程调用

服务器系统为Windows Server，大概率为2016

## 80端口尝试

由于80端口开放，且为一个Web服务，我们来访问看看

![image-20240212153223605](https://image.icewindy.cn/2024/02/089ef895756ca4d780f505212584e260.png)

应该是一个提供虚拟主机服务的网站，网页使用到的技术我们可以用工具看到

![image-20240212153434921](https://image.icewindy.cn/2024/02/04af4c15717707dc7f347b2e889a9c68.png)

发现在support页面存在一个表单，我们随便填写一些信息提交看看有什么反应

![image-20240212154401040](https://image.icewindy.cn/2024/02/79c42268f8f19828ce64658d8ccdb228.png)

发现连接不上提交到的站点，那似乎没有利用价值了。通过查看源码可知，这个网站是该地址的镜像网站，所以我们连接不上

![image-20240212154600316](https://image.icewindy.cn/2024/02/7207c54abb6efd41c5b89df845d54a69.png)

并且我们得到了一个信息，网页是由HTTrack Website Copier/3.x制作的，但是通过我们检索，发现并没有什么可以利用的漏洞。

**目录爆破**

尝试使用目录爆破，看看有没有可用的目录

![image-20240212154741065](https://image.icewindy.cn/2024/02/f6fe91d264ad1f14b7d8022028414594.png)

并没有扫描可用的信息。

## 135端口尝试

由于135端口是一个rpc服务，所以首先想到的是rpcclient。

使用rpcclient尝试与135端口进行连接

![image-20240212165805609](https://image.icewindy.cn/2024/02/d48d9b91bd5e59397ef56826061a98e7.png)

然而并不可行。我们来尝试一下其他的rpc工具，例如python-impacket里的rpcmap.py工具

![image-20240212171524188](https://image.icewindy.cn/2024/02/95e33a9208249208c877964446ab1bb4.png)

使用`rpcmap.py 'ncacn_ip_tcp:10.10.10.213[135]'`枚举出所有的服务

```
Impacket v0.10.1.dev1+20230718.100545.fdbd2568 - Copyright 2022 Fortra

Procotol: N/A
Provider: rpcss.dll
UUID: 00000136-0000-0000-C000-000000000046 v0.0

Protocol: [MS-DCOM]: Distributed Component Object Model (DCOM) Remote
Provider: rpcss.dll
UUID: 000001A0-0000-0000-C000-000000000046 v0.0

Procotol: N/A
Provider: rpcss.dll
UUID: 0B0A6584-9E0F-11CF-A3CF-00805F68CB1B v1.1

Procotol: N/A
Provider: rpcss.dll
UUID: 1D55B526-C137-46C5-AB79-638F2A68E869 v1.0

Procotol: N/A
Provider: rpcss.dll
UUID: 412F241E-C12A-11CE-ABFF-0020AF6E7A17 v0.2

Protocol: [MS-DCOM]: Distributed Component Object Model (DCOM) Remote
Provider: rpcss.dll
UUID: 4D9F4AB8-7D1C-11CF-861E-0020AF6E7C57 v0.0

Procotol: N/A
Provider: rpcss.dll
UUID: 64FE0B7F-9EF5-4553-A7DB-9A1975777554 v1.0

Protocol: [MS-DCOM]: Distributed Component Object Model (DCOM) Remote
Provider: rpcss.dll
UUID: 99FCFEC4-5260-101B-BBCB-00AA0021347A v0.0

Protocol: [MS-RPCE]: Remote Management Interface
Provider: rpcrt4.dll
UUID: AFA8BD80-7D8A-11C9-BEF4-08002B102989 v1.0

Procotol: N/A
Provider: rpcss.dll
UUID: B9E79E60-3D52-11CE-AAA1-00006901293F v0.2

Procotol: N/A
Provider: rpcss.dll
UUID: C6F3EE72-CE7E-11D1-B71E-00C04FC3111A v1.0

Procotol: N/A
Provider: rpcss.dll
UUID: E1AF8308-5D1F-11C9-91A4-08002B14A0FA v3.0

Procotol: N/A
Provider: rpcss.dll
UUID: E60C73E6-88F9-11CF-9AF1-0020AF6E72F4 v2.0
```

我们要对这些uuid进行进一步爆破，看他是什么内容

```
❯ rpcmap.py 'ncacn_ip_tcp:10.10.10.213[135]' -brute-uuids -brute-opnums
Impacket v0.10.1.dev1+20230718.100545.fdbd2568 - Copyright 2022 Fortra

Procotol: N/A
Provider: rpcss.dll
UUID: 00000136-0000-0000-C000-000000000046 v0.0
Opnums 0-64: rpc_s_access_denied

Protocol: [MS-DCOM]: Distributed Component Object Model (DCOM) Remote
Provider: rpcss.dll
UUID: 000001A0-0000-0000-C000-000000000046 v0.0
Opnums 0-64: rpc_s_access_denied

Procotol: N/A
Provider: rpcss.dll
UUID: 0B0A6584-9E0F-11CF-A3CF-00805F68CB1B v1.0
Opnums 0-64: rpc_s_access_denied

Procotol: N/A
Provider: rpcss.dll
UUID: 0B0A6584-9E0F-11CF-A3CF-00805F68CB1B v1.1
Opnums 0-64: rpc_s_access_denied

Procotol: N/A
Provider: rpcss.dll
UUID: 1D55B526-C137-46C5-AB79-638F2A68E869 v1.0
Opnums 0-64: rpc_s_access_denied

Procotol: N/A
Provider: rpcss.dll
UUID: 412F241E-C12A-11CE-ABFF-0020AF6E7A17 v0.0
Opnums 0-64: rpc_s_access_denied

Procotol: N/A
Provider: rpcss.dll
UUID: 412F241E-C12A-11CE-ABFF-0020AF6E7A17 v0.2
Opnums 0-64: rpc_s_access_denied

Protocol: [MS-DCOM]: Distributed Component Object Model (DCOM) Remote
Provider: rpcss.dll
UUID: 4D9F4AB8-7D1C-11CF-861E-0020AF6E7C57 v0.0
Opnums 0-64: rpc_s_access_denied

Procotol: N/A
Provider: rpcss.dll
UUID: 64FE0B7F-9EF5-4553-A7DB-9A1975777554 v1.0
Opnums 0-64: rpc_s_access_denied

Protocol: [MS-DCOM]: Distributed Component Object Model (DCOM) Remote
Provider: rpcss.dll
UUID: 99FCFEC4-5260-101B-BBCB-00AA0021347A v0.0
Opnum 0: rpc_x_bad_stub_data
Opnum 1: rpc_x_bad_stub_data
Opnum 2: rpc_x_bad_stub_data
Opnum 3: success
Opnum 4: rpc_x_bad_stub_data
Opnum 5: success
Opnums 6-64: nca_s_op_rng_error (opnum not found)

Protocol: [MS-RPCE]: Remote Management Interface
Provider: rpcrt4.dll
UUID: AFA8BD80-7D8A-11C9-BEF4-08002B102989 v1.0
Opnum 0: success
Opnum 1: rpc_x_bad_stub_data
Opnum 2: success
Opnum 3: success
Opnum 4: rpc_x_bad_stub_data
Opnums 5-64: nca_s_op_rng_error (opnum not found)

Procotol: N/A
Provider: rpcss.dll
UUID: B9E79E60-3D52-11CE-AAA1-00006901293F v0.0
Opnums 0-64: rpc_s_access_denied

Procotol: N/A
Provider: rpcss.dll
UUID: B9E79E60-3D52-11CE-AAA1-00006901293F v0.2
Opnums 0-64: rpc_s_access_denied

Procotol: N/A
Provider: rpcss.dll
UUID: C6F3EE72-CE7E-11D1-B71E-00C04FC3111A v1.0
Opnums 0-64: rpc_s_access_denied

Procotol: N/A
Provider: rpcss.dll
UUID: E1AF8308-5D1F-11C9-91A4-08002B14A0FA v3.0
Opnum 0: rpc_fault_cant_perform
Opnum 1: rpc_fault_cant_perform
Opnum 2: rpc_x_bad_stub_data
Opnum 3: rpc_x_bad_stub_data
Opnum 4: rpc_x_bad_stub_data
Opnum 5: rpc_fault_cant_perform
Opnum 6: rpc_fault_cant_perform
Opnum 7: rpc_x_bad_stub_data
Opnum 8: rpc_x_bad_stub_data
Opnums 9-64: nca_s_op_rng_error (opnum not found)

Procotol: N/A
Provider: rpcss.dll
UUID: E60C73E6-88F9-11CF-9AF1-0020AF6E72F4 v2.0
Opnums 0-64: rpc_s_access_denied

[*] Tested 354 UUID(s)
```

