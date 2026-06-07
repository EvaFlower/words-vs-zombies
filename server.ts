import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
// const PORT = 3000;
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Pre-defined fallback questions for instant play and offline robustness
const fallbacks: Record<string, Array<{
  word: string;
  phonetic: string;
  options: string[];
  answerIndex: number;
  exampleSentence: string;
  exampleTranslation: string;
}> > = {
  "plants-vs-zombies": [
    { word: "sunflower", phonetic: "/ˈsʌnflaʊər/", options: ["向日葵", "豌豆射手", "坚果墙", "樱桃炸弹"], answerIndex: 0, exampleSentence: "Sunflower generates sun points to plant more defenders.", exampleTranslation: "向日葵产生阳光点数以种植更多防御植物。" },
    { word: "peashooter", phonetic: "/ˈpiːʃuːtər/", options: ["寒冰投手", "豌豆射手", "大嘴花", "土豆地雷"], answerIndex: 1, exampleSentence: "Peashooter fires peas at approaching zombies.", exampleTranslation: "豌豆射手向走近的僵尸发射豌豆。" },
    { word: "wall-nut", phonetic: "/ˈwɔːl nʌt/", options: ["樱桃炸弹", "大蒜", "坚果墙", "双子向日葵"], answerIndex: 2, exampleSentence: "Wall-nut has high durability to block zombies.", exampleTranslation: "坚果墙具有极高耐久度，可以阻挡僵尸。" },
    { word: "cherry bomb", phonetic: "/ˈtʃeri bɒm/", options: ["地刺", "三线射手", "小喷菇", "樱桃炸弹"], answerIndex: 3, exampleSentence: "Cherry bomb explodes instantly to clear zombies in an area.", exampleTranslation: "樱桃炸弹立刻爆炸可以清除区域内的僵尸。" },
    { word: "potato mine", phonetic: "/pəˈteɪtəʊ maɪn/", options: ["土豆地雷", "墓碑吞噬者", "南瓜头", "高坚果"], answerIndex: 0, exampleSentence: "Potato mine takes time to arm itself before exploding.", exampleTranslation: "土豆地雷在爆炸前需要时间准备就绪。" },
    { word: "snow pea", phonetic: "/snəʊ piː/", options: ["大嘴花", "寒冰射手", "向日葵", "仙人掌"], answerIndex: 1, exampleSentence: "Snow pea shoots frozen peas that slow down zombies.", exampleTranslation: "寒冰射手发射冰冻豌豆，可以减缓僵尸的速度。" },
    { word: "chomper", phonetic: "/ˈtʃɒmpər/", options: ["叶子伞", "卷心菜投手", "大嘴花", "磁力菇"], answerIndex: 2, exampleSentence: "Chomper can devour a zombie whole but is vulnerable while chewing.", exampleTranslation: "大嘴花能一口吞下僵尸，但在咀嚼时很脆弱。" },
    { word: "repeater", phonetic: "/rɪˈpiːtər/", options: ["三竖直射手", "土豆地雷", "杨桃", "双发豌豆"], answerIndex: 3, exampleSentence: "Repeater fires two peas at a time for double damage.", exampleTranslation: "双发豌豆一次发射两颗豌豆以造成双倍伤害。" },
    { word: "squash", phonetic: "/skwɒʃ/", options: ["窝瓜", "仙人掌", "裂荚射手", "高坚果"], answerIndex: 0, exampleSentence: "Squash crushes the first zombie that gets near it.", exampleTranslation: "窝瓜会压扁第一个接近它的僵尸。" },
    { word: "puff-shroom", phonetic: "/pʌf ʃruːm/", options: ["向日葵", "小喷菇", "阳光菇", "大喷菇"], answerIndex: 1, exampleSentence: "Puff-shroom is free but has a short attack range.", exampleTranslation: "小喷菇是免费的，但攻击范围较短。" },
    { word: "grave buster", phonetic: "/ɡreɪv ˈbʌstər/", options: ["能量花", "毁灭菇", "墓碑吞噬者", "咖啡豆"], answerIndex: 2, exampleSentence: "Grave buster consumes graves to clear the lawn.", exampleTranslation: "墓碑吞噬者吃掉墓碑以清理草坪。" },
    { word: "hypno-shroom", phonetic: "/ˈhɪpnəʊ ʃruːm/", options: ["寒冰菇", "末日菇", "磁力菇", "魅惑菇"], answerIndex: 3, exampleSentence: "When eaten, Hypno-shroom makes a zombie fight for you.", exampleTranslation: "被吃掉时，魅惑菇会让喂食的僵尸为你而战。" },
    { word: "scaredy-shroom", phonetic: "/ˈskeərdi ʃruːm/", options: ["胆小菇", "阳光菇", "冰背草", "大嘴花"], answerIndex: 0, exampleSentence: "Scaredy-shroom hides and stops shooting when zombies get close.", exampleTranslation: "当僵尸靠近时，胆小菇会躲起来并停止射击。" },
    { word: "doom-shroom", phonetic: "/duːm ʃruːm/", options: ["向日葵", "毁灭菇", "大喷菇", "三线射手"], answerIndex: 1, exampleSentence: "Doom-shroom detonates a massive explosion which leaves a crater.", exampleTranslation: "毁灭菇引发巨大爆炸并留下一个弹坑。" },
    { word: "garlic", phonetic: "/ˈɡɑːlɪk/", options: ["南瓜头", "西瓜投手", "大蒜", "叶子伞"], answerIndex: 2, exampleSentence: "Garlic diverts zombies to other lanes when bitten.", exampleTranslation: "大蒜被咬时会让僵尸分流到其他通道。" }
  ],
  "elementary": [
    { word: "apple", phonetic: "/ˈæpl/", options: ["苹果", "香蕉", "蜜桔", "草莓"], answerIndex: 0, exampleSentence: "An apple a day keeps the doctor away.", exampleTranslation: "一天一苹果，医生远离我。" },
    { word: "banana", phonetic: "/bəˈnɑːnə/", options: ["葡萄", "香蕉", "西瓜", "雪梨"], answerIndex: 1, exampleSentence: "Monkeys like to eat sweet yellow bananas.", exampleTranslation: "猴子喜欢吃甜甜的高能量香蕉。" },
    { word: "orange", phonetic: "/ˈɒrɪndʒ/", options: ["芒果", "草莓", "橙子", "椰子"], answerIndex: 2, exampleSentence: "Orange juice has a lot of vitamin C.", exampleTranslation: "橙汁含有大量维生素C。" },
    { word: "grape", phonetic: "/ɡreɪp/", options: ["西红柿", "柠檬", "樱桃", "葡萄"], answerIndex: 3, exampleSentence: "We bought a bundle of purple grapes.", exampleTranslation: "我们买了一串紫色的葡萄。" },
    { word: "teacher", phonetic: "/ˈtiːtʃər/", options: ["老师", "医生", "司机", "学生"], answerIndex: 0, exampleSentence: "Our English teacher is very patient.", exampleTranslation: "我们的英语老师非常耐心。" },
    { word: "student", phonetic: "/ˈstjuːdnt/", options: ["工人", "学生", "农夫", "警察"], answerIndex: 1, exampleSentence: "Every student must study hard.", exampleTranslation: "每个学生都必须努力学习。" },
    { word: "school", phonetic: "/skuːl/", options: ["医院", "花园", "学校", "商场"], answerIndex: 2, exampleSentence: "I walk to school every morning.", exampleTranslation: "我每天早晨步行上学。" },
    { word: "pencil", phonetic: "/ˈpensl/", options: ["尺子", "橡皮", "书本", "铅笔"], answerIndex: 3, exampleSentence: "Write your name on the paper with a pencil.", exampleTranslation: "用铅笔在纸上写下你的名字。" },
    { word: "computer", phonetic: "/kəmˈpjuːtər/", options: ["电脑", "电视", "冰箱", "电话"], answerIndex: 0, exampleSentence: "We use a computer to browse the web.", exampleTranslation: "我们用电脑浏览网页。" },
    { word: "family", phonetic: "/ˈfæməli/", options: ["朋友", "家庭", "学校", "邻居"], answerIndex: 1, exampleSentence: "I live together with my happy family.", exampleTranslation: "我和我幸福的家庭住在一起。" },
    { word: "garden", phonetic: "/ˈɡɑːdn/", options: ["森林", "海洋", "花园", "公园"], answerIndex: 2, exampleSentence: "There are beautiful roses in our garden.", exampleTranslation: "我们的花园里开着美丽的玫瑰。" },
    { word: "airplane", phonetic: "/ˈeəpleɪn/", options: ["轮船", "火车", "汽车", "飞机"], answerIndex: 3, exampleSentence: "The airplane flies high in the cloudy sky.", exampleTranslation: "飞机在多云的天空中高高飞翔。" },
    { word: "doctor", phonetic: "/ˈdɒktər/", options: ["医生", "护士", "作家", "厨师"], answerIndex: 0, exampleSentence: "The doctor helped the sick kid recover.", exampleTranslation: "医生治好了这个生病的孩子。" },
    { word: "animal", phonetic: "/ˈænɪml/", options: ["植物", "动物", "天气", "食物"], answerIndex: 1, exampleSentence: "Panda is a rare and lovely animal.", exampleTranslation: "熊猫是一种珍稀可爱的动物。" },
    { word: "summer", phonetic: "/ˈsʌmər/", options: ["春天", "秋天", "夏天", "冬天"], answerIndex: 2, exampleSentence: "Kids love eating ice cream in hot summer.", exampleTranslation: "孩子们喜欢在炎热的夏天吃冰淇淋。" }
  ],
  "junior": [
    { word: "challenge", phonetic: "/ˈtʃælɪndʒ/", options: ["挑战", "容易", "机会", "恐惧"], answerIndex: 0, exampleSentence: "Climbing Mount Everest is a huge challenge.", exampleTranslation: "攀登珠穆朗玛峰是一项巨大的挑战。" },
    { word: "beautiful", phonetic: "/ˈbjuːtɪfl/", options: ["聪明的", "美丽的", "热情的", "安静的"], answerIndex: 1, exampleSentence: "What a beautiful flower blooming in the garden!", exampleTranslation: "花园里盛开的花朵真美啊！" },
    { word: "delicious", phonetic: "/dɪˈlɪʃəs/", options: ["苦涩的", "昂贵的", "美味的", "稀缺的"], answerIndex: 2, exampleSentence: "My grandmother cooked a delicious dinner for us.", exampleTranslation: "我的祖母为我们做了一顿美味的晚餐。" },
    { word: "education", phonetic: "/ˌedʒuˈkeɪʃn/", options: ["娱乐", "交通", "环境", "教育"], answerIndex: 3, exampleSentence: "Education plays a key role in social development.", exampleTranslation: "教育在社会发展中起着核心推动作用。" },
    { word: "forest", phonetic: "/ˈfɒrɪst/", options: ["森林", "沙漠", "草原", "沼泽"], answerIndex: 0, exampleSentence: "Wild bears live in the deep green forest.", exampleTranslation: "野生熊居住在深绿色的林区。" },
    { word: "healthy", phonetic: "/ˈhelθi/", options: ["疲惫的", "健康的", "危险的", "脆弱的"], answerIndex: 1, exampleSentence: "Eating green vegetables keeps your body healthy.", exampleTranslation: "多吃绿色蔬菜能保持你身体健康。" },
    { word: "interesting", phonetic: "/ˈɪntrəstɪŋ/", options: ["无聊的", "愤怒的", "有趣的", "绝望的"], answerIndex: 2, exampleSentence: "The book tells an interesting story about magic.", exampleTranslation: "这本书讲述了一个关于魔法的有趣故事。" },
    { word: "knowledge", phonetic: "/ˈnɒlɪdʒ/", options: ["财富", "梦想", "困难", "知识"], answerIndex: 3, exampleSentence: "Reading books expands our fields of knowledge.", exampleTranslation: "读书可以开拓我们的知识边界。" },
    { word: "library", phonetic: "/ˈlaɪbrəri/", options: ["图书馆", "实验室", "博物馆", "体育馆"], answerIndex: 0, exampleSentence: "Students borrow books from the school library.", exampleTranslation: "学生们从学校图书馆借阅图书。" },
    { word: "mountain", phonetic: "/ˈmaʊntən/", options: ["平原", "大山", "湖泊", "江河"], answerIndex: 1, exampleSentence: "The peak of the mountain is covered with snow.", exampleTranslation: "这座山的山顶被白雪覆盖。" },
    { word: "nature", phonetic: "/ˈneɪtʃər/", options: ["人类", "科学", "自然", "城市"], answerIndex: 2, exampleSentence: "We should live in absolute harmony with nature.", exampleTranslation: "我们应该与自然保持绝对的和谐。" },
    { word: "passenger", phonetic: "/ˈpæsɪndʒər/", options: ["司机", "乘务员", "巡警", "乘客"], answerIndex: 3, exampleSentence: "The train was full of excited passengers.", exampleTranslation: "这列火车上满载着兴奋的乘客。" },
    { word: "respect", phonetic: "/rɪˈspekt/", options: ["尊重", "怀疑", "痛恨", "服从"], answerIndex: 0, exampleSentence: "We should respect the opinions of other people.", exampleTranslation: "我们应当尊重他人的意见。" },
    { word: "temperature", phonetic: "/ˈtemprətʃər/", options: ["湿度", "温度", "气压", "风速"], answerIndex: 1, exampleSentence: "The water temperature is perfect for swimming.", exampleTranslation: "水温非常适合游泳。" },
    { word: "understand", phonetic: "/ˌʌndəˈstænd/", options: ["拒绝", "放弃", "理解", "解释"], answerIndex: 2, exampleSentence: "Do you understand what the teacher explained today?", exampleTranslation: "你理解老师今天所讲解的内容了吗？" }
  ],
  "cet4": [
    { word: "accomplish", phonetic: "/əˈkʌmplɪʃ/", options: ["完成", "拒绝", "拖延", "指责"], answerIndex: 0, exampleSentence: "We can accomplish this task together on time.", exampleTranslation: "我们能共同按时完成这项任务。" },
    { word: "beneficial", phonetic: "/ˌbenɪˈfɪʃl/", options: ["有害的", "有益的", "中立的", "无用的"], answerIndex: 1, exampleSentence: "Proper exercise is highly beneficial to our joints.", exampleTranslation: "适度锻炼对我们的关节非常有益。" },
    { word: "candidate", phonetic: "/ˈkændɪdət/", options: ["顾问", "裁判", "候选人", "演讲家"], answerIndex: 2, exampleSentence: "The outstanding candidate answered all questions confidently.", exampleTranslation: "那位优秀的候选人自信地回答了所有问题。" },
    { word: "expand", phonetic: "/ɪkˈspænd/", options: ["缩小", "保留", "替换", "夸大"], answerIndex: 3, exampleSentence: "The company plans to expand its global retail network.", exampleTranslation: "该公司计划扩张其全球零售网络。" },
    { word: "flexible", phonetic: "/ˈfleksəbl/", options: ["易弯曲的", "坚固的", "微弱的", "缓慢的"], answerIndex: 0, exampleSentence: "Flexible study schedules fit working students.", exampleTranslation: "灵活的学习日程非常适合在职学生。" },
    { word: "guarantee", phonetic: "/ˌɡærənˈtiː/", options: ["借口", "保证", "赞助", "放弃"], answerIndex: 1, exampleSentence: "The retail market offers a full money-back guarantee.", exampleTranslation: "该零售市场提供全额退款保障。" },
    { word: "landscape", phonetic: "/ˈlændskeɪp/", options: ["交通", "人口", "风景", "建筑"], answerIndex: 2, exampleSentence: "The natural landscape from the peak was breathtaking.", exampleTranslation: "从山顶俯瞰的自然风景令人叹为观止。" },
    { word: "negotiate", phonetic: "/nɪˈɡəʊʃieɪt/", options: ["争执", "回避", "妥协", "协商"], answerIndex: 3, exampleSentence: "We must negotiate a mutually agreeable business contract.", exampleTranslation: "我们必须协商出一份双方都同意的商业合同。" },
    { word: "oppose", phonetic: "/əˈpəʊz/", options: ["反对", "赞同", "模仿", "资助"], answerIndex: 0, exampleSentence: "A majority of neighbors oppose building the highway nearby.", exampleTranslation: "大多数邻居反对在附近修建高速公路。" },
    { word: "persuade", phonetic: "/pəˈsweɪd/", options: ["命令", "说服", "建议", "控告"], answerIndex: 1, exampleSentence: "She successfully managed to persuade him to join.", exampleTranslation: "她成功地劝服他加入了项目。" },
    { word: "qualify", phonetic: "/ˈkwɒlɪfaɪ/", options: ["打分", "审核", "取得资格", "淘汰"], answerIndex: 2, exampleSentence: "With your work experience, you qualify for this job.", exampleTranslation: "凭借你的工作经验，你完全有资格胜任这份工作。" },
    { word: "reliable", phonetic: "/rɪˈlaɪəbl/", options: ["迟缓的", "廉价的", "多变的", "可靠的"], answerIndex: 3, exampleSentence: "I need a reliable car to drive to the distant city.", exampleTranslation: "我需要一辆可靠的汽车开往那座遥远的城市。" },
    { word: "stimulate", phonetic: "/ˈstɪmjuleɪt/", options: ["刺激", "压制", "忽视", "安抚"], answerIndex: 0, exampleSentence: "Lower tax policies can stimulate private business investment.", exampleTranslation: "减税政策能有效刺激私人商业投资。" },
    { word: "threaten", phonetic: "/ˈθretn/", options: ["保护", "威胁", "协助", "指引"], answerIndex: 1, exampleSentence: "Rising sea levels threaten low-lying coastal cities.", exampleTranslation: "海平面上升对低洼的沿海城市构成了威胁。" },
    { word: "vital", phonetic: "/ˈvaɪtl/", options: ["次要的", "普通的", "至关重要的", "罕见的"], answerIndex: 2, exampleSentence: "Sufficient sleep is absolutely vital for cognitive mental health.", exampleTranslation: "充足的睡眠对认知和心理健康至关重要。" }
  ]
};

