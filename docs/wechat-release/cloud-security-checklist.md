# CloudBase 上线前安全检查

- [ ] 客户端只调用 3 个白名单云函数
- [ ] 客户端没有 SecretId、SecretKey 或 API Key
- [ ] `cosmos_profiles` 禁止客户端任意写入
- [ ] `cosmos_scores` 只能通过成绩云函数写入
- [ ] 排行榜只返回允许公开的字段
- [ ] 云函数环境变量已绑定生产 API Key
- [ ] 云函数日志和失败告警已启用
- [ ] 清理测试数据并保留发布前备份
- [ ] 真机调用能够取得微信用户身份
