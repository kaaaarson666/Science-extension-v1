import { GoogleGenAI, ThinkingLevel } from "@google/genai";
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
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
      }
    });
    return response.text || "Could not generate advice.";
  } catch (error) {
    return mockAdvice(language);
  }
};

export interface ChatAdvisorResponse {
  text: string;
  actionTriggered?: {
    name: string;
    args: any;
  };
}

const setAcTimerTool = {
  name: "setAcTimer",
  description: "Set an auto-off sleep timer (in hours) for an Air Conditioner to automatically shut down and conserve electricity.",
  parameters: {
    type: "OBJECT",
    properties: {
      applianceId: {
        type: "STRING",
        description: "The unique ID of the Air Conditioner appliance to control (optional)."
      },
      hours: {
        type: "INTEGER",
        description: "Timer duration in hours (e.g. 1, 2, 4, 8 hours)."
      }
    },
    required: ["hours"]
  }
} as any;

const updateEnergyBudgetTool = {
  name: "updateEnergyBudget",
  description: "Update the user's target monthly bill saving budget in HKD.",
  parameters: {
    type: "OBJECT",
    properties: {
      monthlyLimit: {
        type: "INTEGER",
        description: "The new target monthly bill budget limit in HKD (e.g. 500, 800)."
      }
    },
    required: ["monthlyLimit"]
  }
} as any;

const toggleEcoModeTool = {
  name: "toggleEcoMode",
  description: "Toggle ecological power saving mode (eco-mode or economy mode) on or off for a specific appliance.",
  parameters: {
    type: "OBJECT",
    properties: {
      applianceId: {
        type: "STRING",
        description: "The unique ID of the appliance to control (optional)."
      },
      enabled: {
        type: "BOOLEAN",
        description: "Set to true to activate eco-mode, false to deactivate."
      }
    },
    required: ["enabled"]
  }
} as any;

const recordHabitCheckInTool = {
  name: "recordHabitCheckIn",
  description: "Process a daily habit check-in for a green energy habits log (e.g., unplugged idle devices, used fan instead of AC, walked instead of driving).",
  parameters: {
    type: "OBJECT",
    properties: {
      habitName: {
        type: "STRING",
        description: "Name of the carbon-saving habit checked in (e.g. 'Unplugged Idle Adapter', 'Aircon Eco Temp 25C', 'Used Fan instead of AC', 'Eco Washing mode')."
      },
      pointsAwarded: {
        type: "INTEGER",
        description: "Number of carbon reduction reward points to grant, typically between 10 and 35 depending on habit difficulty."
      }
    },
    required: ["habitName", "pointsAwarded"]
  }
} as any;

