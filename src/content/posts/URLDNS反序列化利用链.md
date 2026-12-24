---
title: URLDNS反序列化利用链
published: 2025-05-09T16:53:19+08:00
category: 网络安全
tags:
  - Java安全
  - 漏洞分析
draft: false
publish: true
---

## URLDNS

`URLDNS`为ysoserial工具中的一条反序列化利用链，一般用于检测是否存在反序列化漏洞。

该利用链有以下特点：

- 不限制JDK版本，不使用第三方依赖
- 只能发起DNS请求，不能进行其他利用，只能验证是否存在反序列化

ysoserial源码中列出的利用链为如下

```
*   Gadget Chain:
 *     HashMap.readObject()
 *       HashMap.putVal()
 *         HashMap.hash()
 *           URL.hashCode()
```

其调用链为：`Deserializer.deserialize() -> HashMap.readObject() -> HashMap.putVal() -> HashMap.hash() -> URL.hashCode() -> getHostAddress()`

最终通过`getHostAddress()`发出dns请求。

参考：

- [告别脚本小子系列丨JAVA安全(6)——反序列化利用链（上） - FreeBuf网络安全行业门户](https://www.freebuf.com/articles/network/337124.html)
- [Java反序列化：URLDNS的反序列化调试分析 - FreeBuf网络安全行业门户](https://www.freebuf.com/articles/web/371930.html)

