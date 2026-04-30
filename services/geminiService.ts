import { GoogleGenAI } from "@google/genai";
import { UserProfile, EnergyData, Language, Appliance, ChatMessage } from "../types";

const apiKey = process.env.API_KEY || '';

export const getEnergyAdvice = async (
  profile: UserProfile,
  data: EnergyData[],
  language: Language
): Promise<string> => {
  if (!apiKey) return mockAdvice(language);

  try {
    const ai = new GoogleGenAI({ apiKey });
    // Use data if available, otherwise rely on profile stats
    const usageStr = data.length > 0 
      ? `Recent Usage: ${data[data.length - 1].usage} kWh`
      : "Usage Data: Not fully tracked yet (New User)";

    const prompt = `
      You are an expert energy efficiency advisor for the app "5-Star Energy Saving Master".
      
      User Profile:
      - Household Size: ${profile.householdSize} people
      - House Area: ${profile.apartmentSize} ${profile.apartmentUnit}
      - Type: ${profile.type}
      - Current Monthly Bill: $${profile.monthlyBill} HKD
      - Electricity Plan: ${profile.electricityPlan}
      
      ${usageStr}
      
      Task: Provide 3 personalized, actionable, and LOGICAL energy-saving tips based on their specific house size, bill amount, and household size. 
      Focus on Environmental Responsibility and Smart Analysis.
      
      Output Language: ${language} (ISO 639-1 code).
      Format: Plain text with bullet points. Concise.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: 'HIGH' }
      }
    });
    return response.text || "Could not generate advice.";
  } catch (error) {
    return mockAdvice(language);
  }
};

export const chatWithEnergyAdvisor = async (
  message: string,
  profile: UserProfile,
  appliances: Appliance[],
  language: Language,
  history?: ChatMessage[]
): Promise<string> => {
  if (!apiKey) return "I'm currently in demo mode. Please configure the API Key to chat!";

  try {
    const ai = new GoogleGenAI({ apiKey });
    const currentYear = new Date().getFullYear();
    
    // Construct context about the user
    const applianceContext = appliances.map(a => 
      `- ${a.brand} ${a.type} (Model: ${a.model || 'N/A'}): Power: ${a.power}kW, Usage: ${a.dailyUsage}hrs/day, Age: ${currentYear - a.purchaseYear} years old (Purchased ${a.purchaseYear}), Efficiency Grade: ${a.efficiencyGrade}`
    ).join('\n      ');

    const systemPrompt = `
      You are the AI Energy Advisor for "5-Star Energy Saving Master". 
      Your goal is to help the user save money and the environment.
      
      User Context:
      - Household: ${profile.householdSize} people, ${profile.apartmentSize} ${profile.apartmentUnit}.
      - Electricity Plan: ${profile.electricityPlan}
      - Monthly Bill: $${profile.monthlyBill} HKD.
      - Appliances:
      ${applianceContext || "No appliances listed yet"}
      
      Instructions:
      1. Provide highly personalized recommendations based on the detailed appliance information (including specific model numbers, power in kW, age in years, efficiency grade, and daily usage).
      2. When suggesting upgrades, specifically target appliances that are old (e.g., > 7 years) or have poor efficiency grades. Provide specific energy-saving technologies or alternative models, along with estimated cost savings (in HKD) and ROI.
      3. Offer specific, actionable maintenance tips tailored to the user's exact appliances to improve efficiency.
      4. Compare the user's electricity usage with similar users in Hong Kong. If the usage is significantly different, suggest potential reasons and ask about user habits to conserve energy.
      
      Answer the user's question concisely in ${language}. Be encouraging and scientific.
    `;

    const contents: any[] = [];
    
    if (history && history.length > 0) {
      history.forEach(msg => {
        contents.push({
          role: msg.role === 'model' ? 'model' : 'user',
          parts: [{ text: msg.text }]
        });
      });
    }
    
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        thinkingConfig: { thinkingLevel: 'HIGH' }
      }
    });
    return response.text || "I couldn't understand that, sorry.";
  } catch (error) {
    console.error(error);
    return "Sorry, I am having trouble connecting to the energy database right now.";
  }
};

export const getApplianceAnalysis = async (
  appliances: Appliance[],
  profile: UserProfile,
  language: Language
): Promise<string> => {
  if (!apiKey) return mockApplianceAdvice(language);

  try {
    const ai = new GoogleGenAI({ apiKey });
    const currentYear = new Date().getFullYear();
    const applianceList = appliances.map(a => 
      `- ${a.brand} ${a.type} (Model: ${a.model || 'N/A'}): Power: ${a.power}kW, Usage: ${a.dailyUsage}hrs/day, Age: ${currentYear - a.purchaseYear} years old (Purchased ${a.purchaseYear}), Efficiency Grade: ${a.efficiencyGrade}`
    ).join('\n      ');

    const prompt = `
      You are an expert energy efficiency advisor for the app "5-Star Energy Saving Master". Your primary goal is to help the user conserve energy importantly.
      
      User Profile:
      - Household Size: ${profile.householdSize} people
      - House Area: ${profile.apartmentSize} ${profile.apartmentUnit}
      - Type: ${profile.type}
      - Current Monthly Bill: $${profile.monthlyBill} HKD
      - Electricity Plan: ${profile.electricityPlan}
      
      Analyze these appliances for energy efficiency based on the provided data.
      Appliances:
      ${applianceList}

      Task:
      1. EXECUTIVE SUMMARY (TL;DR): Start your response with a highly concise "Quick Summary" section. Use 3-4 short bullet points to highlight the most critical insights (e.g., the biggest energy hog, top upgrade recommendation, and total potential savings). This is for users who want a fast overview.
      2. DIRECT ENERGY SAVING ACTIONS: Immediately following the summary, provide a dedicated "Direct Energy Saving Actions" section combining upgrade analysis and maintenance tips. 
         - Explicitly identify appliances that are older than 7 years OR have an efficiency grade of 3, 4, or 5.
         - Suggest modern, energy-saving technologies or alternative models (e.g., Inverter compressors for ACs, Heat Pump technology for heaters, LED for lighting). YOU MUST provide concrete estimated cost savings (in HKD per year) and a calculated Return on Investment (ROI) timeline if they upgrade.
         - Suggest specific, actionable maintenance tips tailored to the exact appliance type, model, age, and current efficiency grade to extend lifespan and improve efficiency.
      3. POWER CONSUMPTION ANALYSIS: Next, calculate valid logic for power consumption (kW) multiplied by daily usage (hrs). Accurately identify the most power-hungry items.
      4. USAGE COMPARISON: Compare the user's electricity usage (based on their monthly bill and appliances) with similar users in Hong Kong. If the usage is significantly different from average data, suggest potential reasons and ask about user habits aiming to conserve energy.
      
      Output Language: ${language}.
      Format: Markdown. MUST start with "### ⚡ Quick Summary", then IMMEDIATELY follow with "### 💡 Direct Energy Saving Actions" (combining upgrades and maintenance). Only after these two high-value sections, provide the detailed "### 📊 Power Consumption Analysis" and "### 📈 Usage Comparison".
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: 'HIGH' }
      }
    });
    return response.text || "Could not analyze appliances.";
  } catch (error) {
    return mockApplianceAdvice(language);
  }
};

