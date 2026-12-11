# 领域数学模型与测试契约（Domain Math Contract）

> **核心原则**：所有财务计算必须封装在 `src/lib/finance/` 的**纯函数**中（零 React/DOM 依赖、零随机数），通过 `zod` 做输入约束，并用 `vitest` 对以下数学定义与测试向量做 100% 回归验证。

---

## 一、模块 A：中国本土化 FIRE 规划引擎（`src/lib/finance/fire.ts`）

### 1. 输入参数契约（`FireInput`）

| 字段 | 类型 | 单位 | 合理范围 | 默认值（理性职场人基准） |
| :--- | :--- | :--- | :--- | :--- |
| `currentAge` | `number` | 岁（整数） | `18 ~ 80` | `30` |
| `lifeExpectancy` | `number` | 岁（整数） | `> currentAge`, `<= 110` | `90` |
| `currentAssets` | `number` | 元 | `>= 0` | `500_000`（50万） |
| `annualSavings` | `number` | 元/年（按今日购买力） | `>= 0` | `120_000`（12万/年） |
| `expectedReturn` | `number` | 名义年化小数 | `-0.10 ~ 0.25` | `0.06`（6%） |
| `inflationRate` | `number` | 年通胀小数 | `-0.02 ~ 0.15` | `0.02`（2%） |
| `retirementAnnualExpense` | `number` | 元/年（按今日购买力） | `> 0` | `120_000`（12万/年） |
| `safeWithdrawalRate` | `number` | 小数 | `0.01 ~ 0.10` | `0.035`（中国本土偏保守基准 3.5%） |
| `pensionStartAge` | `number` | 岁（整数） | `50 ~ 75` | `63` |
| `monthlyPensionToday` | `number` | 元/月（按今日购买力） | `>= 0` | `3_500` |

### 2. 核心数学定义

#### 2.1 实际收益率（费雪公式，消除通胀幻觉）
所有推演统一折算为 **“今日购买力（Real Terms）”**，避免 30 年后的名义数字误导用户：
$$r_{\text{real}} = \frac{1 + r_{\text{nom}}}{1 + \pi} - 1$$
其中 $r_{\text{nom}} = \text{expectedReturn}$，$\pi = \text{inflationRate}$。

#### 2.2 传统 SWR 目标资产（不含养老金抵扣）
$$\text{Target}_{\text{classic}} = \frac{\text{retirementAnnualExpense}}{\text{safeWithdrawalRate}}$$

#### 2.3 养老金衔接后的净支出函数
在任意退休年份（年龄 $a$）：
$$\text{Pension}(a) = \begin{cases} 12 \times \text{monthlyPensionToday}, & a \ge \text{pensionStartAge} \\ 0, & a < \text{pensionStartAge} \end{cases}$$
$$\text{NetWithdrawal}(a) = \max\left(0,\ \text{retirementAnnualExpense} - \text{Pension}(a)\right)$$

#### 2.4 确定性逐年演化模型与“可持续 FIRE 年龄”求解
对候选退休年龄 $R \in [\text{currentAge},\ \text{lifeExpectancy}]$ 进行逐年递推（年初提取/年末复利或标准年度结算，统一采用以下清晰口径）：
- **积累期（$a < R$）**：
  $$B_{a+1} = B_a \times (1 + r_{\text{real}}) + \text{annualSavings}$$
- **退休提取期（$a \ge R$，至 $\text{lifeExpectancy} - 1$）**：
  - 年初先留出当年净生活费 $W_a = \text{NetWithdrawal}(a)$，剩余资产参与当年复利（更符合国内家庭年初预留现金流的稳健习惯）：
  $$B_{a+1} = (B_a - W_a) \times (1 + r_{\text{real}})$$
  - 若在任一年度 $B_a - W_a < 0$，则判定该退休年龄 $R$ **不可持续（资金耗尽）**。
