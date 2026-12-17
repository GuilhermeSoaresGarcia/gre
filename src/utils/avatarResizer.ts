export interface AvatarResizeResult {
  base64Data: string
  contentType: string
  previewDataUrl: string
}

export async function resizeAvatarImage(file: File): Promise<AvatarResizeResult> {
  if (file.type !== 'image/png' && file.type !== 'image/jpeg') {
    throw new Error('Apenas arquivos de imagem PNG ou JPEG são suportados.')
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = 256
        canvas.height = 256
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Não foi possível inicializar o canvas 2D para redimensionamento do avatar.'))
          return
        }

        // Center crop to 256x256 square
        const size = Math.min(img.width, img.height)
        const startX = (img.width - size) / 2
        const startY = (img.height - size) / 2

        ctx.drawImage(img, startX, startY, size, size, 0, 0, 256, 256)

        const previewDataUrl = canvas.toDataURL(file.type, 0.9)
        const base64Data = previewDataUrl.split(',')[1]

        resolve({
          base64Data,
          contentType: file.type,
          previewDataUrl,
        })
      }
      img.onerror = () => reject(new Error('Falha ao carregar a imagem para pré-visualização.'))
      img.src = e.target?.result as string
    }
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo de imagem.'))
    reader.readAsDataURL(file)
  })
}
