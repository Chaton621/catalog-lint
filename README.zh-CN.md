# Catalog Lint · 中英文商品目录核对

[English](README.md) · [在线体验](https://chaton621.github.io/catalog-lint/) · [下载离线版](https://github.com/Chaton621/catalog-lint/archive/refs/heads/main.zip) · [提交规则需求](https://github.com/Chaton621/catalog-lint/issues/new?template=custom-rule.yml)

上架前，把表格里的六列粘进浏览器，自动标记重复 SKU、中英文规格不一致和异常价格。可以只导出待核对的商品，交给同事复查。免登录、免安装、无外部依赖。

![使用虚构样例筛选出 5 条待核对的商品](docs/preview.png)

## 一分钟试用

1. 打开[演示页](https://chaton621.github.io/catalog-lint/)或将压缩包完整解压，双击 `index.html`。右上角可切换语言。
2. 点击「待复核」。[虚构样例](examples/catalog.csv)有 8 件商品，其中 5 件需要复核。不同问题可能出现在同一件商品上。
3. 选择「规格问题」。白桃茶的 500 毫升与 0.5 L 一致，芝麻饼的 200 克与 250 g 不一致。
4. 点击「导出 CSV」，拿到当前筛选结果。导入表格软件时把 SKU 列设为文本，避免前导零丢失。

## 导入与规则

单批上限 2,000 行、2 MiB，支持 UTF-8 CSV、TSV 和从表格复制粘贴。带模板表头可以调整列顺序，无表头按以下顺序填写。

```csv
SKU,中文名,英文名,中文规格,英文规格,单价
TEA-01,白桃茶,Peach tea,500 毫升,0.5 L,12.50
```

- 默认忽略 SKU 大小写、全半角及首尾空格，重复货号每条都会标记。
- 支持单个重量、容量、长度、件数、盒数和包数的规格换算。组合装、翻译准确性和实际市场价需人工核实。
- 同批请使用同币种、可比品类。默认至少 5 个有效单价才启用中位数检查，标记低于中位数五分之一或高于五倍的价格。可调整或关闭倍数，单价本身仍须是正数且最多两位小数。
- 可按业务保存规则预设。浏览器只保存主动命名的预设与规则，工具不上传商品数据、不接访问统计。敏感数据建议在离线版处理。导出文件含原字段，请勿提交到公开仓库。

## 批量核对

可选用 Node.js 18 或更新版本，不需安装第三方包。

```sh
node cli.cjs --lang zh --out reports --only-issues examples/catalog.csv
node cli.cjs --json examples/catalog.csv
node --test
```

可追加多个文件路径，分别计算每份文件的重复项与中位数。输出目录已有同名报告时停止写入该文件。默认完成返回 0，开启 `--strict` 且有待复核记录返回 1，参数或文件错误返回 2。

## 规则定制与技术支持

如果现有校验不能处理你的列名、单位或批量导出要求，可以[提交需求](https://github.com/Chaton621/catalog-lint/issues/new?template=custom-rule.yml)。也接受付费定制评估，先说明一行虚构数据、希望输出的结果和每批大致数量，再确认可行性、工作量与验收标准。提交需求不会产生费用或订单。

**Issue 公开可见。请勿提交真实文件、个人联系方式、客户资料、合同或密钥。**

如果工具帮你少查了一遍表，欢迎点 Star 便于日后找到。[权利说明](RIGHTS.md) · © 2026 Chaton621。源码公开展示，作者保留版权与商业授权。
