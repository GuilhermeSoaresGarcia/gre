import React from 'react'
import styles from './YouTubeEmbed.module.css'

interface YouTubeEmbedProps {
  videoId: string
}

export const YouTubeEmbed: React.FC<YouTubeEmbedProps> = ({ videoId }) => {
  if (!videoId) return null

  return (
    <div className={styles.videoContainer}>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${videoId}`}
        title="YouTube video player"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  )
}
