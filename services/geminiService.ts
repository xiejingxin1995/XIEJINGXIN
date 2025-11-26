
import { GoogleGenAI } from "@google/genai";
import { SimulationInputs, ScenarioResult, AIAnalysisResult } from "../types";

const SYSTEM_INSTRUCTION = `
You are a senior financial analyst specializing in the tourism industry (Travel Agency & Tour Operator Model). 
You are advising a Local Tour Operator (地接社) who is considering sharing TV advertising costs with a Land Operator and an Agency.
The user is worried about the risk: they pay a fixed % of ad costs upfront, but revenue depends on how many tour groups actually form (Success Rate/成团率).

Your goal is to provide a "Gambling Risk Analysis" based on the provided data.
Analyze the Break-even point (how many groups needed to recover the ad cost).
Analyze the sensitivity (what happens if success rate is low).
Take into account the Destination and Client Type (e.g., European destinations might be higher cost/margin).
Provide a clear Risk Level (LOW, MEDIUM, HIGH) and a strategic recommendation.

Output JSON format strictly.
`;

export const analyzeRisk = async (
  inputs: SimulationInputs,
  breakEvenGroups: number,
  bestCaseProfit: number,
  worstCaseProfit: number
): Promise<AIAnalysisResult> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API Key not found");
    }

    const ai = new GoogleGenAI({ apiKey });

    // Determine how to describe the cost share
    let shareDescription = '';
    let myShareAmount = 0;
    
    if (inputs.shareType === 'fixed') {
      myShareAmount = inputs.myShareFixed;
      const calculatedPercent = inputs.totalAdCost > 0 ? ((inputs.myShareFixed / inputs.totalAdCost) * 100).toFixed(1) : '0';
      shareDescription = `€${inputs.myShareFixed} (Fixed Amount, approx ${calculatedPercent}%)`;
    } else {
      myShareAmount = inputs.totalAdCost * (inputs.mySharePercent / 100);
      shareDescription = `${inputs.mySharePercent}% (approx €${myShareAmount.toFixed(0)})`;
    }

    const prompt = `
      Project Context:
      - Destination: ${inputs.destination}
      - Client Type: ${inputs.clientType}
      - Client Name: ${inputs.clientName || 'N/A'}

      Financial Input Data:
      - Total TV Ad Cost: €${inputs.totalAdCost}
      - Our Share Input: ${shareDescription}
      - Actual Sunk Cost for Us: €${myShareAmount}
      - Revenue Per Pax: €${inputs.pricePerPax}
      - Cost Per Pax: €${inputs.costPerPax}
      - Pax Per Group: ${inputs.paxPerGroup}
      - Planned Groups: ${inputs.plannedGroups}
      
      Calculated Metrics:
      - Break-even Volume: ${breakEvenGroups === Infinity ? 'Impossible' : breakEvenGroups.toFixed(1)} groups needed to cover ad cost.
      - Best Case Profit (100% Success): €${bestCaseProfit}
      - Worst Case Profit (1 Group formed): €${worstCaseProfit}

      Please provide a strategic analysis in JSON format with fields: 'analysis' (string, max 3 sentences), 'riskLevel' ('LOW'|'MEDIUM'|'HIGH'), and 'recommendation' (string, max 2 sentences).
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AIAnalysisResult;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      analysis: "无法连接AI分析服务，请检查网络或API Key。",
      riskLevel: "MEDIUM",
      recommendation: "请依靠图表数据进行人工判断。"
    };
  }
};
