---
title: polar靶场2023冬季个人挑战赛writeup-web
published: 2023-12-09T15:54:33+08:00
category: 网络安全
tags:
  - CTF
  - Web安全
draft: false
publish: true
---

# 简单

## cool

```php
<?php
if(isset($_GET['a'])){
    $a = $_GET['a'];
    if(is_numeric($a)){
        echo "no";
    }
    if(!preg_match("/flag|system|php/i", $a)){
        eval($a);
    }
}else{
    highlight_file(__FILE__);
}
?>
```

不能用尝试执行system，我们来试试用passthru()执行一下ls

![](https://image.icewindy.cn/2023/12/8b35aa6fe4ca20bcaf3695ebac72be90.png)

很好，进展很顺利，由于过滤了flag，我们直接用cat *来试试

![image-20231209160610183](https://image.icewindy.cn/2023/12/9fff76a9311453c6cbc188922a7b7571.png)

ok，成功取得flag。

## upload

![image-20231209175852951](https://image.icewindy.cn/2023/12/5fdb0ae85b8ab0544aea4b75deb20dd1.png)

打开源代码。发现有个注释，很像某种传值

![image-20231209175930653](https://image.icewindy.cn/2023/12/fa101a4740f8f430cf33848d9b82fb02.png)

试试加上去，发现出现了代码

![image-20231209183712700](https://image.icewindy.cn/2023/12/44984652817088af709b4ba81cbaf502.png)

审计一下php代码，发现是通过字符串匹配，然后将其替换为空来过滤掉相关后缀的文件。

先来试试上个图片马，发现似乎不会执行图片内的代码，看来只能上传php文件了。

![image-20231209184101857](https://image.icewindy.cn/2023/12/7b9ed9b2f9ea4f6926377bd8baf8f1d9.png)

在代码审计中发现，他只会替换一次php，那我们上传一个`.pphphp`让他在替换后变成`.php`不就可以了吗？直接试试

![image-20231209184243274](https://image.icewindy.cn/2023/12/fd631c6e64304cd39f81df8b019abf3a.png)

似乎成功了，直接启动蚁剑拿取flag

![image-20231209184330277](https://image.icewindy.cn/2023/12/c2335dffdecc8b47debb1224c61c45a8.png)

## cookie欺骗

先打开一遍，然后刷新用burpsuite劫持发现cookie里面有个参数user

![image-20231209193529372](https://image.icewindy.cn/2023/12/d00d50d9e0b76adbde42f683e888ebe1.png)

直接修改为admin，然后放行拿取flag

![image-20231209193559105](https://image.icewindy.cn/2023/12/04c70f8dde2916dbf127bd6f28da1252.png)

## 干正则

```PHP
<?php
error_reporting(0);
if (empty($_GET['id'])) {
    show_source(__FILE__);
    die();
} else {
    include 'flag.php';
    $a = "www.baidu.com";
    $result = "";
    $id = $_GET['id'];
    @parse_str($id);
    echo $a[0];
    if ($a[0] == 'www.polarctf.com') {
        $ip = $_GET['cmd'];
        if (preg_match('/flag\.php/', $ip)) {
            die("don't show flag!!!");
        }

        $result .= shell_exec('ping -c 2 ' . $a[0] . $ip);
        if ($result) {
            echo "<pre>{$result}</pre>";
        }
    } else {
        exit('其实很简单！');
    }
}
```

经过代码审计，我们发现我们需要完成两个任务

1. 把$a[0]修改为`www.polarctf.com`
2. 绕过`preg_match('/flag\.php/', $ip)`检查

我们将id构造为`id=a[0]=www.polarctf.com`，这样我们`a[0]=www.polarctf.com`通过@parse_str把原来的$a替换成了`www.polarctf.com`，完成了第一个任务。

![image-20231209202456378](https://image.icewindy.cn/2023/12/bd7fe86462e03d9c7ef47131fc9a5e75.png)

接下来我们需要构造命令，首先使用`;`结束掉Ping命令，然后再来考虑绕过，我第一时间想到的是`cat *`，然后不行

![image-20231209202533294](https://image.icewindy.cn/2023/12/e4cee474ec51fd1f7d8b1cd46bfaf766.png)

我们再来试试tac，倒置版的cat，成功拿取flag

![image-20231209202607260](https://image.icewindy.cn/2023/12/34438721b1e22077598b89fa04d1a066.png)

下面有个常见的cat的替代方案

![03483aca1d0af67cac014834e8b7bb2](https://image.icewindy.cn/2023/12/f2f79091d62b2b0b876a3aa928658eda.png)

还可以用sort来排序且展示所有文件的内容

# 中等

## phpurl

![image-20231209155540568](https://image.icewindy.cn/2023/12/22902067bba248cdfc4f73e43211fa78.png)

![image-20231209155548888](https://image.icewindy.cn/2023/12/247cb02b7de5b9193832406d1e94528f.png)

靶机给出的两个文件，首先我们来看这个文件名，直接用base64decode解码得到如下

![image-20231209155648382](https://image.icewindy.cn/2023/12/c545ac85c40d2f4243f1e512fca9e61e.png)

打开这个页面我们得到php代码页面

```php
<?php
if("xxs"===$_GET[sys]) {
  echo("<p>Not a good idea!</p>");
  exit();
}

$_GET[sys] = urldecode($_GET[sys]);
if($_GET[sys] == "xxs")
{
  echo "<p>Welcome to polar LABS!</p>";
  echo "<p>Flag: XXXXXXX </p>";
}
?>

what can you find？
```

简单分析得到，我们要传入一个url encode后的xxs

这里有一个陷阱，直接在本页面传入sys值什么反应都没有，这是因为这只是代码页面，我们要回到初始页面进行传值

![image-20231209155940379](https://image.icewindy.cn/2023/12/2c53008a87abe6130a2c0b3371da9dbe.png)

出现了这样的问题，很明显我们没有传递到url encode值进去，在服务器那端接受到的是普通的"xxs"，我们进行二次encode再传递即可成功获取到flag

![image-20231209160107474](https://image.icewindy.cn/2023/12/bd8658b6a2aa57d27076d86f23cda852.png)

## ezphp

![image-20231209161021746](https://image.icewindy.cn/2023/12/febaa479cfc5f37312e822763c38e20a.png)

页面没有隐藏信息，既然爬虫，那我就直接上目录爆破了

![image-20231209163435934](https://image.icewindy.cn/2023/12/81a950a31614c31df875939367c98fd3.png)

都访问一遍，发现两个比较重要的目录：/file/和/uploads/

![image-20231209164852415](https://image.icewindy.cn/2023/12/8646094263edcb0568e68f5c599485a5.png)

两个php都访问一下

file.php：

```php
<?php
/*
PolarD&N CTF
*/
highlight_file('file.php');
$filename = $_GET['filename'];
@include $filename;
?>
```

很明显是个文件包含，或许我们可以通过隔壁的upload上传一些东西来包含一下？

![image-20231209165000262](https://image.icewindy.cn/2023/12/b65de3bb2c87c0c77f8f659014d6fe9a.png)

![image-20231209165006786](https://image.icewindy.cn/2023/12/2becf49e1371b626c4ec52b78a1e8831.png)

上传文件限定了jpg之类的，很明显，我们需要做个图片马

用copy命令在cmd下制作一下phpinfo()的图片，看看有没有诈

![image-20231209165251191](https://image.icewindy.cn/2023/12/01e3d0abf46984305cd6f4889e9a8005.png)

![image-20231209165302313](https://image.icewindy.cn/2023/12/c9562edf226cf25a6703beab386b9f08.png)

文件在/uploads/images下

![image-20231209165415999](https://image.icewindy.cn/2023/12/8ff6dcf7b11e4d1bee732c02efca4029.png)

上传成功，我们再来构造一下url

![image-20231209165502960](https://image.icewindy.cn/2023/12/ab9e2ae21fb2182e442f4f0b195d7ff2.png)

居然没有诈，直接构造图片马

![image-20231209165556798](https://image.icewindy.cn/2023/12/edeb1819334184355d39215d34c92c92.png)

蚁剑启动！

![image-20231209165701381](https://image.icewindy.cn/2023/12/7b134d9b7b7b7ad99e0f94238c87d44c.png)

在用户目录下找到了flag

![image-20231209165729898](https://image.icewindy.cn/2023/12/18f51a3ef138d7f35380248026cf36ee.png)

## 你的马呢？

![image-20231209192416803](https://image.icewindy.cn/2023/12/c5d12eba65b4b9a7171236bf6380a307.png)

那我非得试试（）

![image-20231209184649809](https://image.icewindy.cn/2023/12/946fc9518a3c055b545d3cc8e6222ffa.png)

那就跟着他试试

![image-20231209185045140](https://image.icewindy.cn/2023/12/b2bb4d168c784fa2dfb9e2820679fea3.png)

![image-20231209184938176](https://image.icewindy.cn/2023/12/5cf6bfe1d29fcacb0a3cb49b5982c3dc.png)

分别提交了一个有php和一个没带php的，看来会检测文件内容，检测方式就是是否有`php`。那我修改一个php标签

```php
<?= @eval($_POST['hacker']); ?>
```

![](https://image.icewindy.cn/2023/12/002ec85bde3c053e951a51944ecd794b.jpg)

显示上传成功，但是服务器没有执行脚本，直接把内容打了出来

![image-20231209185441267](https://image.icewindy.cn/2023/12/67cf165ce24ca0e5501d94a00a23c76a.png)

我们发现打开靶机的时候，他有一个file的参数，那我们把我们这个jsp文件传进去试试

浏览器显示为空，很明显里面的php标签被执行了，直接用蚁剑连接

![image-20231209192704109](https://image.icewindy.cn/2023/12/914076ff65733a355e9de67566471381.png)

测试成功，直接拿取flag

![](https://image.icewindy.cn/2023/12/ad1f54bc27babadd9a1dbccc3d61a0ec.png)
