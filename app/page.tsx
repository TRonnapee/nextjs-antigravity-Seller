import Hero from "./components/Hero";
import CategoryNav from "./components/CategoryNav";

export default function Home() {
  return (
    <div>
      <Hero />
      <CategoryNav />
      {/* Featured Products Placeholder */}
      <section className="py-12 container mx-auto px-4">
        <h2 className="text-2xl font-bold mb-6 text-orange-500 border-l-4 border-orange-500 pl-3">สินค้าใหม่</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="bg-white p-4 shadow-sm hover:shadow-md transition group cursor-pointer">
              <div className="aspect-square bg-gray-100 mb-4 flex items-center justify-center">
                <span className="text-gray-400 text-xs">Image</span>
              </div>
              <h3 className="text-sm font-medium mb-1 group-hover:text-orange-500 line-clamp-2">น้ำมันเครื่องสังเคราะห์ 100% 4 ลิตร</h3>
              <p className="text-orange-500 font-bold">฿1,250</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
