# Pocket Cosmos 微信小游戏平台验证

这是第一阶段的原生 Canvas POC，故意不依赖 DOM、BOM、localStorage、fetch 或网页音频。它验证了启动、触摸控制、本地存档、帧循环和 30 秒核心玩法。

## 本机预览

1. 打开微信开发者工具。
2. 导入当前目录 `wechatgame/pocket-cosmos`。
3. 将 `project.config.json` 中的 `appid` 换成当前开发者已绑定的小游戏 AppID。当前微信开发者工具不接受 `touristappid` 作为小游戏工程 AppID。
4. 先在模拟器运行，再用“预览”扫码在 iOS 和 Android 真机验证。

## 当前边界

- 这是平台验证版，不包含完整 150 关内容。
- 还没有接入微信登录、云存档、排行榜或广告。
- 需要在真实 AppID 下验证包体、域名、备案和审核项。
