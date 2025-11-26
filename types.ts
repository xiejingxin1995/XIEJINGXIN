
export interface SimulationInputs {
  // Project Context
  destination: string;       // 目的地 (e.g. 西欧, 北欧)
  clientName: string;        // 客户名称
  clientType: string;        // 客户类型 (e.g. Land Operator, 组团社)

  // Financials
  totalAdCost: number;       // 总广告费用
  shareType: 'percent' | 'fixed'; // 承担方式 (按比例 or 按固定金额)
  mySharePercent: number;    // 我方承担比例 (e.g., 20)
  myShareFixed: number;      // 我方承担固定金额
  plannedGroups: number;     // 计划团期/总投放期数
  paxPerGroup: number;       // 平均每团人数
  pricePerPax: number;       // 单人对地接结算价 (Revenue)
  costPerPax: number;        // 单人地接硬成本 (Cost)
  fixedCostPerGroup: number; // 单团固定杂费 (导游补助等，Optional)
}

export interface ScenarioResult {
  successRate: number;       // 成团率 (0-100%)
  groupsFormed: number;      // 实际成团数
  totalRevenue: number;      // 总营收
  totalOpCost: number;       // 总操作成本 (硬成本)
  myAdCost: number;          // 我方分摊广告费 (Fixed Sunk Cost)
  grossProfit: number;       // 实际毛利 (营收 - 操作成本 - 广告费)
  grossMargin: number;       // 综合毛利率 %
  roi: number;               // 投资回报率 (Profit / AdCost)
}

export interface AIAnalysisResult {
  analysis: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  recommendation: string;
}
