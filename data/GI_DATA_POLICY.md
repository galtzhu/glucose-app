# GI 食品数据口径

## 当前 starter 数据

`food_gi_seed.csv` 是一个可审计的初始表，不是完整临床数据库。

- GI 来源：VA Whole Health Library 的 Glycemic Index 页面。
- 授权口径：该页面标注 Creative Commons Attribution 4.0 International License。
- 碳水来源口径：按 USDA/FoodData Central 常见食品每 100g 碳水做近似值，正式用于报告或 Agent 建议前需要二次校对。
- 用途：用于产品原型、Dify Agent 检索链路验证、GI/GL 计算流程验证。

## 不直接整库复制的来源

- University of Sydney GI Database：适合作为权威查询和人工校验来源，但需要先确认数据库使用条款，不建议未经授权批量复制。
- International Tables of Glycemic Index and Glycemic Load Values 2021：适合作为论文级参考来源，但出版物版权限制较强，不建议直接整表搬运到产品数据库。

## 产品规则

- Agent 不直接编造 GI 数值。
- 命中本地表时，Agent 可以返回 GI、GI 等级、估算 GL 和来源。
- 未命中本地表时，Agent 应该提示“未收录”，并追问食品类型、烹饪方式、品牌、份量，而不是给确定数值。
- 面向用户的建议优先解释 GL：`GL = GI * 可利用碳水克数 / 100`。

## 下一步数据治理

1. 把高频中文食品补齐：米饭、粥、馒头、面条、包子、饺子、红薯、土豆、玉米、常见水果、奶制品。
2. 每条记录区分生/熟、烹饪方式、品牌或地区版本。
3. 为每条记录补 source_ref，最好能定位到页面、论文 DOI 或内部审核记录。
4. 把 `confidence` 纳入产品展示逻辑：低置信度只作为参考，不做强建议。
