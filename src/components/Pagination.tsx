import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import styles from './Pagination.module.css'

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) {
    return null
  }

  const handlePrev = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1)
    }
  }

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1)
    }
  }

  return (
    <nav className={styles.paginationContainer} aria-label="Paginação">
      <button
        type="button"
        className={styles.pageButton}
        onClick={handlePrev}
        disabled={currentPage <= 1}
      >
        <ChevronLeft size={16} />
        <span>Anterior</span>
      </button>

      <span className={styles.pageIndicator}>
        Página {currentPage} de {totalPages}
      </span>

      <button
        type="button"
        className={styles.pageButton}
        onClick={handleNext}
        disabled={currentPage >= totalPages}
      >
        <span>Próxima</span>
        <ChevronRight size={16} />
      </button>
    </nav>
  )
}
