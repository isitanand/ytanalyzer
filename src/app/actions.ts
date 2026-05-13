"use server";

import { nvidiaAI } from "@/lib/ai/nvidia";
import { supabaseAdmin, checkSupabaseConnectivity } from "@/lib/supabase-admin";
import { fetchYouTubeComments, extractVideoId } from "@/lib/youtube";

// ── Types ──
export type IngestionStage = "idle" | "scraping" | "vectorizing" | "saving" | "reasoning" | "synthesizing" | "done" | "error";

export interface IngestionResult {
  success: boolean;
  stage: IngestionStage;
  message: string;
  commentCount?: number;
  themesCount?: number;
  themes?: Array<{ title: string; description: string; demandScore: string; category?: string }>;
  sourceId?: string;
  error?: string;
}

/**
 * Helper: Process items in concurrent batches.
 * e.g. batchConcurrent(items, 10, fn) runs 10 at a time.
 */
async function batchConcurrent<T, R>(
  items: T[],
  batchSize: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map(fn));
    results.push(...batchResults);
  }
  return results;
}

/**
 * Server action: Full YouTube ingestion pipeline.
 * Sequence: Connectivity Check → Scrape → Embed → Insert → Reason → Save themes.
 *
 * Performance targets:
 * - Connectivity check: <4s (fails fast if Supabase is paused)
 * - YouTube scrape: ~1s
 * - Embeddings: 10 concurrent requests = ~2-3s for 50 comments
 * - Theme generation: ~3-4s (dual-batch + synthesis)
 * - DB inserts: ~1s
 * - Total target: <12s
 */
