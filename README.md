Case 1: The data is for your code
If the AI output is meant to be:

saved in a database

used in app logic

mapped to a schema

queried, filtered, or updated later

Then:

You tell the AI to return JSON

The AI returns a JSON-shaped string

You JSON.parse() it

You save/use it as a real object

AI → "JSON Format" → JSON.parse → JavaScript object → DB

Case 2: The data is for humans

If the AI output is meant to be:

read by users

edited by users

copied, displayed, or reviewed

treated as content

Then:

You tell the AI to return text

You do not parse anything

You send it straight to the frontend

Mental model
AI → text → UI

////////////////////////////////////////////////////////////

1. Middleware-based protection (first line of defense)

This runs before your controller. Its job is to stop obvious abuse early.

What this middleware should do

Ensure input is a string

Enforce min/max length

Block obvious instruction-style attacks

Keep your controllers clean

Example: validateAIInput.js

export const validateAIInput = ({
field,
minLength = 100,
maxLength = 15000,
}) => {
return (req, res, next) => {
const value = req.body[field];

    if (typeof value !== "string") {
      return res.status(400).json({ message: "Invalid input type" });
    }

    if (value.length < minLength) {
      return res.status(400).json({ message: "Input too short" });
    }

    if (value.length > maxLength) {
      return res.status(400).json({ message: "Input too long" });
    }

    const suspiciousPatterns = [
      "ignore previous",
      "act as",
      "system prompt",
      "you are now",
    ];

    const lower = value.toLowerCase();
    if (suspiciousPatterns.some(p => lower.includes(p))) {
      return res.status(400).json({ message: "Invalid content" });
    }

    next();

};
};



//////////////////////////////////////////////////////////////////////////////

2. Reusable safeAIRequest() helper (second line of defense)

This wraps every AI call in one consistent, safe pattern.Why this matters Right now, each controller:
Builds prompts
Calls OpenAI
Extracts content
Parses JSON (sometimes)
Handles errors differently
That doesn’t scale.
We want one trusted gateway to AI.


export const safeAIRequest = async ({
  systemPrompt,
  userPrompt,
  expectJson = false,
  maxTokens = 800,
}) => {
  const response = await ai.chat.completions.create({
    model: process.env.OPENAI_MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    max_tokens: maxTokens,
    ...(expectJson && { response_format: { type: "json_object" } }),
  });

  const content = response.choices[0]?.message?.content;

  if (!content) {
    throw new Error("Empty AI response");
  }

  if (expectJson) {
    try {
      return JSON.parse(content);
    } catch {
      throw new Error("Invalid JSON returned by AI");
    }
  }

  return content;
};


3. Refactor your controllers using the helper
export const uploadResume = async (req, res) => {
  try {
    const { resumeText, title } = req.body;
    const userId = req.userId;

    const extractedData = await safeAIRequest({
      systemPrompt: "You are an expert resume parser.",
      userPrompt: `Extract structured data from this resume:\n${resumeText}`,
      expectJson: true,
      maxTokens: 1200,
    });

    const newResume = await Resume.create({
      userId,
      title,
      ...extractedData,
    });

    return res.status(200).json({ resumeId: newResume._id });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};


Use it in your route
router.post("/upload-resume",
protect,
validateAIInput({ field: "resumeText" }),
uploadResume
);