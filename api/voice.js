module.exports = async function (req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!apiKey) {
    return res.status(500).json({
      error: "ElevenLabs API key missing"
    });
  }

  const text = req.body?.text;

  if (
    typeof text !== "string" ||
    !text.trim() ||
    text.length > 500
  ) {
    return res.status(400).json({
      error: "Invalid text"
    });
  }

  try {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          "Accept": "audio/mpeg"
        },
        body: JSON.stringify({
          text: text.trim(),
model_id: "eleven_multilingual_v2",          voice_settings: {
            stability: 0.5
          }
        })
      }
    );

   if (!response.ok) {
  const details = await response.json().catch(() => ({}));

  console.error("ElevenLabs error:", response.status, details.detail);

  return res.status(502).json({
    error: "Voice generation failed",
    status: response.status,
    code: details.detail?.status || "unknown"
  });
}

    const audio = Buffer.from(
      await response.arrayBuffer()
    );

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "no-store");

    return res.status(200).send(audio);

  } catch (error) {
    console.error("AZZ voice error", error.name);

    return res.status(500).json({
      error: "Voice connection failed"
    });
  }
};
