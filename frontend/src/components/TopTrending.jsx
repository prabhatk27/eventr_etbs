export default function TopTrending() {
  const trendingItems = [
    { number: '01', image: 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { number: '02', image: 'https://images.pexels.com/photos/1540406/pexels-photo-1540406.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { number: '03', image: 'https://images.pexels.com/photos/2747449/pexels-photo-2747449.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { number: '04', image: 'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { number: '05', image: 'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=800' },
  ]

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">Top Trending</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-4">
        {trendingItems.map((item) => (
          <div
            key={item.number}
            className="relative aspect-[3/4] rounded-xl sm:rounded-2xl overflow-hidden group cursor-pointer"
          >
            <img
              src={item.image}
              alt={`Trending ${item.number}`}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4">
              <span className="text-4xl sm:text-6xl md:text-7xl font-bold text-white/40">
                {item.number}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
