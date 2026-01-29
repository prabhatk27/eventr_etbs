import React from "react";

function Hero() {
  return (
    <div className="m-14">
      {/* Hero Banner */}
      <div className="max-w-full bg-blue-400 h-120 rounded-2xl mt-2
       text-center">
        Hi
      </div>

      {/* Content Section */}
      <div className="px-16 grid grid-cols-3 mt-6 gap-x-30">
        {/* About Section */}
        <div className="col-span-2 ">
          <h2 className="font-semibold text-3xl mb-2">About</h2>
          <p className="text-base">
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Officia,
            ducimus eius dicta pariatur tempore cupiditate est aperiam animi
            repellat. Nobis doloribus ratione rerum debitis. Quas tenetur quidem
            atque corrupti officia!
          </p>
        </div>

        <div className="col-span-2 ">
          <h2 className="font-semibold text-3xl mt-4">Cast</h2>
          
        </div>

        {/* Sidebar Section */}
        <div className="border-l border-gray-400 pl-15 space-y-4">
          <div>
            <span className="font-semibold text-xl">2h 49m</span>
            <p>Timer</p>
          </div>
          <div>
            <span className="font-semibold text-xl">Horror, Adventure</span>
            <p>Genre</p>
          </div><div>
            <span className="font-semibold text-xl">Hindi, English</span>
            <p>Timer</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Hero;
