import { ChatOpenAI } from '@langchain/openai';

/**
 * Singleton service for NVIDIA NIM AI APIs using OpenAI compatible endpoints.
 * DUAL-KEY architecture:
 * - Embeddings: nvidia/nv-embedqa-e5-v5 (1024-dim) via NVIDIA_EMBEDDING_KEY
 *   → Uses raw fetch with input_type: "passage" (required for asymmetric models)
 * - Reasoning:  meta/llama-3.1-8b-instruct via NVIDIA_REASONING_KEY
 */

const NVIDIA_BASE_URL = 'https://integrate.api.nvidia.com/v1';

export class NvidiaAIService {
  private static instance: NvidiaAIService;
  private chatModel: ChatOpenAI;
  private embeddingApiKey: string;

  private constructor() {
    // ── Reasoning model (Llama 3.1 8B — meta/ prefix) ──
    this.chatModel = new ChatOpenAI({
      apiKey: process.env.NVIDIA_REASONING_KEY || 'mock-reasoning-key',
      modelName: 'meta/llama-3.1-8b-instruct',
      configuration: { baseURL: NVIDIA_BASE_URL },
    });

    // ── Embedding API key (used in raw fetch) ──
    this.embeddingApiKey = process.env.NVIDIA_EMBEDDING_KEY || 'mock-embedding-key';
  }

  public static getInstance(): NvidiaAIService {
    if (!NvidiaAIService.instance) {
      NvidiaAIService.instance = new NvidiaAIService();
    }
    return NvidiaAIService.instance;
  }

  /**
   * Generates a 1024-dim embedding for the given text using nv-embedqa-e5-v5.
   * Uses raw fetch to include the mandatory input_type: "passage" parameter.
   */
  public async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await fetch(`${NVIDIA_BASE_URL}/embeddings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.embeddingApiKey}`,
        },
        body: JSON.stringify({
          model: 'nvidia/nv-embedqa-e5-v5',
          input: [text],
          input_type: 'passage',
          encoding_format: 'float',
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error(`[NVIDIA ERROR] Status: ${response.status} | Body: ${errorBody}`);
        throw new Error(`NVIDIA Embedding API error (${response.status}): ${errorBody}`);
      }

      const data = await response.json();
      const embedding: number[] = data.data?.[0]?.embedding || [];

      // Strict 1024-dim enforcement
      if (embedding.length !== 1024) {
        console.warn(`[NVIDIA] Expected 1024-dim, got ${embedding.length}-dim. Truncating/padding.`);
        return embedding.slice(0, 1024).concat(
          Array.from({ length: Math.max(0, 1024 - embedding.length) }, () => 0)
        );
      }
      return embedding;
    } catch (error: any) {
      console.error(`[NVIDIA ERROR] Status: ${error.status ?? 'unknown'} | Message: ${error.message}`);
      throw error;
    }
  }

  /**
   * Clusters questions into themes via Llama 3.1 8B.
   * Mandates "category" (e.g., Tech, Life, Business) and brief descriptions.
   */
  public async generateThemes(questions: Array<{text: string, significance: number}>): Promise<Array<{title: string, description: string, demandScore: string, category: string}>> {
    const prompt = `You are an Audience Analyst. DO NOT use generic software terms (like "Error Handling", "Data Integrity", etc.). You must summarize the SPECIFIC video comments provided. If the video is about a prank, the themes must be about the prank. If it is a review, themes must be about the product features mentioned. Be extremely specific.
Task: Analyze audience comments/questions into themes.
Constraint: Respond STRICTLY with ONLY a JSON array of up to 3 themes. If fewer than 3 distinct themes exist, return fewer. Each 'description' must be concrete and under 2 sentences. No conversational filler. No preamble.
Include fields: "title" (specific, not generic), "description", "category" (1 word), and "demandScore" (High/Medium/Low).
Weight the importance of a theme based on the aggregate 'Likes' and 'Replies' (Significance) of the comments mentioning it. A high-engagement comment represents a massive audience segment.

Comments (format: Text [Significance]):
${questions.map((q, i) => `${i + 1}. ${q.text} [Significance: ${q.significance}]`).join('\n')}`;

    try {
      const response = await this.chatModel.invoke(prompt);
      const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
      const cleaned = content.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (err) {
      console.error('[NVIDIA] Theme generation failed:', err);
      return [];
    }
  }

  /**
   * Synthesizes multiple sets of themes into a final top 5 list.
   */
  public async synthesizeThemes(themes: Array<{title: string, description: string, demandScore: string, category: string}>): Promise<Array<{title: string, description: string, demandScore: string, category: string}>> {
    const prompt = `You are an Audience Analyst. Maintain absolute specificity based on the provided inputs. DO NOT use generic software terms. 
Task: Synthesize and deduplicate the following themes into a final, polished Top 5 list that accurately reflects the SPECIFIC topic of the comments.
Constraint: STRICTLY return ONLY a JSON array of up to 5 themes. No intro, no preamble. Just merge these input themes into the best 5. Use the provided weighted scores. Each 'description' must be under 2 sentences. No conversational filler.
Include fields: "title", "description", "category" (1 word), and "demandScore" (High/Medium/Low).

Input Themes:
${themes.map((t, i) => `${i + 1}. ${t.title} (${t.demandScore}) - ${t.description} [Category: ${t.category}]`).join('\n')}`;

    try {
      const response = await this.chatModel.invoke(prompt, { max_tokens: 250 } as any);
      const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
      const cleaned = content.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (err) {
      console.error('[NVIDIA] Theme synthesis failed:', err);
      // Fallback: just return top 5 from input
      return themes.slice(0, 5);
    }
  }

  /**
   * Generates a detailed structural Architectural Content report constrained explicitly upon
   * provided verified Top 20 clustered comments.
   */
  public async generateDetailedReport(themeTitle: string, comments: string[]): Promise<{ emotionalTrigger: string, blueprints: string[], verbatims: string[] }> {
    const prompt = `You are a Master Content Architect. You have precisely one task:
Based on the following 20 audience comments mathematically mapped to the theme "${themeTitle}", generate a 'Content Architect Report'.

Output format constraints:
You must return ONLY a pure JSON object adhering strictly to the following schema. Do NOT include markdown code blocks. Do NOT include preamble.

{
  "emotionalTrigger": "string (Why specifically is demand high citing themes?)",
  "blueprints": [
    "string (Idea 1: Short Script format/hook)",
    "string (Idea 2: YouTube Title & Hook style)",
    "string (Idea 3: Blog Post outline)"
  ],
  "verbatims": [
    "string (Direct quote 1 from context)",
    "string (Direct quote 2 from context)",
    "string (Direct quote 3 from context)"
  ]
}

Knowledge Base (Raw Context Constraints):
${comments.map((c, i) => `${i + 1}. "${c}"`).join('\n')}`;

    try {
      const response = await this.chatModel.invoke([{ role: 'user', content: prompt }]);
      const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
      const cleaned = content.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (err) {
      console.error('[NVIDIA] Detailed Report Generation failed:', err);
      return { 
        emotionalTrigger: "Failed to parse emotional trigger from provided context.", 
        blueprints: [], 
        verbatims: [] 
      };
    }
  }
}

export const nvidiaAI = NvidiaAIService.getInstance();
