import { ArrowRight } from 'lucide-react'

export default function HeroSection() {
  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden h-64 sm:h-80 md:h-96 lg:h-[500px] group cursor-pointer">
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10" />
        <img
          src="https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg?auto=compress&cs=tinysrgb&w=1920"
          alt="Stranger Things"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 z-20 flex flex-col justify-end p-4 sm:p-8 md:p-12">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2 sm:mb-4">
              Stranger Things
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-200 mb-4 sm:mb-6 line-clamp-2 sm:line-clamp-3">
              In 1980s Indiana, a group of young friends witness supernatural forces and secret government exploits. As they search for answers, the children unravel a series of extraordinary mysteries.
            </p>
            <div className="flex items-center gap-4">
              <span className="text-xs sm:text-sm text-white font-medium">28 Nov, 2025</span>
            </div>
          </div>
          <button className="absolute top-4 sm:top-8 right-4 sm:right-8 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition">
            <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </button>
        </div>
      </div>
    </section>
  )
}
