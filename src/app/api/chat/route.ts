import { NextResponse } from 'next/server';
import { nvidiaAI } from '@/lib/ai/nvidia';

export async function POST(req: Request) {
  try {
    const { messages, context } = await req.json();

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: "Messages are required" }, { status: 400 });
    }

    const latestMessage = messages[messages.length - 1].content;
    const priorContext = messages.slice(0, -1).map((m: any) => `${m.role}: ${m.content}`).join("\n");

    const systemPrompt = `You are an Audience Analyst Assistant. 
You are answering questions based ONLY on the following audience context and verbatims. 
Do not invent anything. If you don't know, say you don't know based on the provided data.

Audience Context / Verbatims:
${context ? context.join('\n') : "No specific context provided."}`;

    // Invoke Llama through Nvidia API
    const fullPrompt = `${systemPrompt}\n\nChat History:\n${priorContext}\n\nUser: ${latestMessage}\nAssistant:`;

    const response = await nvidiaAI['chatModel'].invoke([{ role: 'system', content: systemPrompt }, ...messages]);
    const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);

    return NextResponse.json({ reply: content });
  } catch (error) {
    console.error("[Chat API Error]:", error);
    return NextResponse.json({ error: "Failed to generate chat response" }, { status: 500 });
  }
}