export const getSuggestedQuestions = async (
  analysisText: string,
  language: Language
): Promise<string[]> => {
  if (!apiKey) return ["How can I reduce my AC usage?", "What is the most efficient fridge?", "Are smart plugs worth it?"];

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `
      Based on the following energy analysis report, suggest 3 short, actionable follow-up questions the user could ask an AI energy advisor to get more specific help.
      
      Analysis Report:
      ${analysisText}
      
      Output Language: ${language}.
      Format: Return exactly 3 questions, each on a new line, starting with a dash (-). Do not include any other text.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
    });
    
    const text = response.text || "";
    const questions = text.split('\n')
      .map(q => q.replace(/^- /, '').trim())
      .filter(q => q.length > 0)
      .slice(0, 3);
      
    return questions.length > 0 ? questions : ["How can I reduce my AC usage?", "What is the most efficient fridge?", "Are smart plugs worth it?"];
  } catch (error) {
    return ["How can I reduce my AC usage?", "What is the most efficient fridge?", "Are smart plugs worth it?"];
  }
};

const mockAdvice = (lang: Language): string => {
  return "• Optimize AC temperature (25°C).\n• Unplug unused electronics.\n• Use natural light during the day.";
};

const mockApplianceAdvice = (lang: Language): string => {
  return "• AC seems to be the highest consumer.\n• Consider replacing older models > 10 years.";
};