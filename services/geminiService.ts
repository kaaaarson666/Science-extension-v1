import { UserProfile, EnergyData, Language, Appliance, ChatMessage } from "../types";

export interface ChatAdvisorResponse {
  text: string;
  actionTriggered?: {
    name: string;
    args: any;
  };
}

export const getEnergyAdvice = async (
  profile: UserProfile,
  data: EnergyData[],
  language: Language
): Promise<string> => {
  try {
    const response = await fetch("/api/gemini/advice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile, data, language }),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result = await response.json();
    return result.text || "Could not generate advice.";
  } catch (error) {
    console.error("Error getting energy advice:", error);
    return mockAdvice(language);
  }
};

export const chatWithEnergyAdvisor = async (
  message: string,
  profile: UserProfile,
  appliances: Appliance[],
  language: Language,
  history?: ChatMessage[],
  onStream?: (text: string) => void
): Promise<ChatAdvisorResponse> => {
  try {
    const response = await fetch("/api/gemini/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, profile, appliances, language, history }),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result = await response.json();
    const text = result.text || "Could not connect to advisor.";

    if (onStream) {
      const words = text.split(" ");
      let currentText = "";
      for (const word of words) {
        currentText += (currentText ? " " : "") + word;
        onStream(currentText);
        await new Promise(resolve => setTimeout(resolve, 30));
      }
    }

    return { text, actionTriggered: result.actionTriggered };
  } catch (error) {
    console.error("Error in chat advisor:", error);
    const errorText = "Sorry, I am having trouble connecting to the energy database right now.";
    if (onStream) {
      onStream(errorText);
    }
    return { text: errorText };
  }
};

export const getApplianceAnalysis = async (
  appliances: Appliance[],
  profile: UserProfile,
  language: Language,
  onStream?: (text: string) => void
): Promise<string> => {
  try {
    const response = await fetch("/api/gemini/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appliances, profile, language }),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result = await response.json();
    const text = result.text || "Could not analyze appliances.";

    if (onStream) {
      const words = text.split(" ");
      let currentText = "";
      for (const word of words) {
        currentText += (currentText ? " " : "") + word;
        onStream(currentText);
        await new Promise(resolve => setTimeout(resolve, 30));
      }
    }

    return text;
  } catch (error) {
    console.error("Error in appliance analysis:", error);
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
  try {
    const response = await fetch("/api/gemini/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ analysisText, language }),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result = await response.json();
    return result.questions || ["How can I reduce my AC usage?", "What is the most efficient fridge?", "Are smart plugs worth it?"];
  } catch (error) {
    console.error("Error in suggested questions:", error);
    return ["How can I reduce my AC usage?", "What is the most efficient fridge?", "Are smart plugs worth it?"];
  }
};

const mockAdvice = (lang: Language): string => {
  return "• Optimize AC temperature (25°C).\n• Unplug unused electronics.\n• Use natural light during the day.";
};

const mockApplianceAdvice = (lang: Language): string => {
  return "• AC seems to be the highest consumer.\n• Consider replacing older models > 10 years.";
};