- **可持续发展 FIRE 年龄（`sustainableFireAge`）**：满足“从 $R$ 岁退休一直到 `lifeExpectancy` 岁末余额始终 $\ge 0$”的**最小整数年龄 $R$**。若即使推迟到 `lifeExpectancy` 仍不可持续，则返回 `null`。
- **经典 SWR 达标年龄（`classicFireAge`）**：积累期中首次满足 $B_a \ge \text{Target}_{\text{classic}}$ 的最小整数年龄 $a$；若在 `lifeExpectancy` 前未达到，返回 `null`。

> **产品价值说明**：同时展示“传统 SWR 目标（不考虑社保）”与“本土化可持续 FIRE 年龄（纳入社保养老金衔接与有限寿命模型）”，能让用户直观理解中国社保兜底带来的压力缓解，同时保留安全边际视角。

#### 2.5 敏感性分析（Sensitivity Scenarios）
自动基于基准参数衍生 4 个对照情景，返回各情景的 `sustainableFireAge` 与退休时资产：
1. **收益偏悲观**：`expectedReturn - 0.01`（下限 `-0.10`）
2. **收益偏乐观**：`expectedReturn + 0.01`（上限 `0.25`）
3. **储蓄提升 20%**：`annualSavings * 1.2`
4. **通胀抬升 1%**：`inflationRate + 0.01`

### 3. 必须覆盖的边界条件与测试向量

1. **零实际收益（$r_{\text{nom}} = \pi$）**：$r_{\text{real}} = 0$，计算无除零错误，资产严格按线性增减。
2. **负实际收益（$r_{\text{nom}} < \pi$）**：允许正常推演，不崩溃，准确反映购买力缩水。
3. **已达标场景**：若 `currentAssets = 5_000_000`，`retirementAnnualExpense = 100_000`，`safeWithdrawalRate = 0.04`，则 `classicFireAge === currentAge` 且 `sustainableFireAge === currentAge`。
4. **不可达标场景**：若 `currentAssets = 0`，`annualSavings = 0`，`monthlyPensionToday = 0`，`retirementAnnualExpense = 100_000`，则 `sustainableFireAge === null`、`classicFireAge === null`，且不死循环。
5. **养老金完全覆盖支出场景**：若 `pensionStartAge = 60` 且 `12 * monthlyPensionToday >= retirementAnnualExpense`，60 岁后净提取额为 `0`（不会变成负数反充资产）。
6. **数值稳定性**：输出所有数值严禁出现 `NaN` 或 `±Infinity`。

---

## 二、模块 B：A股/大类资产配置与再平衡引擎（`src/lib/finance/rebalance.ts`）

### 1. 输入参数契约（`RebalanceInput`）

```ts
export type AssetCategory =
  | 'a-share-broad'     // A股宽基（如沪深300、中证A500）
  | 'a-share-dividend'  // A股红利低波/高股息
  | 'bond'              // 国内债基/纯债
  | 'cash'              // 现金/货币基金/短债
  | 'overseas'          // 海外宽基/QDII（如纳指/标普）
  | 'gold'              // 黄金/商品
  | 'other';            // 其他

export interface AssetBucketInput {
  id: string;
  name: string;
  category: AssetCategory;
  currentAmount: number;       // 当前持仓金额（元，>= 0）
  targetWeightPercent: number; // 目标占比（0 ~ 100）
}

export interface RebalanceInput {
  assets: AssetBucketInput[];
  driftThresholdPercent: number; // 偏离度预警阈值（百分点，默认 5，范围 0.5 ~ 30）
  extraCashToInvest: number;     // 新增定投/待投入资金（元，>= 0，默认 0）
}
```

### 2. 核心数学定义

1. **权重合法性校验**：
   $$\left| \sum_{i} w_i^{\text{target}} - 100 \right| \le 0.01$$
   不满足时返回明确校验错误（不强行静默归一化，防止误导用户的配置意图）。
