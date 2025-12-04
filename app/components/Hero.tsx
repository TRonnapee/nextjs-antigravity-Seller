export default function Hero() {
    return (
        <section className="relative bg-zinc-900 text-white py-20 overflow-hidden">
            {/* Background Gradient/Image Placeholder */}
            <div className="absolute inset-0 bg-gradient-to-r from-black to-zinc-800 z-0"></div>

            <div className="container mx-auto px-4 relative z-10 flex flex-col md:flex-row items-center">
                <div className="md:w-1/2 mb-10 md:mb-0">
                    <h1 className="text-5xl md:text-6xl font-bold mb-4 leading-tight">
                        <span className="text-orange-500">อะไหล่</span><br />
                        มั่นใจอะไหล่แท้
                    </h1>
                    <p className="text-xl text-gray-300 mb-8">
                        ศูนย์รวมอะไหล่รถยนต์คุณภาพสูง ครบครันทุกรุ่น ทุกยี่ห้อ ส่งตรงถึงหน้าบ้านคุณ
                    </p>
                    <button className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-sm transition duration-300">
                        ค้นหาอะไหล่
                    </button>
                </div>
                <div className="md:w-1/2 flex justify-center">
                    {/* Placeholder for Hero Image (e.g. Oil bottle, Car parts) */}
                    <div className="w-80 h-80 bg-zinc-800 rounded-full flex items-center justify-center border-4 border-zinc-700 shadow-2xl shadow-orange-500/20">
                        <span className="text-zinc-600 font-bold text-2xl">Product Image</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
