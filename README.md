# 视频对比投票问卷

公司内部视频两两对比投票工具。3 组视频 A vs B，匿名投票，结果可导出 CSV。

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | React 18 + TypeScript + Vite + Ant Design |
| 后端 | Node.js + Express + TypeScript |
| 数据库 | SQLite (better-sqlite3) |
| 包管理 | pnpm monorepo |
| 进程守护 | PM2 |

## 环境要求

- Node.js >= 18
- pnpm >= 8（安装：`npm install -g pnpm`）
- PM2（可选，生产推荐：`npm install -g pm2`）

## 快速部署

```bash
# 1. 克隆仓库
git clone https://github.com/DWGqaz123/questionnaire_action_test.git
cd questionnaire_action_test

# 2. 安装依赖
pnpm install

# 3. 放入视频文件（6 个 MP4）
# 将视频文件放到 public/videos/ 目录，命名规则：
#   group1_a.mp4, group1_b.mp4
#   group2_a.mp4, group2_b.mp4
#   group3_a.mp4, group3_b.mp4

# 4. 构建前端
pnpm build

# 5. 启动服务
pnpm start
# 或使用 PM2（推荐生产环境）：
pm2 start ecosystem.config.js
```

服务默认监听 **3000** 端口，访问 `http://<服务器IP>:3000`。

## 视频文件说明

- 格式：MP4
- 命名：`group{N}_{a|b}.mp4`（N = 1~3）
- 存放路径：`public/videos/`
- 视频文件**不进 Git 仓库**（已在 .gitignore 中排除），部署时手动放入

## API 接口

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/vote` | POST | 提交投票 `{groupId, choice, clientId}` |
| `/api/status` | GET | 查询已投票状态 `?clientId=xxx` |
| `/api/result` | GET | 各组 A/B 票数统计 |
| `/api/export` | GET | 导出 CSV 文件（需 token 鉴权，Excel 直接打开不乱码） |

## 环境变量

| 变量 | 默认值 | 说明 |
|---|---|---|
| `PORT` | `3000` | 服务监听端口 |
| `ADMIN_TOKEN` | `jd123` | 导出 CSV 的访问密码 |
| `ALLOWED_ORIGIN` | 无（允许所有来源） | 限制 CORS 跨域来源，生产建议设置 |

## 导出投票结果

```bash
# 方式一：浏览器直接访问（需带 token）
http://<服务器IP>:3000/api/export?token=jd123

# 方式二：命令行
curl "http://<服务器IP>:3000/api/export?token=jd123" > result.csv
```

## 防重复投票机制

- 前端：localStorage 存储 UUID 作为 clientId
- 后端：同一 clientId + groupId 不允许重复提交（返回 409）
- 前端初始化时从后端同步已投票状态，清缓存也无法重复投

## 项目结构

```
video-survey/
├── README.md               # 本文件
├── package.json            # 根配置
├── pnpm-workspace.yaml     # monorepo 工作区
├── ecosystem.config.js     # PM2 配置
├── .gitignore
├── packages/
│   ├── client/             # 前端 React 应用
│   │   ├── src/
│   │   │   ├── pages/      # Welcome / VoteGroup / ThankYou
│   │   │   ├── components/ # StepBar / VideoPlayer / VoteButton
│   │   │   ├── store/      # Zustand 状态管理
│   │   │   └── utils/      # API 请求 / clientId 生成
│   │   ├── dist/           # 构建产物（pnpm build 后生成）
│   │   └── vite.config.ts
│   └── server/             # 后端 Express 服务
│       ├── src/
│       │   ├── index.ts    # 入口，静态文件服务
│       │   ├── routes/     # 投票 API
│       │   ├── db/         # SQLite 初始化
│       │   └── export.ts   # CSV 导出
│       └── data/           # SQLite 数据库文件（运行时自动生成）
└── public/
    └── videos/             # MP4 视频文件（手动放入）
```

## 开发模式

```bash
# 启动后端开发服务器（带热重载）
pnpm dev

# 启动前端开发服务器（另一个终端）
cd packages/client && pnpm dev
# 前端 dev server 会自动代理 /api 到 localhost:3000
```

## 常见问题

**Q: 视频播放不了？**
A: 确认 MP4 文件已放入 `public/videos/` 目录，且命名正确。

**Q: 如何查看投票结果？**
A: 访问 `/api/result` 查看实时统计，或 `/api/export` 下载 CSV。

**Q: 如何重置所有投票数据？**
A: 删除 `packages/server/data/` 目录下的 `.db` 文件，重启服务即可。
