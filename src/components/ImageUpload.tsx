import { useRef, useState } from 'react'
import './ImageUpload.css'

interface ImageUploadProps {
  onImageUpload: (imageUrl: string) => void
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageUpload }) => {
  const [dragActive, setDragActive] = useState(false)
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    const files = e.dataTransfer.files
    if (files && files[0]) {
      handleFile(files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file')
      return
    }

    setUploading(true)
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      onImageUpload(result)
      setUploading(false)
    }
    reader.readAsDataURL(file)
  }

  const onButtonClick = () => {
    inputRef.current?.click()
  }

  return (
    <div className="image-upload-container">
      <div
        className={`upload-area ${dragActive ? 'drag-active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
      >
        <input
          ref={inputRef}
          type="file"
          className="upload-input"
          accept="image/*"
          onChange={handleChange}
        />
        
        {uploading ? (
          <div className="upload-message">
            <div className="spinner"></div>
            <p>Processing image...</p>
          </div>
        ) : (
          <div className="upload-message">
            <div className="upload-icon">🏌️</div>
            <h3>Upload Golf Green Photo</h3>
            <p>Take a photo of the green from where you're standing</p>
            <p className="instruction-text">📱 Best results: Stand behind your ball, capture the green as you see it</p>
            <p className="file-types">Supports: JPG, PNG, GIF</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default ImageUpload