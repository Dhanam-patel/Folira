export async function callGemini(
  apiKey: string,
  model: string,
  prompt: string,
  systemInstruction?: string,
): Promise<string> {
  if (!apiKey || !model) {
    throw new Error("Gemini API key and model are required");
  }

  // Use the new v1beta interactions API endpoint
  const url = "https://generativelanguage.googleapis.com/v1beta/interactions";

  const body = {
    model: model,
    input: prompt,
    ...(systemInstruction ? { system_instruction: systemInstruction } : {}),
  };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      let errorMessage = `Gemini API error: ${res.status}`;
      let errorCode = "";
      try {
        const err = await res.json();
        errorMessage = err?.error?.message || errorMessage;
        errorCode = err?.error?.status || "";
      } catch {
        // ignore JSON parse errors
      }
      // Include helpful context for common errors
      if (
        res.status === 404 ||
        errorMessage.includes("not found") ||
        errorMessage.includes("NOT_FOUND")
      ) {
        throw new Error(
          `Model "${model}" not found. Check the model name at https://ai.google.dev/gemini-api/docs/models`,
        );
      }
      if (res.status === 400 && errorMessage.includes("API_KEY")) {
        throw new Error(
          "Invalid API key. Get a new key at https://aistudio.google.com/apikey",
        );
      }
      if (errorCode === "INVALID_ARGUMENT") {
        throw new Error(
          `Invalid model name "${model}". Verify at https://ai.google.dev/gemini-api/docs/models`,
        );
      }
      throw new Error(errorMessage);
    }

    const data = await res.json();

    // Extract text from the "model_output" step in the interactions response
    const modelOutputStep = data?.steps?.find(
      (step: any) => step.type === "model_output"
    );
    const text = modelOutputStep?.content
      ?.map((part: any) => part.text)
      .join("") || "";

    if (!text) {
      console.error("Gemini response:", JSON.stringify(data, null, 2));
      throw new Error("Empty response from Gemini");
    }

    return text;
  } catch (e) {
    if (e instanceof Error) {
      throw e;
    }
    throw new Error("Failed to call Gemini API");
  }
}

export async function validateGeminiKey(
  apiKey: string,
  model: string,
): Promise<{ valid: boolean; error?: string }> {
  try {
    const result = await callGemini(
      apiKey,
      model,
      'Respond with just the word "ok".',
    );
    return { valid: result.toLowerCase().includes("ok") || result.length > 0 };
  } catch (e) {
    const errorMsg = e instanceof Error ? e.message : "Validation failed";
    console.error("Gemini validation failed:", errorMsg);
    return { valid: false, error: errorMsg };
  }
}