2. **当前占比与偏离度**：
   - 当前总资产 $T_{\text{curr}} = \sum_i A_i$
   - 投入后总资产 $T_{\text{new}} = T_{\text{curr}} + C_{\text{extra}}$
   - 若 $T_{\text{curr}} > 0$，当前权重 $w_i^{\text{curr}} = \frac{A_i}{T_{\text{curr}}} \times 100$；若 $T_{\text{curr}} = 0$，则 $w_i^{\text{curr}} = 0$。
   - 偏离度（百分点）：$d_i = w_i^{\text{curr}} - w_i^{\text{target}}$
   - 是否触发再平衡提醒：$|d_i| \ge \text{driftThresholdPercent}$
3. **模式 1：标准买卖再平衡（`standard`）**：
   - 目标金额：$A_i^{\text{target}} = T_{\text{new}} \times \frac{w_i^{\text{target}}}{100}$
   - 调整金额：$\Delta_i^{\text{std}} = A_i^{\text{target}} - A_i$（正数表示买入，负数表示卖出）
   - 守恒校验：$\sum_i \Delta_i^{\text{std}} = C_{\text{extra}}$（允许浮点舍入误差控制在 `0.01` 元内）。
4. **模式 2：增量资金“只买不卖”再平衡（`cashflowOnly`）**：
   - 适用于定投期职场人（减少 A股/ETF 卖出手续费与心理摩擦）：
   - 当 $C_{\text{extra}} = 0$ 时，所有项的增量买入额均为 `0`。
   - 当 $C_{\text{extra}} > 0$ 时，采用**水桶注水算法（Water-Filling / Proportional Shortfall Allocation）**：
     - 先计算每个资产相对目标总盘子的缺口：$g_i = \max\left(0,\ T_{\text{new}} \times \frac{w_i^{\text{target}}}{100} - A_i\right)$。
     - 记总缺口 $G = \sum_i g_i$。
     - 若 $G > 0$，每个资产分配新增资金：
       $$\Delta_i^{\text{buy}} = C_{\text{extra}} \times \frac{g_i}{G}$$
     - 保证 $\Delta_i^{\text{buy}} \ge 0$ 且 $\sum_i \Delta_i^{\text{buy}} = C_{\text{extra}}$。
   - 输出操作后的新权重与新偏离度，让用户直观看到“仅靠本次定投资金能把偏离度压回多少”。

### 3. 内置 3 套示范模板（`src/lib/finance/presets.ts`）

1. **稳健股债平衡（60/40 本土版）**：A股宽基 30% + A股红利低波 20% + 海外宽基 10% + 国内纯债 30% + 现金短债 10%
2. **红利现金流防御型（适合临近 FIRE / 偏保守）**：A股红利低波 35% + 国内纯债 35% + 现金短债 15% + A股宽基 10% + 黄金 5%
3. **长期进取哑铃型（适合年轻高储蓄积累期）**：A股宽基 35% + 海外宽基 25% + A股红利低波 20% + 黄金 10% + 现金短债 10%

> 所有模板均标注为 **“科普教学示例，非投资建议”**。

### 4. 必须覆盖的边界条件与测试向量

1. **权重之和不等于 100%**：如总和 95% 或 105%，明确返回校验失败，不输出误导性调仓建议。
2. **初始全 0 建仓场景**：所有 `currentAmount = 0`，`extraCashToInvest = 100_000`，两种模式都应严格按目标权重分配 `100_000` 元。
3. **无新增资金的只买不卖模式**：`extraCashToInvest = 0` 时，所有 `buyAmount === 0`，不发生除零。
4. **单一严重超配资产**：若某资产当前占 90%（目标 50%），新增 10,000 元在“只买不卖”模式下，超配资产分配 `0` 元，全部 `10,000` 元按缺口比例分配给低配资产。
5. **金额守恒**：所有测试向量中，标准模式净变动总和严格等于 `extraCashToInvest`，只买不卖模式买入总和严格等于 `extraCashToInvest`。
