# irecall（记忆训练游戏 · 实验原型）

翻牌配对记忆训练小游戏实验原型（Web 静态页 + Electron 桌面入口 + `mobile/` Expo 草稿）。

## 用途与 Target 判定

| 平台 | 需要? | 方式 |
|------|-------|------|
| 移动端 | 可选 | Web 触屏可玩，`mobile/` 含 Expo 原型草稿（未建原生 android/ios 目录） |
| 智能硬件 | 不适用 | 视觉翻牌配对小游戏，无穿戴输入需求 |

## 命令

```bash
npm install
npm test
npm start          # live-server :8080
npm run electron   # Electron 桌面预览
```

## Harness / Loop（助手）

- 遵循根 `/Users/skat/AGENTS.md`：**Harness Engineering** + **Loop Engineering**
- Guide = 本文件；Sensor = `npm test`
- 同类失误第二次 → 沉淀规则或测试（棘轮）

## 验证环 / Done

```bash
npm test
```

**Done 示例**：`npm test` 通过，`index.html` 配对计分与 `localStorage` 最佳纪录正常。
