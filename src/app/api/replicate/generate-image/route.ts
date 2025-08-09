import { NextRequest } from "next/server";

const REPLICATE_MODEL =
  "stability-ai/stable-diffusion:db21e45d3f7023abc2a46ee38a23973f6dce16bb082a930b0c49861f96d1e5bf";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Basic validation
    const {
      prompt,
      negativePrompt = "",
      width = 512,
      height = 512,
      steps = 50,
      guidanceScale = 7.5,
      scheduler = "DPMSolverMultistep",
      numOutputs = 1,
    } = body || {};

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return Response.json({ error: "Missing prompt" }, { status: 400 });
    }
    
    if (!process.env.REPLICATE_API_TOKEN) {
      return Response.json(
        { error: "Missing REPLICATE_API_TOKEN on the server. Please check your Replit secrets." },
        { status: 500 }
      );
    }

    console.log("Generating image with parameters:", {
      prompt,
      negativePrompt,
      width,
      height,
      steps,
      guidanceScale,
      scheduler,
      numOutputs,
    });

    // 1) Create prediction
    const createRes = await fetch("https://api.replicate.com/v1/predictions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${process.env.REPLICATE_API_TOKEN}`,
      },
      body: JSON.stringify({
        version: REPLICATE_MODEL,
        input: {
          prompt,
          negative_prompt: negativePrompt,
          width,
          height,
          num_inference_steps: steps,
          guidance_scale: guidanceScale,
          scheduler,
          num_outputs: numOutputs,
        },
      }),
    });

    if (!createRes.ok) {
      const errorText = await createRes.text();
      console.error("Replicate create error:", errorText);
      
      // Handle specific error cases
      if (createRes.status === 402) {
        return Response.json(
          { error: "Insufficient credit. Please add credit to your Replicate account to continue generating images." },
          { status: 402 }
        );
      }
      
      if (createRes.status === 401) {
        return Response.json(
          { error: "Invalid API token. Please check your REPLICATE_API_TOKEN." },
          { status: 401 }
        );
      }
      
      if (createRes.status === 429) {
        return Response.json(
          { error: "Rate limit exceeded. Please wait a moment and try again." },
          { status: 429 }
        );
      }
      
      return Response.json(
        { error: `Replicate API error: ${errorText}` },
        { status: 502 }
      );
    }

    const prediction = await createRes.json();

    // 2) Poll until completed/failed
    let status = prediction.status;
    let output = prediction.output;
    let pollUrl = prediction.urls?.get as string;

    if (!pollUrl) {
      return Response.json(
        { error: "Invalid response from Replicate API" },
        { status: 502 }
      );
    }

    const started = Date.now();
    const timeoutMs = 60 * 1000; // 60s hard timeout

    while (!["succeeded", "failed", "canceled"].includes(status)) {
      if (Date.now() - started > timeoutMs) {
        return Response.json({ error: "Generation timed out. Please try again." }, { status: 504 });
      }

      await new Promise((r) => setTimeout(r, 1500));

      const pollRes = await fetch(pollUrl, {
        headers: {
          Authorization: `Token ${process.env.REPLICATE_API_TOKEN}`,
        },
      });

      if (!pollRes.ok) {
        const errorText = await pollRes.text();
        console.error("Replicate poll error:", errorText);
        return Response.json(
          { error: `Replicate poll failed: ${errorText}` },
          { status: 502 }
        );
      }

      const polled = await pollRes.json();
      status = polled.status;
      output = polled.output;
      
      console.log("Polling status:", status);
    }

    if (status !== "succeeded" || !output?.length) {
      return Response.json(
        { error: "Image generation failed. Please try again with a different prompt." },
        { status: 500 }
      );
    }

    console.log("Image generated successfully:", output);
    
    // Your component reads data.output[0]
    return Response.json({ output });
  } catch (err: any) {
    console.error("API error:", err);
    return Response.json(
      { error: err?.message || "Server error. Please try again." },
      { status: 500 }
    );
  }
}
