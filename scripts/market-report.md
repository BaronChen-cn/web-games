# 每日挑战与推荐评估

欢乐农场、经典台球、草原消消乐、黑洞吞噬城共用每日挑战。每项得分为完成比例乘 100 后向下取整，最多 400 分。好友榜使用 UTC 日期和每日随机编号，成绩来自本机及手动输入的挑战码，未经过服务端验证。成就保存在当前浏览器。

用 scripts/market-report.py 读取按事件聚合的 CSV。保留 country、site_lang、game_id、cohort_day、event_name、event_count，并带上 device_category、portal_lang、recommendation_source。结算推荐使用 recommendation_source=finish。按来源游戏统计 recommend_view、recommend_click 和 recommend_start，点击率为点击次数除以展示次数，开局转化率为开局次数除以点击次数。开局归因只覆盖同一标签页内点击后十分钟内加载的对应游戏，在其首次开局时记录一次。没有分母时留空。club_open 与 medal_unlock 分别记录面板打开和本机首次解锁。

D1 和 D7 按各游戏首次互动的 UTC 日期归组，排除观察日尚未结束的组。按国家、设备、入口分别比较，保留样本量。清除浏览器数据、设备切换或阻止统计可能导致漏记或重复。报表需要真实事件导出，模拟访问只用于验证逻辑。

本地运行浏览器回归时，在仓库根目录启动 python3 -m http.server 8794 --bind 127.0.0.1，使用可解析 playwright 且安装 Chrome 的环境运行 node tests/browser/club.cjs。测试使用独立浏览器上下文并拦截站外请求。
