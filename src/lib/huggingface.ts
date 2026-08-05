async function query(apiKey: string, data: any) {
  const response = await fetch(
    "https://router.huggingface.co/v1/chat/completions",
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      method: "POST",
      body: JSON.stringify(data),
    },
  );
  const result = await response.json();
  return result;
}

export async function callHuggingFace(
  apiKey: string,
  model: string,
  prompt: string,
): Promise<string> {
  if (!apiKey || !model) {
    throw new Error("HuggingFace API key and model are required");
  }

  try {
    const data = await query(apiKey, {
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      model: `${model}:fastest`,
      parameters: {
        max_new_tokens: 2048,
        temperature: 0.3,
        return_full_text: false,
        do_sample: true,
      },
    });

    let text = "";

    if (data.choices) {
      const lastChoice = data.choices[data.choices.length-1]
      text = lastChoice.message.content
    }
    if (data.error) {
      throw new Error(data.error)
    }

    return text;
  } catch (e) {
    if (e instanceof Error) {
      throw e;
    }
    throw new Error("Failed to call HuggingFace API");
  }
}

export async function validateHuggingFaceKey(
  apiKey: string,
  model: string,
): Promise<{ valid: boolean; error?: string }> {
  try {
    const result = await callHuggingFace(
      apiKey,
      model,
      'Respond with just the word "ok".',
    );
    return { valid: result.toLowerCase().includes("ok") || result.length > 0 };
  } catch (e) {
    const errorMsg = e instanceof Error ? e.message : "Validation failed";
    console.error("HuggingFace validation failed:", errorMsg);
    return { valid: false, error: errorMsg };
  }
}
