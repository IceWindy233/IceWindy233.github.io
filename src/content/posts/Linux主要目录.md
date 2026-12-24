---
title: Linux主要目录
published: 2022-03-06T17:22:59+08:00
category: 工程与效率
tags:
  - Linux
draft: false
publish: true
---

## 简介

大部分Linux系统的主要目录和内容都遵循着FHS（文件系统层次结构标准）标准，但并不是所有的Linux系统都完全执行FHS标准。

在FHS中，所有的文件和目录都在跟目录“/”下，无论他们是否在同一物理设备中（例如不在同一硬盘中）。

## 目录结构

图表来自维基百科：

| 目录               | 描述                                                         |
| :----------------- | :----------------------------------------------------------- |
| `/`                | *第一层次结构* 的根、 整个文件系统层次结构的[根目录](https://zh.m.wikipedia.org/wiki/根目录)。 |
| `/bin/`            | 需要在[单用户模式](https://zh.m.wikipedia.org/wiki/單用戶模式)可用的必要命令（[可执行文件](https://zh.m.wikipedia.org/wiki/可执行文件)）；面向所有用户，*例如*： [cat](https://zh.m.wikipedia.org/wiki/Cat_(Unix))、 [ls](https://zh.m.wikipedia.org/wiki/Ls)、 [cp](https://zh.m.wikipedia.org/wiki/Cp_(Unix))。 |
| `/boot/`           | [引导程序](https://zh.m.wikipedia.org/wiki/引导程序)文件，*例如：* [kernel](https://zh.m.wikipedia.org/wiki/内核)、[initrd](https://zh.m.wikipedia.org/wiki/Initrd)；时常是一个单独的分区[8](8.md)(https://zh.m.wikipedia.org/zh/文件系统层次结构标准#cite_note-8) |
| `/dev/`            | 必要[设备](https://zh.m.wikipedia.org/wiki/设备文件系统), *例如：*`/dev/null`. |
| `/etc/`            | 特定主机，系统范围内的[配置文件](https://zh.m.wikipedia.org/wiki/配置文件)。关于这个名称目前有争议。在贝尔实验室关于UNIX实现文档的早期版本中，/etc 被称为*[etcetera](https://zh.m.wikipedia.org/wiki/等等)*， [9](9.md)(https://zh.m.wikipedia.org/zh/文件系统层次结构标准#cite_note-9) 这是由于过去此目录中存放所有不属于别处的所有东西（然而，FHS限制/etc只能存放静态配置文件，不能包含二进制文件）。 [10](10.md)(https://zh.m.wikipedia.org/zh/文件系统层次结构标准#cite_note-10) 自从早期文档出版以来，目录名称已被以各种方式重新称呼。最近的解释包括[逆向首字母缩略词](https://zh.m.wikipedia.org/wiki/逆向首字母缩略词)如："可编辑的文本配置"（英文 "Editable Text Configuration"）或"扩展工具箱"（英文 "Extended Tool Chest"）。 [11](11.md)(https://zh.m.wikipedia.org/zh/文件系统层次结构标准#cite_note-11) |
| `/etc/opt/`        | `/opt/`的配置文件                                            |
| `/etc/X11/`        | [X Window系统](https://zh.m.wikipedia.org/wiki/X_Window系统)(版本11)的配置文件 |
| `/etc/sgml/`       | [SGML](https://zh.m.wikipedia.org/wiki/SGML)的配置文件       |
| `/etc/xml/`        | [XML](https://zh.m.wikipedia.org/wiki/XML)的配置文件         |
| `/home/`           | 用户的[家目录](https://zh.m.wikipedia.org/wiki/家目录)，包含保存的文件、个人设置等，一般为单独的分区。 |
| `/lib/`            | `/bin/` 和 `/sbin/`中二进制文件必要的[库](https://zh.m.wikipedia.org/wiki/函式庫)文件。 |
| `/media/`          | 可移除媒体(如[CD-ROM](https://zh.m.wikipedia.org/wiki/CD-ROM))的挂载点 (在FHS-2.3中出现)。 |
| `/mnt/`            | 临时[挂载](https://zh.m.wikipedia.org/wiki/挂载)的文件系统。 |
| `/opt/`            | 可选[应用软件](https://zh.m.wikipedia.org/wiki/应用软件) [包](https://zh.m.wikipedia.org/wiki/软件包)。[12](12.md)(https://zh.m.wikipedia.org/zh/文件系统层次结构标准#cite_note-12) |
| `/proc/`           | 虚拟[文件系统](https://zh.m.wikipedia.org/wiki/文件系统)，将[内核](https://zh.m.wikipedia.org/wiki/内核)与[进程](https://zh.m.wikipedia.org/wiki/进程)状态归档为文本文件。*例如：*uptime、 network。在Linux中，对应[Procfs](https://zh.m.wikipedia.org/wiki/Procfs)格式挂载。 |
| `/root/`           | [超级用户](https://zh.m.wikipedia.org/wiki/超级用户)的[家目录](https://zh.m.wikipedia.org/wiki/家目录) |
| `/sbin/`           | 必要的系统二进制文件，*例如：* init、 ip、 mount。           |
| `/srv/`            | 站点的具体[数据](https://zh.m.wikipedia.org/wiki/数据)，由系统提供。 |
| `/tmp/`            | 临时文件(参见 `/var/tmp`)，在系统重启时目录中文件不会被保留。 |
| `/usr/`            | 用于存储只读用户数据的*第二层次*； 包含绝大多数的([多](https://zh.m.wikipedia.org/wiki/多用户))用户工具和应用程序[13](13.md)(https://zh.m.wikipedia.org/zh/文件系统层次结构标准#cite_note-13)，注意不是user的缩写，而是"Unix Software Resource"的缩写。 |
| `/usr/bin/`        | 非必要[可执行文件](https://zh.m.wikipedia.org/wiki/可执行文件) (在[单用户模式](https://zh.m.wikipedia.org/wiki/單用戶模式)中不需要)；面向所有用户。 |
| `/usr/include/`    | 标准[包含文件](https://zh.m.wikipedia.org/wiki/头文件)。     |
| `/usr/lib/`        | `/usr/bin/`和`/usr/sbin/`中二进制文件的[库](https://zh.m.wikipedia.org/wiki/库)。 |
| `/usr/sbin/`       | 非必要的系统二进制文件，*例如：*大量[网络服务](https://zh.m.wikipedia.org/wiki/网络服务)的[守护进程](https://zh.m.wikipedia.org/wiki/守护进程)。 |
| `/usr/share/`      | [体系结构](https://zh.m.wikipedia.org/wiki/体系结构)无关（共享）数据。 |
| `/usr/src/`        | [源代码](https://zh.m.wikipedia.org/wiki/源代码),*例如:*内核源代码及其头文件。 |
| `/usr/X11R6/`      | [X Window系统](https://zh.m.wikipedia.org/wiki/X_Window系统) 版本 11, Release 6. |
| `/usr/local/`      | 本地数据的*第三层次*， 具体到本台主机。通常而言有进一步的子目录， *例如：*`bin/`、`lib/`、`share/`.[14](14.md)(https://zh.m.wikipedia.org/zh/文件系统层次结构标准#cite_note-14) |
| `/var/`            | 变量文件——在正常运行的系统中其内容不断变化的文件，如日志，脱机文件和临时电子邮件文件。有时是一个单独的分区。 |
| `/var/cache/`      | 应用程序缓存数据。这些数据是在本地生成的一个耗时的I/O或计算结果。应用程序必须能够再生或恢复数据。缓存的文件可以被删除而不导致数据丢失。 |
| `/var/lib/`        | 状态信息。 由程序在运行时维护的持久性数据。 *例如：*数据库、包装的系统元数据等。 |
| `/var/lock/`       | 锁文件，一类跟踪当前使用中资源的文件。                       |
| `/var/log/`        | 日志文件，包含大量日志文件，为了防止日志占满根分区，生产环境中一般是单独分区。 |
| `/var/mail/`       | 用户的[电子邮箱](https://zh.m.wikipedia.org/wiki/电子邮箱)。 |
| `/var/run/`        | 自最后一次启动以来运行中的系统的信息，*例如：*当前登录的用户和运行中的[守护进程](https://zh.m.wikipedia.org/wiki/守护进程)、一些守护进程的pid文件、socket文件。现已经被/run代替[15](15.md)(https://zh.m.wikipedia.org/zh/文件系统层次结构标准#cite_note-15)。 |
| `/var/spool/`      | 等待处理的任务的[脱机文件](https://zh.m.wikipedia.org/w/index.php?title=脱机文件&action=edit&redlink=1)，*例如：*打印队列和未读的邮件。 |
| `/var/spool/mail/` | 用户的邮箱(不鼓励的存储位置)                                 |
| `/var/tmp/`        | 在系统重启过程中可以保留的临时文件。                         |
| `/run/`            | 代替/var/run目录。                                           |
