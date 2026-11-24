# 记忆训练游戏

这是一个简单的网页版记忆训练（配对）游戏，使用静态 HTML、CSS 和 JavaScript 实现。

快速开始

1. 在文件夹打开 `index.html`（双击或在浏览器中打开）。
2. 选择难度，点击卡片开始配对。完成后最佳成绩会保存在浏览器的 `localStorage` 中。

文件

- index.html — 入口页面
- style.css — 样式
- app.js — 游戏逻辑

后续

本项目现在包含 Node/NPM 支持，可通过以下方式运行和打包：

### 开发 & 运行

1. 安装依赖（需先安装 Node.js）：

   ```bash
   cd /path/to/irecall
   npm install
   ```

2. 启动本地服务器：

   ```bash
   npm run serve   # 等同于 npm start
   ```

   访问 http://127.0.0.1:8080 即可预览游戏。

3. 运行桌面应用：

   ```bash
   npm run electron
   ```

   Electron 会打开一个窗口直接加载 `index.html`。

> 如果需要打包为安装包，可安装 `electron-packager` 或 `electron-builder` 并根据官方文档操作。

---

移动端版本已在 `mobile/` 子目录提供，基于 Expo/React Native。

要运行：

```bash
cd mobile
npm install
npm run start    # 或 npm run android / ios
```

该版本包含相同的配对逻辑与计时统计，适用于 iOS/Android 模拟器或真机。

未来可加入更多 UI 主题、排行榜或社交功能。
