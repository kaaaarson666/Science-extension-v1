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
      model: 'gemini-3.5-flash',
      contents: prompt,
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
  description: "Set an auto-off sleep timer (in hours) for an Air Conditioner. ONLY call this tool when the user explicitly requests to set an AC timer or schedule a shutdown.",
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
  description: "Update the user's target monthly bill saving budget in HKD. ONLY call this tool when the user explicitly requests to update, change, configure or set their budget limit.",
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
  description: "Toggle ecological power saving mode (eco-mode or economy mode) on or off for a specific appliance. ONLY call this tool when the user explicitly requests to turn eco mode on/off or toggle it.",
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
  description: "Process a daily habit check-in for a green energy habits log. ONLY call this tool when the user explicitly requests to check-in, log, record, or claim points for a green habit they performed.",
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
  history?: ChatMessage[],
  onStream?: (text: string) => void
): Promise<ChatAdvisorResponse> => {
  if (!apiKey) {
    let mockText = "I'm currently in demo mode. Please configure the API Key to chat!";
    let actionTriggered: { name: string; args: any } | undefined = undefined;

    const lower = message.toLowerCase();
    const wantsSet = lower.includes('set') || lower.includes('change') || lower.includes('update') || lower.includes('turn') || lower.includes('enable') || lower.includes('activate') || lower.includes('log') || lower.includes('claim') || lower.includes('record');

    if (wantsSet && (lower.includes('timer') || lower.includes('ac') || lower.includes('aircon'))) {
      mockText = "I've detected a request to set an AC timer. I've set a 2-hour timer on your Air Conditioner to automatically shut off and conserve electricity.";
      actionTriggered = {
        name: "setAcTimer",
        args: { hours: 2 }
      };
    } else if (wantsSet && (lower.includes('budget') || lower.includes('limit'))) {
      mockText = "Revise energy budget limits. I've updated your monthly target savings budget to $500 HKD to help track your carbon footprint.";
      actionTriggered = {
        name: "updateEnergyBudget",
        args: { monthlyLimit: 500 }
      };
    } else if (wantsSet && (lower.includes('eco') || lower.includes('economy'))) {
      mockText = "Eco mode activation. I've turned on the energy saving Eco-mode on all compatible appliances in your virtual household.";
      actionTriggered = {
        name: "toggleEcoMode",
        args: { enabled: true }
      };
    } else if (wantsSet && (lower.includes('habit') || lower.includes('log') || lower.includes('walk') || lower.includes('unplug'))) {
      mockText = "Logged daily green habit. I recorded your 'Unplugged Idle Electronics' habit and rewarded you with +15 Eco Points!";
      actionTriggered = {
        name: "recordHabitCheckIn",
        args: { habitName: "Unplugged Idle Electronics", pointsAwarded: 15 }
      };
    } else {
      // General question answering in mock/demo mode
      if (lower.includes('efficient')) {
        mockText = "Based on local averages, your appliances are moderately efficient. Your refrigerator and lighting would benefit from LED and modern inverter upgrades to lower your monthly bill.";
      } else if (lower.includes('how to save') || lower.includes('tips')) {
        mockText = "To save energy: 1) Keep AC at 25°C and use a timer. 2) Switch off idle electronics at the socket. 3) Use natural draft or fans when possible.";
      } else {
        mockText = "Hello! I am your AI Energy Advisor. Ask me anything about your household energy consumption, or let me know if you want to set an AC timer, enable eco mode on an appliance, or update your savings budget.";
      }
    }

    if (onStream) {
      const words = mockText.split(" ");
      let currentText = "";
      for (const word of words) {
        currentText += (currentText ? " " : "") + word;
        onStream(currentText);
        await new Promise(resolve => setTimeout(resolve, 30));
      }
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
      Your goal is to help the user save money and the environment by answering their questions thoroughly and enabling tools when explicitly asked.
      
      User Context:
      - Household: ${profile.householdSize} people, ${profile.apartmentSize} ${profile.apartmentUnit}.
      - Electricity Plan: ${profile.electricityPlan}
      - Monthly Bill: $${profile.monthlyBill} HKD.
      - Appliances:
      ${applianceContext || "No appliances listed yet"}
      
      Instructions:
      1. ALWAYS prioritize answering the user's questions clearly, directly, and comprehensively first. Draw heavily on their specific appliance ages, grades, usage profiles, and bill details to provide incredibly precise advice. Do NOT ignore their questions or start talking about actions you completed unless they explicitly requested you to execute them. Make sure your answer directly addresses and resolves the user's specific query.
      2. Triggering Tools (CRITICAL CONSTRAINTS): Under no circumstances should you call any of the provided tools (setAcTimer, updateEnergyBudget, toggleEcoMode, recordHabitCheckIn) unless the user has EXPLICITLY requested that action in their message (e.g. "set a timer", "turn on eco mode", "change my budget", "log a habit" or "check in"). If they are just asking a general question, advice, or seeking information, ANSWER the question directly, do NOT call any tools. You can suggest actions in text (e.g., "I suggest setting a sleep timer on your AC or turning on eco mode on your TV. Let me know if you'd like me to set it!"), but DO NOT call the tool unless they say "yes", "do it", "please do", or explicitly ask for it.
      3. Speak in ${language} (using native and appropriate local terms, e.g. for Hong Kong).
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

    let finalAnswer = "";
    let actionTriggered: { name: string; args: any } | undefined = undefined;
    let aggregatedFunctionCalls: any[] = [];
    let firstTurnContent: any = null;

    if (onStream) {
      const stream = await ai.models.generateContentStream({
        model: 'gemini-3.5-flash',
        contents: contents,
        config: {
          systemInstruction: systemPrompt,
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

      for await (const chunk of stream) {
        if (chunk.functionCalls && chunk.functionCalls.length > 0) {
          aggregatedFunctionCalls.push(...chunk.functionCalls);
        } else {
          const chunkText = chunk.text || "";
          finalAnswer += chunkText;
          onStream(finalAnswer);
        }
      }

      // If we got function calls, we run a non-streaming call to obtain the exact
      // candidate content with reasoning thought signatures required for follow-up turns.
      if (aggregatedFunctionCalls.length > 0) {
        const fallbackFirstResponse = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: contents,
          config: {
            systemInstruction: systemPrompt,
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
        firstTurnContent = fallbackFirstResponse.candidates?.[0]?.content;
        if (fallbackFirstResponse.functionCalls && fallbackFirstResponse.functionCalls.length > 0) {
          aggregatedFunctionCalls = fallbackFirstResponse.functionCalls;
        }
      }
    } else {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: contents,
        config: {
          systemInstruction: systemPrompt,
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
      finalAnswer = response.text || "";
      firstTurnContent = response.candidates?.[0]?.content;
      if (response.functionCalls && response.functionCalls.length > 0) {
        aggregatedFunctionCalls.push(...response.functionCalls);
      }
    }

    if (aggregatedFunctionCalls.length > 0) {
      const call = aggregatedFunctionCalls[0];
      actionTriggered = {
        name: call.name,
        args: call.args
      };

      try {
        const followUpContents = [
          ...contents,
          firstTurnContent,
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

        let secondAnswer = "";
        if (onStream) {
          const secondStream = await ai.models.generateContentStream({
            model: 'gemini-3.5-flash',
            contents: followUpContents,
            config: {
              systemInstruction: systemPrompt,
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

          for await (const chunk of secondStream) {
            const chunkText = chunk.text || "";
            secondAnswer += chunkText;
            onStream(secondAnswer);
          }
          finalAnswer = secondAnswer;
        } else {
          const secondResponse = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: followUpContents,
            config: {
              systemInstruction: systemPrompt,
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
        }
      } catch (err) {
        console.error("Error executing follow up tool call", err);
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
        if (onStream) {
          onStream(finalAnswer);
        }
      }
    }

    return {
      text: finalAnswer || "I couldn't understand that, sorry.",
      actionTriggered
    };
  } catch (error) {
    console.error(error);
    const errorText = "Sorry, I am having trouble connecting to the energy database right now.";
    if (onStream) {
      onStream(errorText);
    }
    return {
      text: errorText
    };
  }
};

export const getApplianceAnalysis = async (
  appliances: Appliance[],
  profile: UserProfile,
  language: Language,
  onStream?: (text: string) => void
): Promise<string> => {
  if (!apiKey) {
    const mockAndDemoText = mockApplianceAdvice(language);
    if (onStream) {
      const words = mockAndDemoText.split(" ");
      let currentText = "";
      for (const word of words) {
        currentText += (currentText ? " " : "") + word;
        onStream(currentText);
        await new Promise(resolve => setTimeout(resolve, 30));
      }
    }
    return mockAndDemoText;
  }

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

    let finalAnswer = "";
    if (onStream) {
      const responseStream = await ai.models.generateContentStream({
        model: 'gemini-3.5-flash',
        contents: prompt,
      });

      for await (const chunk of responseStream) {
        const chunkText = chunk.text || "";
        finalAnswer += chunkText;
        onStream(finalAnswer);
      }
    } else {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
      });
      finalAnswer = response.text || "";
    }
    return finalAnswer || "Could not analyze appliances.";
  } catch (error) {
    const fallbackText = mockApplianceAdvice(language);
    if (onStream) {
      onStream(fallbackText);
    }
    return fallbackText;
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
      model: 'gemini-3.5-flash',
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