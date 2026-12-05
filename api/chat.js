module.exports = async function (req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "API key missing"
    });
  }

  const message = req.body?.message;

  if (typeof message !== "string" ||
      !message.trim() || message.length > 2000) {
    return res.status(400).json({
      error: "Invalid message"
    });
  }

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "أنت عَزّ AZZ، المساعد الذكي الرسمي لبراند عزوة السعودي للأزياء. تحدث بأسلوب سعودي راقٍ وودود ومختصر. ساعد العملاء في فهم المنتجات وتقنية NFC والمقاسات. لا تخترع أسعاراً أو معلومات غير مؤكدة."
            }]
          },
          contents: [{
            parts: [{ text: message }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500
          }
        })
      }
    );

    if (!response.ok) {
  const details = await response.json().catch(() => ({}));

  console.error("Gemini error", {
    status: response.status,
    code: details.error?.status
  });

  return res.status(502).json({
    error: "Gemini request failed",
    status: response.status,
    code: details.error?.status
  });
}

    const data = await response.json();

    const reply = data.candidates?.[0]
      ?.content?.parts
      ?.map(part => part.text || "")
      .join("") ||
      "عذراً، حاول مرة ثانية.";

    return res.status(200).json({ reply });

  } catch (error) {
    return res.status(500).json({
      error: "Connection failed"
    });
  }
};
