interface RoomPageProps {
  params: {
    code: string
  }
}

export default function RoomPage({ params }: RoomPageProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900">Room: {params.code}</h1>
        <p className="text-gray-600 mt-2">Room functionality will be implemented here</p>
      </div>
    </div>
  )
}
