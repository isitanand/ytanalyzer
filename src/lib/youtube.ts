/**
 * YouTube Data API v3 — comment scraper.
 * Fetches top-level comments from a YouTube video.
 */

interface YouTubeComment {
  text: string;
  authorHandle: string;
  likeCount: number;
  replyCount: number;
}

/**
 * Extracts a YouTube video ID from a URL string.
 */
export function extractVideoId(url: string): string {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  let finalId: string | null = null;
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      finalId = match[1];
      break;
    }
  }
  // If it's already just an ID string
  if (!finalId && /^[a-zA-Z0-9_-]{11}$/.test(url.trim())) {
    finalId = url.trim();
  }

  if (!finalId) {
    throw new Error("Invalid YouTube URL format.");
  }

  console.log(`[SCRAPER DEBUG] Final Extracted ID: ${finalId}`);
  return finalId;
}

/**
 * Fetches up to `maxResults` top-level comments for a given YouTube video.
 */
export async function fetchYouTubeComments(
  videoId: string,
  maxResults: number = 100
): Promise<YouTubeComment[]> {
  console.log(`[youtube.ts] Extracting Video ID: ${videoId}`);
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) throw new Error("YOUTUBE_API_KEY is not set");

  const url = new URL('https://www.googleapis.com/youtube/v3/commentThreads');
  url.searchParams.set('part', 'snippet');
  url.searchParams.set('videoId', videoId);
  url.searchParams.set('maxResults', String(Math.min(maxResults, 100)));
  url.searchParams.set('order', 'relevance');
  url.searchParams.set('textFormat', 'plainText');
  url.searchParams.set('key', apiKey);

  let response: Response;
  try {
    response = await fetch(url.toString());
  } catch (err) {
    throw new Error(`Network failure: ${err}`);
  }

  if (!response.ok) {
    if (response.status === 403) throw new Error("API Key Error: Ensure YouTube Data API v3 is enabled.");
    if (response.status === 404) throw new Error("Video not found.");
    const body = await response.text();
    if (body.includes("commentsDisabled")) {
      throw new Error("Comments are disabled for this video.");
    }
    throw new Error(`YouTube API error (${response.status}): ${body}`);
  }

  const data = await response.json();
  const rawItems = data.items;
  
  console.log(`[SCRAPER DEBUG] Raw API Response Length: ${rawItems?.length || 0}`);

  if (!rawItems || rawItems.length === 0) {
    throw new Error("This video has 0 comments or they are disabled.");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const items = rawItems.map((item: any) => ({
    text: item.snippet?.topLevelComment?.snippet?.textDisplay || '',
    authorHandle: item.snippet?.topLevelComment?.snippet?.authorDisplayName || 'anonymous',
    likeCount: item.snippet?.topLevelComment?.snippet?.likeCount || 0,
    replyCount: item.snippet?.totalReplyCount || 0,
  }));

  console.log(`[youtube.ts] Scraped ${items.length} comments.`);
  return items;
}
