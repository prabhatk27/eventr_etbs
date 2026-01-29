import { Dribbble, Music, Mic, Users, Trophy } from 'lucide-react'

export default function Categories() {
  const categories = [
    { name: 'Sports', icon: Trophy },
    { name: 'Festivals', icon: Music },
    { name: 'Stand Up', icon: Mic },
    { name: 'Meet Ups', icon: Users },
    { name: 'Concert', icon: Dribbble },
  ]

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6 sm:mb-8">Categories</h2>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 sm:gap-6 md:gap-8">
        {categories.map((category) => {
          const Icon = category.icon
          return (
            <div
              key={category.name}
              className="flex flex-col items-center gap-2 sm:gap-4 group cursor-pointer"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full bg-gray-200 flex items-center justify-center group-hover:bg-gray-300 transition">
                <Icon className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 text-gray-600" />
              </div>
              <span className="text-xs sm:text-sm md:text-base font-medium text-gray-900 text-center">
                {category.name}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
