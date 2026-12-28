# 一角 · 个人主页

一个**本地优先**的个人网站：Vue 3 + Vite 构建，所有内容保存在浏览器的 IndexedDB 里，没有后端数据库、没有账号系统，一条 Docker 命令就能部署。

视觉上采用年轻、通透的极光玻璃风格：薄荷 / 电光蓝 / 紫罗兰渐变、局部毛玻璃卡片、Canvas 粒子连线、极光背景与细腻的入场动画，同时保留足够的留白与可读性。

## 功能

- **首次引导**：填写名字、身份、一句话介绍、邮箱，并挑选强调色；没有虚构人设，内容完全属于你。
- **公开页面**：首页、作品列表与详情、手记列表与详情（含目录、阅读进度、上下篇）、关于页、404 页。
- **编辑台 `/studio`**：
  - 概览：内容统计、最近更新、发布流程、存储占用。
  - 个人资料：基本信息、头像上传、简介、近况、社交链接、技能、时间线、强调色与主题。
  - 作品：新建 / 编辑 / 删除 / 上下排序、精选标记、6 套渐变封面、Markdown 正文与实时预览。
  - 手记：新建 / 编辑 / 删除、草稿与发布隔离、Markdown 正文与实时预览、搜索与状态筛选。
  - 数据与发布：导出 `seed.json`、下载完整备份、导入 JSON（覆盖确认）、恢复为发布版本、发布指南与命令复制。
- **本地持久化**：`profile` / `projects` / `notes` / `settings` 四个对象仓库，刷新、关闭浏览器后数据仍在。
- **外观**：浅色 / 深色主题、4 种强调色、主题色随系统与设置同步；支持 `prefers-reduced-motion`。
- **发布同步**：访客再次打开网站时，如果服务器上的 `seed.json` 比本地新，顶部会出现「站点有新的发布版本」提示，可一键同步或暂不。

## 技术栈

- Vue 3.5 + TypeScript + Vite 8
- Vue Router（History 模式）+ Pinia
- IndexedDB（原生封装，无第三方 ORM）
- marked + DOMPurify（Markdown 渲染与清洗）
- Manrope + Noto Sans SC 可变字体（本地打包，无外部字体请求）
- Nginx + Docker 多阶段构建

## 快速开始

需要 Node.js 20.19+（推荐 22 或 24）。

```bash
npm install
npm run dev
```

打开终端提示的地址（默认 `http://127.0.0.1:5173`）。

```bash
npm run typecheck   # 类型检查
npm run build       # 类型检查 + 生产构建，输出到 dist/
npm run preview     # 本地预览生产构建
```

## Docker 部署

```bash
docker compose up -d --build
```

打开 `http://localhost:8080`。容器内由 Nginx 托管静态文件，已配置：

- SPA 路由回退（`/work/xxx`、`/notes/xxx` 直接访问不会 404）
- `index.html` 与 `seed.json` 不缓存，`/assets/*` 长期缓存
- gzip 与基础安全响应头

修改端口：编辑 `docker-compose.yml` 中的 `"8080:80"`，例如改成 `"3000:80"`。

不使用 Compose 时：

```bash
docker build -t yijiao-personal-site .
docker run -d --name yijiao-site -p 8080:80 yijiao-personal-site
```

## 发布流程：让访客看到你的内容

IndexedDB 是按浏览器隔离的。你在自己电脑上编辑的内容，别人打开网站时默认看不到，需要把它固化成发布快照：

1. 在编辑台完成修改，进入「数据与发布」。
2. 点击「导出 seed.json」，浏览器会下载 `seed.json`。
3. 用下载的文件覆盖项目里的 `public/seed.json`。
4. 重新构建并启动容器：

   ```bash
   docker compose up -d --build
   ```

5. 已经访问过旧版本的访客会在页面顶部看到「站点有新的发布版本」，点击「立即同步」即可更新；也可以选择「暂不」，该版本不再提示。

> 首次访问的访客会读取服务器上的 `seed.json` 并写入自己的 IndexedDB，之后所有浏览都不再依赖服务器数据。