export async function ingestYoutubeData(videoUrl: string): Promise<IngestionResult> {
  const startTime = Date.now();
  
  try {
    // ── 0) Fast fail: Check if Supabase is reachable ──
    const isReachable = await checkSupabaseConnectivity();
    if (!isReachable) {
      return {
        success: false,
        stage: "error",
        message: "Database is unreachable. Your Supabase project may be paused. Please visit supabase.com/dashboard to restore it, then try again."
      };
    }
    console.log(`[Pipeline] Supabase connectivity OK (${Date.now() - startTime}ms)`);

    // ── a) Auth Guard ──
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser();
    if (authError || !user) {
      console.warn("[Auth] No authenticated user found. Using service role for development.");
    }
    const userId = user?.id;

    // ── Extract video ID (throws error if invalid) ──
    const videoId = extractVideoId(videoUrl);

    // ── Helper: Denoise comments ──
    const cleanComment = (text: string) => {
      const cleaned = text.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '');
      return cleaned.trim().length > 5; // drop "nice", "cool", etc.
    };

    // ── b) Scrape: Fetch top 100 comments ──
    console.log(`[Pipeline] Scraping comments for video: ${videoId}`);
    let rawComments;
    try {
      rawComments = await fetchYouTubeComments(videoId, 100);
    } catch (scrapeError) {
      const msg = scrapeError instanceof Error ? scrapeError.message : "Unknown scraping error";
      return { success: false, stage: "error", message: msg };
    }

    if (rawComments.length === 0) {
      return { success: false, stage: "error", message: "No comments found on this video. Try a different URL." };
    }

    const comments = rawComments.filter((c: any) => cleanComment(c.text));
    console.log(`[Pipeline] Scraped ${rawComments.length} comments. Filtered to ${comments.length} high-signal. (${Date.now() - startTime}ms)`);

    // ── Create source record (Idempotent) & Clean State ──
    let sourceId: string | undefined;
    {
      const { data: sourceData, error: sourceError } = await supabaseAdmin
        .from('sources')
        .upsert({
          user_id: userId || null,
          type: 'youtube',
          youtube_video_id: videoId,
          metadata: { videoId, videoUrl, commentCount: comments.length, total_comments_scanned: rawComments.length },
        }, { onConflict: 'youtube_video_id' })
        .select('id')
        .single();

      if (sourceError) {
        console.error("[SUPABASE ERROR] sources upsert failed:", sourceError);
        return { success: false, stage: "error", message: `Database error: ${sourceError.message}. Check if your Supabase project is active.` };
      } else {
        sourceId = sourceData?.id;
        console.log(`[SUPABASE SUCCESS] Source ready: ${sourceId} (${Date.now() - startTime}ms)`);
        // Truncate previous data derived from this source
        if (sourceId) {
          await Promise.all([
            supabaseAdmin.from('content_themes').delete().eq('source_id', sourceId),
            supabaseAdmin.from('audience_inputs').delete().eq('source_id', sourceId),
          ]);
        }
      }
    }

    // ── c) Embed + Reason IN PARALLEL ──
    // Start both embedding and theme generation concurrently since they're independent
    console.log(`[Pipeline] Starting parallel embed + reason phase... (${Date.now() - startTime}ms)`);

    // Embedding task: 10 concurrent requests at a time
    const embeddingTask = batchConcurrent(
      comments,
      10,
      async (c: any) => {
        try {
          const embedding = await nvidiaAI.generateEmbedding(c.text);
          return {
            raw_text: c.text,
            author_handle: c.authorHandle,
            embedding: `[${embedding.join(',')}]`,
            source_id: sourceId || null,
            user_id: userId || null
          };
        } catch (e) {
          console.warn(`[Pipeline] Skipping comment due to embedding error.`);
          return null;
        }
      }
    );

    // Theme generation task (runs concurrently with embeddings)
    const significantQuestions = comments.map((c: any) => ({
      text: c.text,
      significance: (c.likeCount || 0) + (c.replyCount || 0) * 2
    }));

    const midPoint = Math.ceil(significantQuestions.length / 2);
    const batchA = significantQuestions.slice(0, midPoint);
    const batchB = significantQuestions.slice(midPoint);

    const themeTask = (async () => {
      try {
        const [themesA, themesB] = await Promise.all([
          batchA.length > 0 ? nvidiaAI.generateThemes(batchA) : Promise.resolve([]),
          batchB.length > 0 ? nvidiaAI.generateThemes(batchB) : Promise.resolve([])
        ]);

        const combinedThemes = [...themesA, ...themesB];
        console.log(`[Pipeline] Synthesizing ${combinedThemes.length} partial themes...`);
        return await nvidiaAI.synthesizeThemes(combinedThemes);
      } catch (reasonError) {
        const msg = reasonError instanceof Error ? reasonError.message : "Reasoning failed";
        console.error("[Pipeline] Theme generation error:", msg);
        return [{ title: "Processing Error", description: msg, demandScore: "Low", category: "Error" }];
      }
    })();

    // Wait for BOTH in parallel
    const [embeddingResults, themes] = await Promise.all([embeddingTask, themeTask]);
    const embeddedComments = embeddingResults.filter(Boolean);

    console.log(`[Pipeline] Parallel phase done: ${embeddedComments.length} vectors, ${themes.length} themes. (${Date.now() - startTime}ms)`);

    // ── d) Insert vectors + themes IN PARALLEL ──
    const scoreMap: Record<string, number> = { "High": 90, "Medium": 50, "Low": 20 };

    const insertVectorsTask = embeddedComments.length > 0
      ? supabaseAdmin.from('audience_inputs').insert(embeddedComments, { count: 'estimated' })
      : Promise.resolve({ error: null });

    const themesToInsert = themes.map(theme => ({
      user_id: userId || null,
      source_id: sourceId || null,
      title: theme.title,
      description: theme.description,
      category: theme.category || "General",
      demand_score: scoreMap[theme.demandScore] ?? 50,
    }));

    const insertThemesTask = themesToInsert.length > 0
      ? supabaseAdmin.from('content_themes').insert(themesToInsert).select()
      : Promise.resolve({ data: [], error: null });

    const [vectorResult, themeResult] = await Promise.all([insertVectorsTask, insertThemesTask]);

    if (vectorResult.error) {
      console.error("[SUPABASE ERROR] audience_inputs insert failed:", vectorResult.error);
    } else {
      console.log(`[SUPABASE SUCCESS] Inserted ${embeddedComments.length} vectors.`);
    }

    if (themeResult.error) {
      console.error("[SUPABASE ERROR] content_themes insert failed:", themeResult.error);
    } else {
      console.log(`[SUPABASE SUCCESS] Inserted ${themes.length} themes.`);
    }

    const totalMs = Date.now() - startTime;
    console.log(`[Pipeline] ✅ Complete in ${totalMs}ms. ${embeddedComments.length} vectors, ${themes.length} themes.`);
    
    return {
      success: true,
      stage: "done",
      message: `Ingested ${embeddedComments.length} comments into ${themes.length} themes in ${(totalMs / 1000).toFixed(1)}s.`,
      commentCount: embeddedComments.length,
      themesCount: themes.length,
      themes,
      sourceId,
    };

  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown pipeline error";
    // Detect abort/timeout errors
    if (msg.includes('aborted') || msg.includes('fetch failed') || msg.includes('ENOTFOUND')) {
      return {
        success: false,
        stage: "error",
        message: "Database connection timed out. Your Supabase project may be paused. Visit supabase.com/dashboard to restore it."
      };
    }
    console.error("[Pipeline] Fatal error:", msg);
    return { success: false, stage: "error", message: msg, error: msg };
  }
}

/**
 * Server action: Batch Data Ingestion (CSV / File).
 */
