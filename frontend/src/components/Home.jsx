import React from 'react'

import HeroSection from './HeroSection'
import TopTrending from './TopTrending'
import Banner from './Banner'
import Categories from './Categories'
import PopularEvents from './PopularEvents'
import FAQ from './FAQ'

function Home() {
  return (
    <div>
      <HeroSection/>
      <TopTrending/>
      <Banner/>
      <Categories/>
      <PopularEvents/>
      <FAQ/>
    </div>
  )
}

export default Home