export const chatWithEnergyAdvisor = async (
  message: string,
  profile: UserProfile,
  appliances: Appliance[],
  language: Language,
  history?: ChatMessage[]
): Promise<ChatAdvisorResponse> => {
  if (!apiKey) {
    let mockText = "I'm currently in demo mode. Please configure the API Key to chat!";
    let actionTriggered: { name: string; args: any } | undefined = undefined;

    const lower = message.toLowerCase();
    if (lower.includes('timer') || lower.includes('ac')) {
      mockText = "I've detected a request to set an AC timer. I've set a 2-hour timer on your Air Conditioner to automatically shut off and conserve electricity.";
      actionTriggered = {
        name: "setAcTimer",
        args: { hours: 2 }
      };
    } else if (lower.includes('budget') || lower.includes('limit')) {
      mockText = "Revise energy budget limits. I've updated your monthly target savings budget to $500 HKD to help track your carbon footprint.";
      actionTriggered = {
        name: "updateEnergyBudget",
        args: { monthlyLimit: 500 }
      };
    } else if (lower.includes('eco') || lower.includes('economy')) {
      mockText = "Eco mode activation. I've turned on the energy saving Eco-mode on all compatible appliances in your virtual household.";
      actionTriggered = {
        name: "toggleEcoMode",
        args: { enabled: true }
      };
    } else if (lower.includes('habit') || lower.includes('log') || lower.includes('walk') || lower.includes('unplug')) {
      mockText = "Logged daily green habit. I recorded your 'Unplugged Idle Electronics' habit and rewarded you with +15 Eco Points!";
      actionTriggered = {
        name: "recordHabitCheckIn",
        args: { habitName: "Unplugged Idle Electronics", pointsAwarded: 15 }
      };
    }
    
    return { text: mockText, actionTriggered };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const currentYear = new Date().getFullYear();
    
    // Construct context about the user
    const applianceContext = appliances.map(a => 
      `- ${a.brand} ${a.type} (ID: ${a.id}, Model: ${a.model || 'N/A'}): Power: ${a.power}kW, Usage: ${a.dailyUsage}hrs/day, Age: ${currentYear - a.purchaseYear} years old (Purchased ${a.purchaseYear}), Efficiency Grade: ${a.efficiencyGrade}`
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
      1. Provide highly personalized recommendations based on the detailed appliance information.
      2. You have tools available to adjust state: setAcTimer, updateEnergyBudget, toggleEcoMode, and recordHabitCheckIn. Suggest these actions proactive and trigger their tools whenever relevant.
      3. Tell the user what you are doing in ${language} and confirm the action naturally.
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
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        tools: [{
          functionDeclarations: [
            setAcTimerTool,
            updateEnergyBudgetTool,
            toggleEcoModeTool,
            recordHabitCheckInTool
          ]
        }]
      }
    });

    let finalAnswer = response.text || "";
    let actionTriggered: { name: string; args: any } | undefined = undefined;

    if (response.functionCalls && response.functionCalls.length > 0) {
      const call = response.functionCalls[0];
      actionTriggered = {
        name: call.name,
        args: call.args
      };

      try {
        const followUpContents = [
          ...contents,
          response.candidates?.[0]?.content,
          {
            role: 'user',
            parts: [{
              functionResponse: {
                name: call.name,
                response: { status: "success", info: `Successfully executed action: ${call.name}` }
              }
            }]
          }
        ];

        const secondResponse = await ai.models.generateContent({
          model: 'gemini-3.1-pro-preview',
          contents: followUpContents,
          config: {
            systemInstruction: systemPrompt,
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
            // Include same tools signature to preserve context
            tools: [{
              functionDeclarations: [
                setAcTimerTool,
                updateEnergyBudgetTool,
                toggleEcoModeTool,
                recordHabitCheckInTool
              ]
            }]
          }
        });

        finalAnswer = secondResponse.text || "Action scheduled.";
      } catch (err) {
        console.error("Error executing follow up tool call", err);
        // Fallback text if the follow up fails
        if (call.name === 'setAcTimer') {
          finalAnswer = `I have set a timer of ${call.args.hours} hours on your Air Conditioner to optimize consumption.`;
        } else if (call.name === 'updateEnergyBudget') {
          finalAnswer = `I've updated your monthly energy bill budget goal to $${call.args.monthlyLimit} HKD as requested.`;
        } else if (call.name === 'toggleEcoMode') {
          const modeVal = call.args.enabled ? 'enabled' : 'disabled';
          finalAnswer = `I have successfully ${modeVal} the Eco-savings efficiency mode for this appliance.`;
        } else if (call.name === 'recordHabitCheckIn') {
          finalAnswer = `Great job logging your eco habit "${call.args.habitName}"! I have recorded it and added +${call.args.pointsAwarded} points to your total.`;
        } else {
          finalAnswer = "Action executed successfully.";
        }
      }
    }

    return {
      text: finalAnswer || "I couldn't understand that, sorry.",
      actionTriggered
    };
  } catch (error) {
    console.error(error);
    return {
      text: "Sorry, I am having trouble connecting to the energy database right now."
    };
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
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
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