export async function ingestBatchData(segments: string[], sourceName: string): Promise<IngestionResult> {
  try {
    // Fast fail connectivity check
    const isReachable = await checkSupabaseConnectivity();
    if (!isReachable) {
      return { success: false, stage: "error", message: "Database is unreachable. Your Supabase project may be paused." };
    }

    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser();
    const userId = user?.id;

    if (!segments || segments.length === 0) {
      return { success: false, stage: "error", message: "No text segments provided." };
    }

    console.log(`[Batch Pipeline] Processing ${segments.length} segments from ${sourceName}`);

    // Create source
    let sourceId: string | undefined;
    if (userId) {
      const { data: sourceData } = await supabaseAdmin
        .from('sources')
        .insert({
          user_id: userId,
          type: 'file',
          metadata: { filename: sourceName, segmentCount: segments.length },
        })
        .select('id')
        .single();
      sourceId = sourceData?.id;
    }

    // Embeddings — 10 concurrent
    console.log(`[Batch Pipeline] Vectorizing...`);
    const embeddedComments = (await batchConcurrent(
      segments,
      10,
      async (text) => {
        try {
          const embedding = await nvidiaAI.generateEmbedding(text);
          return {
            raw_text: text,
            author_handle: 'imported_user',
            embedding: `[${embedding.join(',')}]`,
            ...(sourceId ? { source_id: sourceId } : {}),
          };
        } catch {
          return null;
        }
      }
    )).filter(Boolean);

    // Insert inputs
    if (embeddedComments.length > 0 && sourceId) {
       await supabaseAdmin.from('audience_inputs').insert(embeddedComments);
    }

    // Themes
    console.log(`[Batch Pipeline] Clustering...`);
    let themes;
    try {
      themes = await nvidiaAI.generateThemes(segments.slice(0, 50).map(s => ({ text: s, significance: 50 }))); // limit 50 for prompt size
    } catch {
      themes = [{ title: "Imported Batch", description: "Clustered from batch import.", demandScore: "Medium", category: "Batch" }];
    }

    if (userId && themes.length > 0) {
      const themeRecords = themes.map(theme => ({
        user_id: userId,
        title: theme.title,
        description: theme.description,
        demand_score: theme.demandScore,
      }));
      await supabaseAdmin.from('content_themes').insert(themeRecords);
    }

    return {
      success: true,
      stage: "done",
      message: `Batch complete: ${embeddedComments.length} segments, ${themes.length} themes.`,
      commentCount: embeddedComments.length,
      themesCount: themes.length,
      themes,
    };
  } catch (error) {
    return { success: false, stage: "error", message: error instanceof Error ? error.message : "Error" };
  }
}

/**
 * Server action: Upsert Calendar Event
 */
export async function upsertCalendarEvent(event: {
  id?: string;
  themeId: string;
  title: string;
  description: string;
  scheduledDate: string;
  status: string; // 'Draft', 'Scheduled', 'Published'
}) {
  try {
    const { data: { user } } = await supabaseAdmin.auth.getUser();
    if (!user) throw new Error("Auth required");

    const payload = {
      theme_id: event.themeId,
      title: event.title,
      description: event.description,
      scheduled_date: event.scheduledDate,
      status: event.status,
    };

    if (event.id) {
      // Update
      const { data, error } = await supabaseAdmin
        .from('content_schedule')
        .update(payload)
        .eq('id', event.id)
        .select()
        .single();
      if (error) throw error;
      return { success: true, data };
    } else {
      // Insert
      const { data, error } = await supabaseAdmin
        .from('content_schedule')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return { success: true, data };
    }
  } catch (err) {
    console.error("[Schedule] Error:", err);
    return { success: false, error: err instanceof Error ? err.message : 'Upsert failed' };
  }
}

/**
 * Server action: Get Detailed Insight Report (RAG)
 * Fetches target theme, embeds it, queries vector matches, and invokes LLM.
 */
export async function getDetailedInsightReport(themeId: string, sourceId: string) {
  try {
    // 1. Fetch exactly the theme we are targeting
    const { data: themeData, error: themeError } = await supabaseAdmin
      .from('content_themes')
      .select('title, description')
      .eq('id', themeId)
      .eq('source_id', sourceId)
      .single();

    if (themeError || !themeData) throw new Error("Theme not found securely tied to source.");

    // 2. We embed the theme title + description as search query
    const queryStr = `${themeData.title}: ${themeData.description}`;
    const query_embedding = await nvidiaAI.generateEmbedding(queryStr);
    
    // 3. Request matched arrays mapped exactly strictly from RPC query
    // Note: ensure the match_audience_inputs RPC method correctly maps 'raw_text' as 'content' inside postgres
    const { data: matchedComments, error: rpcError } = await supabaseAdmin.rpc(
      'match_audience_inputs',
      {
        query_embedding: `[${query_embedding.join(',')}]`,
        match_threshold: 0.1, // Adjust appropriately to ensure volume
        match_count: 20,
        target_source_id: sourceId
      }
    );

    if (rpcError) {
      console.error("[RPC Error]:", rpcError);
      throw new Error(`Failed to match vectors: ${rpcError.message}`);
    }

    const comments = (matchedComments || []).map((c: any) => c.content || c.raw_text);

    // 4. Fallback safeguard ensuring we process even when arrays mismatch
    if (comments.length === 0) {
      return {
        success: true,
        report: {
          emotionalTrigger: "There are no direct comments mapped closely enough via similarities.",
          blueprints: [],
          verbatims: []
        },
        comments
      };
    }

    // 5. Connect RAG payload over NIM backend
    console.log(`[RAG] Generating report over ${comments.length} localized theme vectors.`);
    const report = await nvidiaAI.generateDetailedReport(themeData.title, comments);

    return {
      success: true,
      report,
      comments
    };

  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error in detail fetch";
    console.error("[Backend Error] getDetailedInsightReport:", msg);
    return { success: false, error: msg };
  }
}
