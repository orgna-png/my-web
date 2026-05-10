# 消失的AD配方 · AD钙奶 30 周年悬疑 H5

> 按完整脚本《消失的 AD 配方》制作的沉浸式悬疑互动 H5。  
> 纯静态（HTML + CSS + JS），无任何服务端依赖，**拖到任何静态托管即可上线**。  
> 竖屏 9:16，移动端优先，桌面浏览器访问会自动居中为 H5 画布。

---

## 📦 部署步骤（任选其一）

### 方式 1 · 静态托管平台（推荐）
把整个目录内容（`index.html` 同级的所有文件与 `assets/` `css/` `js/` 目录）上传到以下任一服务：

- **Vercel / Netlify / GitHub Pages / Cloudflare Pages** → 直接上传文件夹或 `dist.zip`
- **腾讯云 EdgeOne Pages / 腾讯云 CloudBase 静态托管** → 拖入即可
- **阿里云 OSS / AWS S3 + CloudFront** → 上传到桶并开启静态网站托管

### 方式 2 · 任意 Web 服务器
直接放到 Nginx / Apache / IIS 的 document root：

```nginx
# Nginx 示例
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/h5;

    location / {
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # 开启 gzip 可减小传输体积
    gzip on;
    gzip_types text/css application/javascript image/svg+xml;
}
```

### 方式 3 · 本地预览（测试用）

**PowerShell（Windows 内置，无需依赖）**

```powershell
cd h5
# 启动一个简单静态服务器（见仓库根目录 serve.ps1）
powershell -File ../serve.ps1
# 然后浏览器打开：http://127.0.0.1:17326/
```

**Python / Node**

```bash
cd h5
python -m http.server 8080
# 或
npx --yes serve -p 8080 .
```

---

## 🎬 完整剧情 & 通关线索

| 幕 | 场景 | 解谜方式 | 解锁 |
|---|---|---|---|
| 第一幕 | 老厂房密室疑云 | 点击保险柜 → 五扇年代光之门 | 剧情入口 |
| 第二幕 | 1996 · 小卖部 | 4 位滚轮：A=1 D=4 Ca=20 → **1420** | 碎片① 绿 |
| 第三幕 | 2000 · 小学教室 | 周三值日员 → **张大力** | 碎片② 粉 |
| 第四幕 | 2010 · 夕阳老街 | 选第 C 条路（瓶盖印记），工厂内输入 **快乐** | 碎片③ 橙 |
| 第五幕 | 2020 · 深夜写字楼 | 口味数 **5** + Ca+milk **营养 / 成长** | 碎片④ 蓝 |
| 第六幕 | 2026 · 天选时刻 | 选择本命口味 → 生成 AD 人格 | 碎片⑤ 紫 |
| **最终挑战** | 拼图 | 3×3 滑动拼回「时光配方」瓶 | 解锁终章 |
| 终章 | 配方复原 | 五片碎片融合 · Canvas 生成专属海报 | 🎉 |

## ✨ 特性清单

- **美式卡通风**：厚黑描边、扁平高饱和、贴纸感、手写字体（Luckiest Guy + ZCOOL KuaiLe + Fredoka）
- **14 张 AI 生成的原创卡通插画**（Gravity Falls / Hilda 风）
- **互动角色 AD 侦探小哇**：纯 SVG 绘制，6 种表情，情境对白，打字机效果气泡
- **3×3 滑动拼图小游戏**：倒推打乱算法，确保 100% 可解
- **Web Audio 合成音效**：BGM 循环 + 10 种交互音（无外部音频文件）
- **动态海报生成**：Canvas 输出 720×1280 PNG，可长按保存
- **顶部静音按钮** + 首次点击即可开启音频

## 📂 目录结构

```
h5/
├── index.html            # 主入口
├── css/
│   ├── style.css         # 主样式（卡通风核心）
│   ├── buddy.css         # 互动角色样式
│   ├── puzzle.css        # 拼图样式
│   └── audio.css         # 静音按钮 / 音频提示
├── js/
│   ├── audio.js          # Web Audio 音效引擎（最先加载）
│   ├── puzzle.js         # 拼图逻辑
│   └── app.js            # 主逻辑 / 角色 / 场景 / 海报
└── assets/
    ├── scenes/  (8 张卡通场景背景)
    └── props/   (6 张道具：5 片碎片 + 时光配方瓶)
```

## 🌐 浏览器兼容

- iOS Safari 12+
- Android Chrome 70+
- PC Chrome/Edge/Firefox/Safari 最新版
- 微信内置浏览器（X5）✅

## 📊 包体大小

- 代码 + 样式：约 **60 KB**
- 图片资源：约 **19 MB**（14 张 1024×1536 高清卡通插画）
- 总计：约 **20 MB**

如需极致减小包体，可将 `assets/` 下的 PNG 用 TinyPNG / Squoosh 压缩到 60% 质量以内。

## 📄 协议

内部项目使用；美术资源由 AI 生成，商用前请确认版权。
