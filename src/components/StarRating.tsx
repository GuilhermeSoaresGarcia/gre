import React, { useState } from 'react'
import styles from './StarRating.module.css'

interface StarRatingProps {
  value: number // 1 to 10 integer representing 0.5 to 5.0 stars
  editable?: boolean
  onChange?: (newRating1To10: number) => void
  showScore?: boolean
}

export const StarRating: React.FC<StarRatingProps> = ({
  value,
  editable = false,
  onChange,
  showScore = true,
}) => {
  const [hoverValue, setHoverValue] = useState<number | null>(null)

  const displayValue = hoverValue !== null ? hoverValue : value
  const starsTotal = 5

  const handleMouseMove = (starIndex: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (!editable) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const isLeftHalf = x < rect.width / 2

    // starIndex is 0..4. Left half is (starIndex * 2) + 1, right half is (starIndex * 2) + 2
    const calculatedValue = isLeftHalf ? starIndex * 2 + 1 : (starIndex + 1) * 2
    setHoverValue(calculatedValue)
  }

  const handleClick = (starIndex: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (!editable || !onChange) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const isLeftHalf = x < rect.width / 2

    const calculatedValue = isLeftHalf ? starIndex * 2 + 1 : (starIndex + 1) * 2
    onChange(calculatedValue)
  }

  const handleMouseLeave = () => {
    if (editable) {
      setHoverValue(null)
    }
  }

  // Calculate rating out of 5 for display (e.g., 4.5 / 5)
  const numericRating = (displayValue / 2).toFixed(1)

  return (
    <div className={styles.starRatingContainer} onMouseLeave={handleMouseLeave}>
      <div className={styles.starsWrapper}>
        {Array.from({ length: starsTotal }).map((_, index) => {
          // Determine fill percentage for this particular star (0, 50, or 100)
          const starThresholdLeft = index * 2 + 1
          const starThresholdRight = (index + 1) * 2

          let fillPercent = 0
          if (displayValue >= starThresholdRight) {
            fillPercent = 100
          } else if (displayValue === starThresholdLeft) {
            fillPercent = 50
          }

          const gradientId = `star-grad-${index}`

          return (
            <button
              key={index}
              type="button"
              disabled={!editable}
              className={`${styles.starButton} ${editable ? styles.starButtonEditable : ''}`}
              onMouseMove={(e) => handleMouseMove(index, e)}
              onClick={(e) => handleClick(index, e)}
              aria-label={`Star ${index + 1}`}
            >
              <svg
                className={styles.starSvg}
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="50%" stopColor="var(--accent-score)" />
                    <stop offset="50%" stopColor="var(--border-subtle)" />
                  </linearGradient>
                </defs>
                <polygon
                  points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
                  fill={
                    fillPercent === 100
                      ? 'var(--accent-score)'
                      : fillPercent === 50
                      ? `url(#${gradientId})`
                      : 'var(--border-subtle)'
                  }
                  stroke="var(--accent-score)"
                  strokeWidth="0.5"
                />
              </svg>
            </button>
          )
        })}
      </div>
      {showScore && (
        <span className={styles.scoreReadout}>
          {numericRating} / 5
        </span>
      )}
    </div>
  )
}
