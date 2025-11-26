
import React, { useState, useMemo, useEffect } from 'react';
import { InputCard } from './components/InputCard';
import { SelectCard } from './components/SelectCard';
import { ScenarioChart } from './components/ScenarioChart';
import { SimulationInputs, ScenarioResult, AIAnalysisResult } from './types';
import { analyzeRisk } from './services/geminiService';
import { Calculator, TrendingUp, AlertTriangle, CheckCircle, BarChart3, PieChart, RefreshCw, MapPin, Briefcase } from 'lucide-react';

const App: React.FC = () => {
  // --- State ---
  const [inputs, setInputs] = useState<SimulationInputs>({
    // Context Defaults
    destination: 'Western Europe',
    clientName: '',
    clientType: 'Land Operator',
    
    // Financial Defaults
    totalAdCost: 50000,
    shareType: 'percent', 
    mySharePercent: 20,
    myShareFixed: 10000,
    plannedGroups: 10,
    paxPerGroup: 30,
    pricePerPax: 800,
    costPerPax: 650,
    fixedCostPerGroup: 500,
  });

  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // --- Calculations ---
  
  // 1. My Sunk Cost (Fixed Risk) based on selected mode
  const myAdCost = useMemo(() => {
    if (inputs.shareType === 'fixed') {
      return inputs.myShareFixed;
    }
    return inputs.totalAdCost * (inputs.mySharePercent / 100);
  }, [inputs.totalAdCost, inputs.mySharePercent, inputs.myShareFixed, inputs.shareType]);

  // 2. Per Group Economics
  const economicsPerGroup = useMemo(() => {
    const revenue = inputs.pricePerPax * inputs.paxPerGroup;
    const opCost = (inputs.costPerPax * inputs.paxPerGroup) + inputs.fixedCostPerGroup;
    const opMargin = revenue - opCost; // Contribution margin per group
    return { revenue, opCost, opMargin };
  }, [inputs.pricePerPax, inputs.paxPerGroup, inputs.costPerPax, inputs.fixedCostPerGroup]);

  // 3. Break-even Analysis
  const breakEvenGroups = useMemo(() => {
    if (economicsPerGroup.opMargin <= 0) return Infinity; // Never break even if losing money on ops
    return myAdCost / economicsPerGroup.opMargin;
  }, [myAdCost, economicsPerGroup.opMargin]);

  // 4. Scenarios Generation (0 to 100% success rate based on plannedGroups)
  const scenarios: ScenarioResult[] = useMemo(() => {
    const results: ScenarioResult[] = [];
    // Ensure we have at least 1 group logic, but let's iterate by group count
    for (let i = 0; i <= inputs.plannedGroups; i++) {
      // Calculate metrics for 'i' groups formed
      const totalRevenue = economicsPerGroup.revenue * i;
      const totalOpCost = economicsPerGroup.opCost * i;
      const grossProfit = (economicsPerGroup.opMargin * i) - myAdCost;
      
      const grossMargin = totalRevenue > 0 
        ? parseFloat(((grossProfit / totalRevenue) * 100).toFixed(2))
        : -100;

      const roi = myAdCost > 0
        ? parseFloat(((grossProfit / myAdCost) * 100).toFixed(2))
        : 0;
        
      const successRate = inputs.plannedGroups > 0 
        ? Math.round((i / inputs.plannedGroups) * 100)
        : 0;

      results.push({
        successRate,
        groupsFormed: i,
        totalRevenue,
        totalOpCost,
        myAdCost,
        grossProfit,
        grossMargin,
        roi
      });
    }
    return results;
  }, [inputs.plannedGroups, economicsPerGroup, myAdCost]);

  // --- Handlers ---
  const handleInputChange = (field: keyof SimulationInputs, value: any) => {
    setInputs(prev => {
      const next = { ...prev, [field]: value };
      
      // Auto-sync logic for financials
      if (field === 'totalAdCost') {
        if (next.shareType === 'percent') {
          next.myShareFixed = value * (next.mySharePercent / 100);
        } else {
          next.mySharePercent = value > 0 ? (next.myShareFixed / value) * 100 : 0;
        }
      } else if (field === 'mySharePercent') {
        next.myShareFixed = next.totalAdCost * (value / 100);
      } else if (field === 'myShareFixed') {
        next.mySharePercent = next.totalAdCost > 0 ? (value / next.totalAdCost) * 100 : 0;
      }
      
      return next;
    });
    // Reset AI result when inputs change to avoid stale data
    if (aiResult) setAiResult(null); 
  };

  const handleShareTypeChange = (type: 'percent' | 'fixed') => {
    setInputs(prev => ({ ...prev, shareType: type }));
  };

  const handleAIAnalysis = async () => {
    setIsAnalyzing(true);
    const bestCase = scenarios[scenarios.length - 1].grossProfit;
    const worstCase = scenarios[1] ? scenarios[1].grossProfit : -myAdCost; 
    
    const result = await analyzeRisk(inputs, breakEvenGroups, bestCase, worstCase);
    setAiResult(result);
    setIsAnalyzing(false);
  };

  // --- Render Helpers ---
  const getRiskColor = (level?: string) => {
    switch (level) {
      case 'LOW': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'MEDIUM': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'HIGH': return 'text-rose-600 bg-rose-50 border-rose-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  const destinationOptions = [
    { value: 'Western Europe', label: '西欧 (Western Europe)' },
    { value: 'Eastern Europe', label: '东欧 (Eastern Europe)' },
    { value: 'Northern Europe', label: '北欧 (Northern Europe)' },
    { value: 'Southern Europe', label: '南欧 (Southern Europe)' },
    { value: 'Balkans', label: '巴尔干 (Balkans)' },
    { value: 'UK/Ireland', label: '英爱 (UK & Ireland)' },
    { value: 'Other', label: '其他 (Other)' },
  ];

  const clientTypeOptions = [
    { value: 'Land Operator', label: '境外地接/中间商 (Land Operator)' },
    { value: 'Travel Agency', label: '组团社 (Travel Agency)' },
    { value: 'Wholesaler', label: '批发商 (Wholesaler)' },
    { value: 'Other', label: '其他 (Other)' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Calculator className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">地接社广告投放 ROI 测算模型</h1>
              <p className="text-xs text-slate-500">Local Operator Ad Risk Analyzer</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
             <div className="hidden md:block text-right">
                <p className="text-sm font-medium text-slate-700">当前我方投入</p>
                <p className="text-lg font-bold text-blue-600">€{myAdCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* 1. Project Context */}
            <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center space-x-2 mb-6 border-b border-slate-100 pb-4">
                <MapPin className="h-5 w-5 text-indigo-500" />
                <h2 className="text-lg font-semibold text-slate-800">项目背景信息</h2>
              </div>
              <div className="space-y-4">
                 <SelectCard 
                    label="目的地区域"
                    value={inputs.destination}
                    onChange={(v) => handleInputChange('destination', v)}
                    options={destinationOptions}
                 />
                 <div className="grid grid-cols-1 gap-4">
                   <SelectCard 
                      label="客户类型"
                      value={inputs.clientType}
                      onChange={(v) => handleInputChange('clientType', v)}
                      options={clientTypeOptions}
                   />
                   <InputCard 
                      label="客户名称 (选填)" 
                      type="text"
                      value={inputs.clientName} 
                      onChange={(v) => handleInputChange('clientName', v)}
                      description="用于报表记录"
                   />
                 </div>
              </div>
            </section>

            {/* 2. Ad Costs */}
            <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center space-x-2 mb-6 border-b border-slate-100 pb-4">
                <PieChart className="h-5 w-5 text-blue-500" />
                <h2 className="text-lg font-semibold text-slate-800">投放参数设定</h2>
              </div>
              
              <div className="space-y-5">
                <InputCard 
                  label="电视广告总费用" 
                  value={inputs.totalAdCost} 
                  onChange={(v) => handleInputChange('totalAdCost', v)}
                  prefix="€"
                  step={1000}
                />

                {/* Shared Type Toggle */}
                <div className="flex flex-col space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-slate-600">我方承担方式</label>
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                      <button
                        onClick={() => handleShareTypeChange('percent')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                          inputs.shareType === 'percent' 
                            ? 'bg-white text-blue-600 shadow-sm' 
                            : 'text-slate-500 hover:text-slate-700'
                        }`}
                      >
                        按比例 %
                      </button>
                      <button
                        onClick={() => handleShareTypeChange('fixed')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                          inputs.shareType === 'fixed' 
                            ? 'bg-white text-blue-600 shadow-sm' 
                            : 'text-slate-500 hover:text-slate-700'
                        }`}
                      >
                        按金额 €
                      </button>
                    </div>
                  </div>

                  {inputs.shareType === 'percent' ? (
                    <InputCard 
                      label="承担比例" 
                      value={inputs.mySharePercent} 
                      onChange={(v) => handleInputChange('mySharePercent', v)}
                      suffix="%"
                      description={`约 €${inputs.myShareFixed.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                    />
                  ) : (
                    <InputCard 
                      label="固定分摊金额" 
                      value={inputs.myShareFixed} 
                      onChange={(v) => handleInputChange('myShareFixed', v)}
                      prefix="€"
                      step={1000}
                      description={`约 ${inputs.mySharePercent.toFixed(1)}%`}
                    />
                  )}
                </div>

                 <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-700 flex justify-between items-center">
                    <span>实际需垫资:</span>
                    <span className="font-bold text-lg">€{myAdCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                 </div>
              </div>
            </section>

            {/* 3. Revenue Stats */}
            <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center space-x-2 mb-6 border-b border-slate-100 pb-4">
                <BarChart3 className="h-5 w-5 text-emerald-500" />
                <h2 className="text-lg font-semibold text-slate-800">运营收益参数</h2>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <InputCard 
                    label="计划团期数" 
                    value={inputs.plannedGroups} 
                    onChange={(v) => handleInputChange('plannedGroups', v)}
                    description="Total potential groups"
                  />
                  <InputCard 
                    label="单团平均人数" 
                    value={inputs.paxPerGroup} 
                    onChange={(v) => handleInputChange('paxPerGroup', v)}
                    suffix="人"
                  />
                </div>
                <InputCard 
                  label="单人对地接结算价" 
                  value={inputs.pricePerPax} 
                  onChange={(v) => handleInputChange('pricePerPax', v)}
                  prefix="€"
                  description="Revenue per pax"
                />
                <InputCard 
                  label="单人综合硬成本" 
                  value={inputs.costPerPax} 
                  onChange={(v) => handleInputChange('costPerPax', v)}
                  prefix="€"
                  description="Cost per pax (Hotel/Meal/Bus)"
                />
                <InputCard 
                  label="单团固定杂费" 
                  value={inputs.fixedCostPerGroup} 
                  onChange={(v) => handleInputChange('fixedCostPerGroup', v)}
                  prefix="€"
                  description="Fixed per group (Guide salary)"
                />
              </div>
            </section>
          </div>

          {/* Right Column: Visualization & Analysis */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <p className="text-sm text-slate-500 mb-1">单团毛利贡献 (Contribution)</p>
                <div className="flex items-end space-x-2">
                  <span className={`text-2xl font-bold ${economicsPerGroup.opMargin > 0 ? 'text-slate-800' : 'text-rose-600'}`}>
                    €{economicsPerGroup.opMargin.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-400 mb-1">/团</span>
                </div>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <p className="text-sm text-slate-500 mb-1">盈亏平衡点 (Break-even)</p>
                <div className="flex items-end space-x-2">
                  <span className="text-2xl font-bold text-slate-800">
                    {breakEvenGroups === Infinity ? 'N/A' : breakEvenGroups.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-400 mb-1">个团</span>
                </div>
                {breakEvenGroups > inputs.plannedGroups && (
                   <p className="text-xs text-rose-500 mt-1">⚠️ 超出计划团量</p>
                )}
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                 <p className="text-sm text-slate-500 mb-1">最大潜在净利 (Best Case)</p>
                 <div className="flex items-end space-x-2">
                   <span className="text-2xl font-bold text-emerald-600">
                     €{scenarios[scenarios.length - 1].grossProfit.toLocaleString()}
                   </span>
                 </div>
              </div>
            </div>

            {/* Main Chart */}
            <ScenarioChart data={scenarios} />

            {/* AI Analysis Section */}
            <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100 flex justify-between items-center">
                 <div className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-indigo-600" />
                    <h2 className="text-lg font-semibold text-slate-800">智能风险评估</h2>
                 </div>
                 <button 
                  onClick={handleAIAnalysis}
                  disabled={isAnalyzing}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2 disabled:opacity-50"
                 >
                   {isAnalyzing ? (
                     <><span>分析中...</span></>
                   ) : (
                     <><span>生成评估报告</span></>
                   )}
                 </button>
              </div>
              
              <div className="p-6">
                {!aiResult ? (
                  <div className="text-center py-8 text-slate-400 text-sm">
                    点击右上角按钮生成基于当前数据的 AI 风险评估报告
                  </div>
                ) : (
                  <div className="space-y-4 animate-fade-in">
                    <div className="flex items-start space-x-4">
                      <div className={`px-3 py-1 rounded-full text-xs font-bold border ${getRiskColor(aiResult.riskLevel)}`}>
                        {aiResult.riskLevel === 'LOW' && '低风险'}
                        {aiResult.riskLevel === 'MEDIUM' && '中等风险'}
                        {aiResult.riskLevel === 'HIGH' && '高风险'}
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        针对: {inputs.destination} / {inputs.clientType}
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-sm font-bold text-slate-700 mb-1">分析综述</h4>
                        <p className="text-sm text-slate-600 leading-relaxed">{aiResult.analysis}</p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                        <h4 className="text-sm font-bold text-slate-700 mb-1 flex items-center">
                          <CheckCircle className="h-4 w-4 mr-2 text-emerald-500"/>
                          操作建议
                        </h4>
                        <p className="text-sm text-slate-600">{aiResult.recommendation}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>

             {/* Detailed Table */}
             <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100">
                   <h3 className="font-semibold text-slate-800">详细数据推演</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">成团率</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">实际团量</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">总营收</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">净利润</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">综合毛利率</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {scenarios.map((row) => (
                        <tr key={row.groupsFormed} className={row.grossProfit > 0 ? 'bg-white' : 'bg-rose-50/30'}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{row.successRate}%</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{row.groupsFormed} 团</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-slate-500">€{row.totalRevenue.toLocaleString()}</td>
                          <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-medium ${row.grossProfit > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            €{row.grossProfit.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-slate-500">{row.grossMargin}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