## 部署到 GitHub Pages

仓库里已经包含构建好的 `docs/` 目录，可直接用 GitHub Pages 托管：

1. 在 GitHub 仓库页面进入 **Settings → Pages**。
2. **Source** 选择 `Deploy from a branch`，分支选 `main`，目录选 `/docs`，保存。
3. 等待一两分钟后访问 `https://<你的用户名>.github.io/<仓库名>/`。

`docs/` 使用 `--base=/<仓库名>/` 构建，并附带 `404.html` 作为 SPA 回退；同时会根据 `public/seed.json` 预生成 `/work`、`/notes`、`/about`、`/studio` 以及每个作品 / 已发布手记的静态入口，因此直接访问这些深链接也会返回 200。

更新 GitHub Pages 内容：

```bash
npm run build:pages
```

如果仓库名不是 `yijiao-personal-site`，用环境变量指定 base 路径：

```bash
PAGES_BASE=/<仓库名>/ npm run build:pages
```

然后提交并推送 `docs/` 目录即可。

## 数据模型

数据库名：`yijiao-personal-site`（版本 1）。

| 对象仓库 | 主键 | 内容 |
| --- | --- | --- |
| `profile` | `profile` | 站点名、名字、身份、简介、头像、邮箱、社交链接、近况、技能、时间线、座右铭 |
| `projects` | `id` | 标题、简介、Markdown 详情、亮点、标签、状态、年份、角色、链接、封面、精选、排序 |
| `notes` | `id` | 标题、摘要、Markdown 正文、标签、日期、状态（`published` / `draft`） |
| `settings` | `settings` | 主题、强调色、是否完成引导、已同步的 seed 版本、已忽略的版本 |

`seed.json` 结构：

```json
{
  "version": 1,
  "generatedAt": "2026-12-28T00:00:00.000Z",
  "profile": { "...": "..." },
  "projects": [],
  "notes": []
}
```

## 自定义

- **强调色**：`src/config/theme.ts` 中的 `ACCENTS`（薄荷、电光蓝、青柠、珊瑚粉，各自包含浅色 / 深色变体）。
- **封面配色**：`src/config/theme.ts` 中的 `COVERS`（极光、星云、青柠、晚霞、柠檬、午夜，使用 `bg` → `bg2` 渐变）。
- **全局设计变量**：`src/assets/styles/main.css` 顶部的 CSS 变量（背景、玻璃透明度、圆角、阴影、字体等）。
- **极光背景**：`src/components/AuroraBackground.vue`。
- **粒子特效**：`src/components/ParticleField.vue`，可通过 `density`、`linkDistance`、`interactive` 调整密度与连线距离。
- **默认内容**：`public/seed.json`。

## 目录结构

```
.
├─ public/
│  ├─ favicon.svg
│  └─ seed.json              # 发布快照 / 默认内容
├─ src/
│  ├─ assets/styles/main.css # 设计变量与全局样式
│  ├─ components/            # 布局、粒子、封面、卡片、弹窗、编辑台组件
│  ├─ config/theme.ts        # 强调色与封面配色
│  ├─ db/                    # IndexedDB 封装与 seed 规范化
│  ├─ directives/reveal.ts   # 滚动入场指令
│  ├─ router/index.ts
│  ├─ stores/site.ts         # Pinia 站点状态与全部数据操作
│  ├─ utils/                 # Markdown、格式化、下载/复制
│  └─ views/                 # 公开页面与编辑台
├─ docs/                     # GitHub Pages 构建产物
├─ Dockerfile
├─ docker-compose.yml
├─ nginx.conf
└─ vite.config.ts
```

## 说明

- 网站没有后端、没有账号、没有埋点，也不会上传你的内容。
- 清除浏览器站点数据会清空本地编辑内容；重要内容请先「下载完整备份」或「导出 seed.json」。
- 头像以 Data URL 形式保存在 IndexedDB 中，建议使用 1:1 图片且不超过 1.5MB。
