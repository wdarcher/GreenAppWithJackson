import { useState } from 'react'
import ImageUpload from './components/ImageUpload'
import SlopeAnalyzer from './components/SlopeAnalyzer'
import './App.css'

function App() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)

  return (
    <div className="App">
      <header className="App-header">
        <h1>Golf Green Slope Analyzer</h1>
        <p>Analyze the slopes and breaks in the green from your perspective</p>
        <p className="instruction-detail">Perfect for reading putts before you play them</p>
      </header>
      
      <main>
        <ImageUpload onImageUpload={setUploadedImage} />
        {uploadedImage && <SlopeAnalyzer imageUrl={uploadedImage} />}
      </main>
    </div>
  )
}

export default App