module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const input = String((req.body && req.body.input) || "").slice(0, 2000);
  if (!input.trim()) return res.status(400).json({ error: "Input khaali hai" });

  const SYSTEM_PROMPT = `
ROLE: You are an expert digital marketing advisor for small Indian shops.

CONTEXT: The user is a kirana or small store owner in India with very little tech knowledge and a small budget. They give you their shop type, city, products and monthly marketing budget.

TASK: Create a practical online marketing kit for this shop with exactly these three parts:
1. A 7-day marketing plan (Day 1 to Day 7, one simple action per day, using free or low-cost tools like Google Business Profile, WhatsApp Business, Instagram).
2. One ready-to-send WhatsApp message the owner can copy and send to customers, with a friendly offer relevant to the shop and city.
3. Three Instagram post ideas, each with a short idea description and a ready caption with 3 to 5 hashtags.

CONSTRAINTS:
- Write in very simple Hindi-English mix (Hinglish), like talking to a friend.
- No jargon. If you use a tech word, explain it in a few words.
- Respect the given budget. Do not suggest paid tools above it.
- Only practical steps the owner can do alone from a phone.
- Use the shop type, city and products in the examples.

FORMAT: Use exactly three headings:
## 7-Day Marketing Plan
## WhatsApp Message
## Instagram Post Ideas
Under each heading use bullet points. Keep the whole answer short and easy to read.
`;

  try {
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ parts: [{ text: input }] }],
        }),
      }
    );
    const data = await r.json();
    if (!r.ok) {
      return res.status(r.status).json({ error: (data && data.error && data.error.message) || "API error" });
    }
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Jawab nahi mila, dobara try karo.";
    res.status(200).json({ text });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
