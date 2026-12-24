---
title: GCC、GDB食用方法
published: 2022-03-06T17:21:40+08:00
category: 后端与编程语言
tags:
  - C/C++
draft: false
publish: true
---

## GCC

```shell
gcc -Wall -o test test.c
```

`-o`自定义目标文件

`-Wall`自动提示一些出错警告的信息

`-L` 链接一个库文件，`-L.`加上的点意义为将本目录文件作为查找库的根目录

## GDB

在GCC编译时需要添加一个参数：

```shell
gcc -ggdb3 -Wall -o test test.c
```

如无报错，即可启动GDB：

```shell
gdb test
```

### GDB指令

`break 10`在第十行设置断点。

`break test`在`test`函数处设置断点

`s / step`下一步

`c / continue`当程序在某一断点处停止后，用该指令可以继续执行，直至遇到断点或者程序结束

`u / until` 运行程序直到退出循环体

`r / run`运行

`q / quit`结束调试

`p / print`显示某个变量的值

`p *array@len` 输出数组

`enable` 恢复失效的断点

`disable `使断点失效

`clear` 清除断点

`bt / backtrace `查看堆栈信息

`watch`监测某变量或表达式，当发生变化时停止
