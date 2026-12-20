const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_BASE64_LENGTH = Math.ceil(MAX_IMAGE_BYTES / 3) * 4;
const MAX_MEDICINES = 30;
const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);
const mealTimingValues = new Set(["before_food", "after_food", "with_food", "not_specified"]);

const responseSchema = {
  type: "OBJECT",
  properties: {
    medicines: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          shorthand: { type: "STRING" },
          plainEnglish: { type: "STRING" },
          morning: { type: "BOOLEAN" },
          afternoon: { type: "BOOLEAN" },
          night: { type: "BOOLEAN" },
          mealTiming: {
            type: "STRING",
            enum: ["before_food", "after_food", "with_food", "not_specified"],
          },
        },
        required: ["name", "shorthand", "plainEnglish", "morning", "afternoon", "night", "mealTiming"],
      },
    },
  },
  required: ["medicines"],
};

function respond(res, status, payload) {
  return res.status(status).json(payload);
}

function parseRequestBody(body) {
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return null;
    }
  }
  return body && typeof body === "object" && !Array.isArray(body) ? body : null;
}

function normalizeMedicines(payload) {
  if (!payload || !Array.isArray(payload.medicines) || payload.medicines.length === 0 || payload.medicines.length > MAX_MEDICINES) {
    throw new Error("The model returned an invalid medicine list.");
  }

  return payload.medicines.map((medicine) => {
    if (!medicine || typeof medicine !== "object") {
      throw new Error("The model returned an invalid medicine entry.");
    }

    const name = typeof medicine.name === "string" ? medicine.name.trim() : "";
    const plainEnglish = typeof medicine.plainEnglish === "string" ? medicine.plainEnglish.trim() : "";
    const shorthand = typeof medicine.shorthand === "string" ? medicine.shorthand.trim() : "";
    if (!name || !plainEnglish || name.length > 200 || plainEnglish.length > 1200 || shorthand.length > 300) {
      throw new Error("The model returned an incomplete medicine entry.");
    }

    return {
      name,
      shorthand,
      plainEnglish,
      morning: medicine.morning === true,
      afternoon: medicine.afternoon === true,
      night: medicine.night === true,
      mealTiming: mealTimingValues.has(medicine.mealTiming) ? medicine.mealTiming : "not_specified",
    };
  });
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return respond(res, 405, { error: "Method not allowed." });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your_key_here") {
    return respond(res, 500, { error: "GEMINI_API_KEY is missing from the environment." });
  }

  const body = parseRequestBody(req.body);
  if (!body) {
    return respond(res, 400, { error: "Request body must be valid JSON." });
  }

  const imageBase64 = typeof body.imageBase64 === "string" ? body.imageBase64 : "";
  const mimeType = typeof body.mimeType === "string" ? body.mimeType.toLowerCase() : "";
  if (!allowedMimeTypes.has(mimeType)) {
    return respond(res, 415, { error: "Use a JPEG, PNG, WebP, HEIC, or HEIF image." });
  }
  if (
    !imageBase64 ||
    imageBase64.length > MAX_BASE64_LENGTH ||
    imageBase64.length % 4 !== 0 ||
    !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(imageBase64)
  ) {
    return respond(res, 400, { error: "The image data is missing or invalid." });
  }

  const imageBytes = Buffer.from(imageBase64, "base64");
  if (imageBytes.length === 0 || imageBytes.length > MAX_IMAGE_BYTES || imageBytes.toString("base64") !== imageBase64) {
    return respond(res, 400, { error: "The image must be smaller than 3 MB and use valid base64 data." });
  }

  const prompt = [
    "Read this prescription image and extract each medicine that is legible.",
    "Return only JSON matching the supplied schema. Do not provide diagnosis or medical advice.",
    "Translate only these shorthand terms: OD means once daily, BD twice daily, TDS three times daily, AC before meals, PC after meals, and SOS only when needed.",
    "For timing, map OD to Morning, BD to Morning and Night, and TDS to Morning, Afternoon, and Night. Use a timing only when supported by the written instruction; do not infer an unstated dose, duration, meal relation, or time.",
    "Set mealTiming to before_food for AC, after_food for PC, with_food only if explicitly written, otherwise not_specified. For SOS, explain that it is only when needed and do not assign a routine time.",
    "If text is unclear, say so in plainEnglish and do not guess. Use plainEnglish to explain the legible direction in simple words.",
  ].join(" ");

  let upstreamResponse;
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
    upstreamResponse = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: imageBase64 } },
          ],
        }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema,
        },
      }),
    });
  } catch (error) {
    return respond(res, 502, { error: error.message });
  }

  let upstreamResult;
  try {
    upstreamResult = await upstreamResponse.json();
  } catch (error) {
    return respond(res, 502, { error: error.message });
  }

  if (!upstreamResult || typeof upstreamResult !== "object") {
    return respond(res, 502, { error: "Gemini returned an invalid response." });
  }
  if (upstreamResult.error) {
    const errorMessage = typeof upstreamResult.error.message === "string"
      ? upstreamResult.error.message
      : `Gemini API returned HTTP ${upstreamResponse.status}.`;
    return respond(res, upstreamResponse.ok ? 502 : upstreamResponse.status, { error: errorMessage });
  }
  if (!upstreamResponse.ok) {
    return respond(res, upstreamResponse.status, { error: `Gemini API returned HTTP ${upstreamResponse.status}.` });
  }

  const responseText = upstreamResult.candidates?.[0]?.content?.parts
    ?.map((part) => typeof part.text === "string" ? part.text : "")
    .join("")
    .trim();
  if (!responseText) {
    return respond(res, 502, { error: "Gemini returned no text for this image." });
  }

  try {
    const parsed = JSON.parse(responseText.replace(/^```(?:json)?\s*|\s*```$/g, ""));
    return respond(res, 200, { medicines: normalizeMedicines(parsed) });
  } catch (error) {
    return respond(res, 502, { error: error.message });
  }
};
