# 个人博客平台（本地版）

React 前端 + Fastify 后端 + SQLite 数据层，专为本地单人写作场景打造。全部运行在开发者机器上，无需外部服务。

## 功能概览

- **API 层**：Fastify + Prisma + Zod，支持 JWT 登录、帖子/设置 CRUD、媒体文件上传。
- **管理后台**：React + Vite，提供 Markdown 编辑器、实时预览、封面上传、站点设置表单、草稿自动保存。
- **读者端**：首页与文章详情页直接消费同一 API，展示当前内容。
- **本地优先**：SQLite 文件数据库、密码 + JWT 守护、无需云端依赖。

## 环境要求

- [Node.js 20+](https://nodejs.org/)（推荐启用 `corepack`）
- [pnpm 8+](https://pnpm.io/)

## 初始化步骤

```bash
pnpm install

# 生成/同步 SQLite schema，并导入示例文章与设置
corepack pnpm --filter @blog/api db:push
corepack pnpm --filter @blog/api db:seed
```

复制 `apps/api/.env.example` 为 `.env`，并根据需要修改：

```bash
cd apps/api
cp .env.example .env
# ADMIN_PASSWORD=your-secret
# JWT_SECRET=your-jwt-secret
# UPLOAD_DIR=../uploads (可调整)
```

## 启动项目

建议两个终端分别运行：

```bash
# 后端 API (http://localhost:4000)
corepack pnpm --filter @blog/api dev

# 前端 (http://localhost:5173)，已代理 /api 到 4000
corepack pnpm --filter @blog/web dev
```

## 使用说明

1. 打开 `http://localhost:5173/` 浏览主页。
2. 点击导航中的 **Admin**，输入 `.env` 里配置的密码完成登录（登录成功后本地会保存 JWT）。
3. 在后台可以：
   - 新建/编辑文章（标题、Slug、摘要、标签、Markdown 正文、草稿/发布状态）。
   - 上传图片 / 资源，上传后自动填入封面 URL。
   - 调整站点设置（标题、标语、作者简介、社交链接）。
   - 预览 Markdown 效果、查看总体统计。
4. 发布后的文章立即对主页/详情页可见。

## 构建 & 测试

```bash
# Fastify + TypeScript 编译
corepack pnpm --filter @blog/api build

# React/Vite 产物
corepack pnpm --filter @blog/web build

# API 集成测试（登录 + 上传）
corepack pnpm --filter @blog/api test
```

## 常见问题

- **无法登录**：确认 `.env` 中的 `ADMIN_PASSWORD` 无多余引号或空格，并在修改后重新启动 API。
- **创建/上传返回 401**：需要重新登录获取最新 JWT（Fastify 重启或 token 过期后必须重新登录）。
- **示例链接 404**：导航里的 “Sample Post” 指向 `hello-world` 占位 slug，可在后台创建同名文章或修改导航指向。

## 下一步规划

- 媒体库浏览与删除
- Markdown 编辑器工具栏、快捷键与自动保存状态提示
- Docker/docker-compose 与远程部署指南
