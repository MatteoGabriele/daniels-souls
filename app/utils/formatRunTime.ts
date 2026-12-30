export function formatRunTime(seconds: number): string {
  const hundredths = Math.floor(seconds * 100)
  const minutes = Math.floor(hundredths / 6000)
  const rest = String(Math.floor(hundredths / 100) % 60).padStart(2, '0')

  return `${minutes}:${rest}.${String(hundredths % 100).padStart(2, '0')}`
}
