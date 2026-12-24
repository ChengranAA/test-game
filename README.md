# 无名药园

一世一个人，一世一部书。像素风的修仙人生：每一世出身随机，可能是不能修行的凡人，也可能是散修、外门弟子、世家庶子、宗门少主、魔门弃徒；死了转到下一世。全程点选，不用打字。

## 在线玩

推送到 `main` 后，GitHub Actions 会把网页发布到 <https://chengranaa.github.io/test-game/>。第一次要在仓库的 Settings → Pages 里，把 Source 选成 GitHub Actions。

网页版不带 AI：所有的戏都由本地规则生成，存档只在各自的浏览器里。

## 在本机玩（可接 AI 写戏）

```bash
node serve.mjs
```

然后打开 <http://localhost:5188/>。在项目根目录放一个 `.env`，写上 `DEEPSEEK_API_KEY=...`，本机服务会代为调用；密钥只留在本机进程里，不进仓库，也不发给浏览器。

## 检查

```bash
node test/sim.mjs
```
