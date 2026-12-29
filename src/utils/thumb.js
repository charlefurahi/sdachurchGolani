import { resolveMedia } from '@/services/api'

export function youtubeId(url) {
  return url?.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|live|shorts)\/)([\w-]{11})/)?.[1] || null
}

// Uploaded thumbnail first, otherwise the picture YouTube makes for the video link.
export function sermonThumb(sermon) {
  const own = sermon?.thumbnail_url || sermon?.thumbnail
  if (own) return resolveMedia(own)
  const id = youtubeId(sermon?.video_url || sermon?.youtube_url)
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null
}

// If an uploaded picture is missing (for example lost from Render's disk), use YouTube's.
export function thumbFallback(event, sermon) {
  const id = youtubeId(sermon?.video_url || sermon?.youtube_url)
  const fallback = id && `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
  if (fallback && event.target.src !== fallback) event.target.src = fallback
}
