export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-full border-4 spin"
        style={{ borderColor: '#2a2620', borderTopColor: '#ea580c' }} />
      <p className="text-sm" style={{ color: '#8a7e6e' }}>{message}</p>
    </div>
  )
}