// Lazy initialization utility of GoogleGenAI
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is not defined or is placeholder. Falling back to pre-defined offline lists.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

// REST route to handle word generation
app.post("/api/generate", async (req, res) => {
  const { textInput, category = "plants-vs-zombies" } = req.body;
  const isInputProvided = !!(textInput && textInput.trim().length > 0);

  // If apiKey is missing or placeholder, use fallback lists directly
  const apiKey = process.env.GEMINI_API_KEY;
  const isKeyMissing = !apiKey || apiKey === "MY_GEMINI_API_KEY";

  console.log(`Generating words... InputProvided: ${isInputProvided}, Category: ${category}, KeyMissing: ${isKeyMissing}`);

  if (isKeyMissing) {
    // Rely exclusively on high-quality offline definitions
    if (isInputProvided) {
      // In input mode, but offline: we can try to extract words locally and match or generate dummy questions
      const cleaned = textInput.replace(/[^a-zA-Z\s,;\n]/g, "");
      const lines = cleaned.split(/[\s,;\n]+/).filter((w: string) => w.trim().length > 1);
      
      if (lines.length > 0) {
        // Take unique words up to 15
        const uniqueWords = Array.from(new Set(lines)).slice(0, 15) as string[];
        // Fill up to 15 if lacking
        while (uniqueWords.length < 15) {
          const defaults = fallbacks["plants-vs-zombies"].map(item => item.word);
          const nextWord = defaults[uniqueWords.length % defaults.length];
          if (!uniqueWords.includes(nextWord)) {
            uniqueWords.push(nextWord);
          } else {
            uniqueWords.push(`${nextWord}${Math.floor(Math.random() * 10)}`);
          }
        }

        // Generate matching local multiple choice
        const questions = uniqueWords.map((word, i) => {
          // See if we have this exact word in fallbacks
          let existing = null;
          for (const key of Object.keys(fallbacks)) {
            const found = fallbacks[key].find(item => item.word.toLowerCase() === word.toLowerCase());
            if (found) { existing = found; break; }
          }

          if (existing) {
            return { ...existing, word };
          } else {
            // General offline dummy choices
            return {
              word,
              phonetic: `/${word}/`,
              options: ["正确翻译 [A]", "错误选项 [B]", "错误选项 [C]", "错误选项 [D]"],
              answerIndex: 0,
              exampleSentence: `Practice makes perfect using "${word}".`,
              exampleTranslation: `熟能生巧：使用“${word}”进行练习。`
            };
          }
        });

        return res.json({ questions });
      }
    }

    // Default category lookup
    const list = fallbacks[category] || fallbacks["plants-vs-zombies"];
    return res.json({ questions: list });
  }

  // Attempt real AI generation with Gemini
  try {
    const ai = getGeminiClient();
    
    let prompt = "";
    if (isInputProvided) {
      prompt = `The user selected some raw words or text:\n"""\n${textInput}\n"""\n` +
               `Your task is to extract or identify English words from this text and generate EXACTLY 15 questions. ` +
               `If the text has fewer than 15 unique words, you MUST invent/generate high-quality related English vocabulary words ` +
               `to fill the list to exactly 15 index entries. Keep all words relevant and suitable for vocabulary learning.`;
    } else {
      let desc = "Plants vs. Zombies elements, lawn defense plants, and cute game verbs/nouns";
      if (category === "elementary") desc = "elementary school English words suitable for children (animals, food, basic verbs)";
      if (category === "junior") desc = "middle school level English vocabulary words (intermediate verbs, common daily adjectives)";
      if (category === "cet4") desc = "College English Test Band 4 (CET-4) core vocabulary words (complex nouns, academic verbs, general adjectives)";

      prompt = `Please generate EXACTLY 15 English vocabulary words appropriate for ${desc} category. Create high quality multiple-choice questions for them.`;
    }

    prompt += `\n\nFor each of the 15 words, you must create a question structured as follow:
1. "word": The target English word (plain text).
2. "phonetic": Correct standard IPA phonetic transcription formatted with slashes, e.g., /sʌnflaʊər/.
3. "options": Exactly 4 Chinese translations, written in neat Simplified Chinese. One is correct, and the other three are plausible distractors of similar length and syntactic category (if correct option is a noun, all options should be nouns). No 'A.' or 'B.' prefixes. Include diverse options, do not repeat translations across choices.
4. "answerIndex": The 0-based index of the correct Chinese option in the "options" array.
5. "exampleSentence": A simple, short English sentence (under 12 words) containing the word.
6. "exampleTranslation": Precise Chinese translation of the example sentence.

Ensure you generate EXACTLY 15 items in the JSON array list. Returns clean valid JSON conformant to the requested schema.`;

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
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  answerIndex: { type: Type.INTEGER },
                  exampleSentence: { type: Type.STRING },
                  exampleTranslation: { type: Type.STRING }
                },
                required: ["word", "phonetic", "options", "answerIndex", "exampleSentence", "exampleTranslation"]
              }
            }
          },
          required: ["questions"]
        }
      }
    });

    const bodyText = response.text || "{}";
    const data = JSON.parse(bodyText.trim());
    
    if (data.questions && Array.isArray(data.questions) && data.questions.length === 15) {
      return res.json({ questions: data.questions });
    } else {
      console.warn("Gemini did not return exactly 15 questions or format was incorrect. Length: ", data.questions?.length);
      throw new Error("Invalid question size returned from model.");
    }

  } catch (error: any) {
    console.error("Gemini query failed. Falling back to preset data.", error.message || error);
    // Dynamic generation failed, use preset category data
    const list = fallbacks[category] || fallbacks["plants-vs-zombies"];
    return res.json({ questions: list, fallbackAlert: true });
  }
});

// Vite / static asset serving configuration
const setupDevelopment = async () => {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
};

if (process.env.NODE_ENV !== "production") {
  setupDevelopment().then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`[Development Server] Running on http://localhost:${PORT}`);
    });
  });
} else {
  // Production server serving built static assets from `dist`
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Production Server] Running on http://localhost:${PORT}`);
  });
}
