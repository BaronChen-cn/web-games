# 吞噬宇宙云函数

在微信开发者工具中为 `cloudfunctions` 选择环境 `collective-manatee-d0cdj182e1937`，然后分别对三个函数选择“创建并部署：云端安装依赖”。

首次部署前在云开发控制台创建数据库集合 `cosmos_profiles` 和 `cosmos_scores`。

## 当前环境状态

- CloudBase 环境：`collective-manatee-d0cdj182e1937`
- 云函数：`cosmos-save-profile`、`cosmos-submit-score`、`cosmos-leaderboard`
- 运行时：Node.js 24.11，事件型函数
- Document 插件集合：`cosmos_profiles`、`cosmos_scores`

函数通过 `@cloudbase/node-sdk` 访问 Document 插件。微信小游戏真实调用会携带微信云调用上下文，CLI 的管理员模拟调用不包含该上下文，因此不能作为小游戏身份链路的最终验证。

- CloudBase V2 API Key 已创建并绑定到三个函数的 `CLOUDBASE_APIKEY` 环境变量。
- 函数在入口内使用当前调用上下文初始化 SDK，真机微信调用需要继续验证用户身份和数据库读写结果。
