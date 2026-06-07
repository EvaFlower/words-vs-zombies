import { GoogleGenAI, Type } from "@google/genai";

type Question = {
  word: string;
  phonetic: string;
  options: string[];
  answerIndex: number;
  exampleSentence: string;
  exampleTranslation: string;
};

type GenerateRequest = {
  textInput?: string;
  category?: string;
};

const fallbacks: Record<string, Question[]> = {
  "plants-vs-zombies": [
    { word: "sunflower", phonetic: "/ˈsʌnflaʊər/", options: ["向日葵", "豌豆射手", "坚果墙", "樱桃炸弹"], answerIndex: 0, exampleSentence: "Sunflower generates sun points.", exampleTranslation: "向日葵产生阳光点数。" },
    { word: "peashooter", phonetic: "/ˈpiːʃuːtər/", options: ["寒冰投手", "豌豆射手", "大嘴花", "土豆地雷"], answerIndex: 1, exampleSentence: "Peashooter fires green peas.", exampleTranslation: "豌豆射手发射绿色豌豆。" },
    { word: "wall-nut", phonetic: "/ˈwɔːl nʌt/", options: ["樱桃炸弹", "大蒜", "坚果墙", "双子向日葵"], answerIndex: 2, exampleSentence: "Wall-nut blocks hungry zombies.", exampleTranslation: "坚果墙阻挡饥饿的僵尸。" },
    { word: "cherry bomb", phonetic: "/ˈtʃeri bɒm/", options: ["地刺", "三线射手", "小喷菇", "樱桃炸弹"], answerIndex: 3, exampleSentence: "Cherry bomb explodes quickly.", exampleTranslation: "樱桃炸弹迅速爆炸。" },
    { word: "potato mine", phonetic: "/pəˈteɪtəʊ maɪn/", options: ["土豆地雷", "墓碑吞噬者", "南瓜头", "高坚果"], answerIndex: 0, exampleSentence: "Potato mine waits underground.", exampleTranslation: "土豆地雷在地下等待。" },
    { word: "snow pea", phonetic: "/snəʊ piː/", options: ["大嘴花", "寒冰射手", "向日葵", "仙人掌"], answerIndex: 1, exampleSentence: "Snow pea slows enemies.", exampleTranslation: "寒冰射手减缓敌人速度。" },
    { word: "chomper", phonetic: "/ˈtʃɒmpər/", options: ["叶子伞", "卷心菜投手", "大嘴花", "磁力菇"], answerIndex: 2, exampleSentence: "Chomper eats one zombie.", exampleTranslation: "大嘴花吃掉一个僵尸。" },
    { word: "repeater", phonetic: "/rɪˈpiːtər/", options: ["三线射手", "土豆地雷", "杨桃", "双发豌豆"], answerIndex: 3, exampleSentence: "Repeater shoots two peas.", exampleTranslation: "双发豌豆发射两颗豌豆。" },
    { word: "squash", phonetic: "/skwɒʃ/", options: ["窝瓜", "仙人掌", "裂荚射手", "高坚果"], answerIndex: 0, exampleSentence: "Squash crushes a zombie.", exampleTranslation: "窝瓜压扁一个僵尸。" },
    { word: "puff-shroom", phonetic: "/pʌf ʃruːm/", options: ["向日葵", "小喷菇", "阳光菇", "大喷菇"], answerIndex: 1, exampleSentence: "Puff-shroom has short range.", exampleTranslation: "小喷菇射程很短。" },
    { word: "grave buster", phonetic: "/ɡreɪv ˈbʌstər/", options: ["能量花", "毁灭菇", "墓碑吞噬者", "咖啡豆"], answerIndex: 2, exampleSentence: "Grave buster removes graves.", exampleTranslation: "墓碑吞噬者移除墓碑。" },
    { word: "hypno-shroom", phonetic: "/ˈhɪpnəʊ ʃruːm/", options: ["寒冰菇", "末日菇", "磁力菇", "魅惑菇"], answerIndex: 3, exampleSentence: "Hypno-shroom changes sides.", exampleTranslation: "魅惑菇让敌人改变阵营。" },
    { word: "garlic", phonetic: "/ˈɡɑːlɪk/", options: ["大蒜", "西瓜投手", "南瓜头", "叶子伞"], answerIndex: 0, exampleSentence: "Garlic redirects zombies.", exampleTranslation: "大蒜改变僵尸路线。" },
    { word: "cactus", phonetic: "/ˈkæktəs/", options: ["玉米投手", "仙人掌", "火爆辣椒", "睡莲"], answerIndex: 1, exampleSentence: "Cactus shoots sharp spikes.", exampleTranslation: "仙人掌发射尖刺。" },
    { word: "melon-pult", phonetic: "/ˈmelən pʌlt/", options: ["花盆", "胆小菇", "西瓜投手", "地刺"], answerIndex: 2, exampleSentence: "Melon-pult throws heavy melons.", exampleTranslation: "西瓜投手投掷沉重的西瓜。" },
  ],
  elementary: [
    { word: "apple", phonetic: "/ˈæpl/", options: ["苹果", "香蕉", "橙子", "葡萄"], answerIndex: 0, exampleSentence: "I eat an apple.", exampleTranslation: "我吃一个苹果。" },
    { word: "banana", phonetic: "/bəˈnɑːnə/", options: ["草莓", "香蕉", "西瓜", "梨"], answerIndex: 1, exampleSentence: "The banana is yellow.", exampleTranslation: "香蕉是黄色的。" },
    { word: "school", phonetic: "/skuːl/", options: ["医院", "花园", "学校", "商店"], answerIndex: 2, exampleSentence: "We go to school.", exampleTranslation: "我们去学校。" },
    { word: "pencil", phonetic: "/ˈpensl/", options: ["书包", "尺子", "橡皮", "铅笔"], answerIndex: 3, exampleSentence: "Use a pencil.", exampleTranslation: "使用一支铅笔。" },
    { word: "teacher", phonetic: "/ˈtiːtʃər/", options: ["老师", "医生", "司机", "学生"], answerIndex: 0, exampleSentence: "The teacher smiles.", exampleTranslation: "老师微笑了。" },
    { word: "student", phonetic: "/ˈstjuːdnt/", options: ["工人", "学生", "农夫", "警察"], answerIndex: 1, exampleSentence: "The student reads.", exampleTranslation: "学生在阅读。" },
    { word: "family", phonetic: "/ˈfæməli/", options: ["朋友", "学校", "家庭", "邻居"], answerIndex: 2, exampleSentence: "My family is happy.", exampleTranslation: "我的家庭很幸福。" },
    { word: "garden", phonetic: "/ˈɡɑːdn/", options: ["森林", "海洋", "公园", "花园"], answerIndex: 3, exampleSentence: "Flowers grow in the garden.", exampleTranslation: "花在花园里生长。" },
    { word: "animal", phonetic: "/ˈænɪml/", options: ["动物", "天气", "食物", "植物"], answerIndex: 0, exampleSentence: "A panda is an animal.", exampleTranslation: "熊猫是一种动物。" },
    { word: "summer", phonetic: "/ˈsʌmər/", options: ["春天", "夏天", "秋天", "冬天"], answerIndex: 1, exampleSentence: "Summer is hot.", exampleTranslation: "夏天很热。" },
    { word: "water", phonetic: "/ˈwɔːtər/", options: ["空气", "火", "水", "土"], answerIndex: 2, exampleSentence: "Drink some water.", exampleTranslation: "喝一些水。" },
    { word: "friend", phonetic: "/frend/", options: ["家人", "同学", "老师", "朋友"], answerIndex: 3, exampleSentence: "He is my friend.", exampleTranslation: "他是我的朋友。" },
    { word: "music", phonetic: "/ˈmjuːzɪk/", options: ["音乐", "数学", "体育", "美术"], answerIndex: 0, exampleSentence: "I like music.", exampleTranslation: "我喜欢音乐。" },
    { word: "window", phonetic: "/ˈwɪndəʊ/", options: ["门", "窗户", "墙", "地板"], answerIndex: 1, exampleSentence: "Open the window.", exampleTranslation: "打开窗户。" },
    { word: "morning", phonetic: "/ˈmɔːrnɪŋ/", options: ["晚上", "中午", "早晨", "下午"], answerIndex: 2, exampleSentence: "Good morning.", exampleTranslation: "早上好。" },
  ],
};

