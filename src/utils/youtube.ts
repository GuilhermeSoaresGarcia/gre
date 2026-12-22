export function extractYouTubeVideoId(url: string): string | null {
  if (!url || typeof url !== 'string') return null
  const trimmed = url.trim()
  
  // Regex patterns for youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID, youtube.com/shorts/ID
  // Video ID is 11 chars of alphanumeric, underscore, and hyphen: [a-zA-Z0-9_-]{11}
  const patterns = [
    /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/
  ]

  for (const pattern of patterns) {
    const match = trimmed.match(pattern)
    if (match && match[1]) {
      return match[1]
    }
  }

  // Fallback: check if the string itself is exactly an 11-char video ID or part of a URL
  const simpleIdMatch = trimmed.match(/^([a-zA-Z0-9_-]{11})$/)
  if (simpleIdMatch) {
    return simpleIdMatch[1]
  }

  return null
}
