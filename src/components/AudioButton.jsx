import { Volume2 } from 'lucide-react'

/**
 * AudioButton — speaks the given Chinese text using the Web Speech API.
 */
export default function AudioButton({ text, className = '' }) {
  function speak() {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in this browser.')
      return
    }
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'zh-CN'
    utter.rate = 0.85
    window.speechSynthesis.speak(utter)
  }

  return (
    <button
      onClick={(e) => {
        e.stopPropagation()
        speak()
      }}
      title="Pronounce"
      aria-label={`Pronounce: ${text}`}
      className={`inline-flex items-center justify-center rounded-full p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors ${className}`}
    >
      <Volume2 size={18} />
    </button>
  )
}