let aiClient: GoogleGenAI | null = null;

function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is missing.");
    }

    aiClient = new GoogleGenAI({ apiKey });
  }

  return aiClient;
}

function buildOfflineQuestions(textInput: string | undefined, category: string) {
  const words = textInput
    ?.replace(/[^a-zA-Z\s,;\n-]/g, "")
    .split(/[\s,;\n]+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 1);

  if (words?.length) {
    const uniqueWords = Array.from(new Set(words)).slice(0, 15);
    return uniqueWords.map((word) => ({
      word,
      phonetic: `/${word}/`,
      options: ["正确翻译", "干扰选项", "相近选项", "错误选项"],
      answerIndex: 0,
      exampleSentence: `Practice the word ${word}.`,
      exampleTranslation: `练习单词 ${word}。`,
    }));
  }

  return fallbacks[category] || fallbacks["plants-vs-zombies"];
}

function buildPrompt({ textInput, category = "plants-vs-zombies" }: GenerateRequest) {
  if (textInput?.trim()) {
    return `Extract English vocabulary from this text and generate exactly 15 multiple-choice questions:\n${textInput}`;
  }

  const categoryMap: Record<string, string> = {
    "plants-vs-zombies": "Plants vs. Zombies elements, lawn defense plants, and cute game verbs or nouns",
    elementary: "elementary school English words suitable for children",
    junior: "middle school level English vocabulary words",
    cet4: "CET-4 core vocabulary words",
  };

  return `Generate exactly 15 English vocabulary multiple-choice questions for ${categoryMap[category] || categoryMap["plants-vs-zombies"]}.`;
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { textInput, category = "plants-vs-zombies" } = (req.body || {}) as GenerateRequest;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return res.status(200).json({ questions: buildOfflineQuestions(textInput, category) });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `${buildPrompt({ textInput, category })}

Return clean JSON with this exact shape:
{
  "questions": [
    {
      "word": "example",
      "phonetic": "/ɪɡˈzæmpl/",
      "options": ["正确中文", "干扰项", "干扰项", "干扰项"],
      "answerIndex": 0,
      "exampleSentence": "A short sentence.",
      "exampleTranslation": "一句简短中文翻译。"
    }
  ]
}

Rules:
- Generate exactly 15 questions.
- Each options array must contain exactly 4 Simplified Chinese translations.
- answerIndex must be a 0-based integer.
- Sentences should be under 12 English words.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  phonetic: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  answerIndex: { type: Type.INTEGER },
                  exampleSentence: { type: Type.STRING },
                  exampleTranslation: { type: Type.STRING },
                },
                required: ["word", "phonetic", "options", "answerIndex", "exampleSentence", "exampleTranslation"],
              },
            },
          },
          required: ["questions"],
        },
      },
    });

    const data = JSON.parse((response.text || "{}").trim());

    if (!Array.isArray(data.questions) || data.questions.length !== 15) {
      throw new Error("Gemini response did not include exactly 15 questions.");
    }

    return res.status(200).json({ questions: data.questions });
  } catch (error: any) {
    console.error("Gemini query failed. Falling back to preset data.", error?.message || error);
    return res.status(200).json({
      questions: buildOfflineQuestions(textInput, category),
      fallbackAlert: true,
    });
  }
}
