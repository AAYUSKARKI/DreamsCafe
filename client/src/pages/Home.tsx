import { Link } from 'react-router-dom';
import { Header, Footer, FeaturedProductCard } from '../components';
import { features } from '../data/mockData';
import { useMenuItems } from '../hooks';
import { ArrowRight, MapPin, Clock, Phone, Leaf, Flame, Users, Loader2 } from 'lucide-react';

export default function Home() {
  // Fetch featured products (available items) from API
  const { data: menuItems = [], isLoading } = useMenuItems({ isAvailable: true });

  // Use first 3 items as featured products
  const featuredProducts = menuItems.slice(0, 3).map(item => ({
    id: item.id,
    image: item.image,
    name: item.name,
    price: typeof item.price === 'number' ? `Rs ${item.price}` : item.price,
    description: item.description || '',
    badge: item.isVeg ? 'Vegetarian' : undefined,
  }));

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100">
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
        <div className="layout-container flex h-full grow flex-col">
          <Header variant="home" />
          <main className="flex flex-col">
            {/* Hero Section */}
            <section className="px-6 md:px-20 py-12 md:py-20">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-12 items-center">
                <div className="flex flex-col gap-8 flex-1">
                  <div className="flex flex-col gap-4">
                    <span className="text-primary font-bold tracking-[0.2em] uppercase text-xs">Premium Roastery</span>
                    <h1 className="text-slate-900 dark:text-white text-5xl md:text-7xl font-black leading-[1.1] tracking-tight">
                      Experience the <br /><span className="text-primary">Art of Coffee</span>
                    </h1>
                    <p className="text-slate-600 dark:text-slate-400 text-lg md:text-xl max-w-lg leading-relaxed">
                      Sophisticated blends crafted for the modern palate in a serene, cream-toned sanctuary. Every cup is a journey through flavor.
                    </p>
                  </div>
                  <div className="flex gap-4">
                    <Link to="/menu" className="flex items-center justify-center rounded-lg h-14 px-8 bg-primary text-background-dark text-base font-bold tracking-wide hover:shadow-lg hover:shadow-primary/20 transition-all">
                      Explore Blends
                    </Link>
                    <Link to="/menu" className="flex items-center justify-center rounded-lg h-14 px-8 border-2 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-base font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
                      Our Menu
                    </Link>
                  </div>
                </div>
                <div className="flex-1 w-full relative">
                  <div className="w-full aspect-[4/5] bg-center bg-cover rounded-2xl shadow-2xl" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuB_JqaLxHh3Suc0hwqWZoxvdPot74uiyjmGUANzxGmsmXrjMww2d9HSaQZC22vpgE34cuX1qzFhXMOo8ddogWwrQYp4g0vWQefTyb5h0zbtQ1yHdpBRWxXE8pFXfPf3fzFpczzQ58zNBqhr5COfwz6ib3mTXhflHJUucb3oSeEZYBsbHLA-hA_Dd-ZYg1vzcPSyC3boQITChTwZ3SQZ9tuza3XOEONftK6RQu027VCF_rNFgqHe6znshQv-ICxYOgAuXfx6NPiXB5dT")' }}>
                  </div>
                </div>
              </div>
            </section>
            {/* Our Story Section */}
            <section className="bg-slate-50 dark:bg-slate-900/50 py-24 px-6 md:px-20" id="story">
              <div className="max-w-7xl mx-auto flex flex-col gap-16">
                <div className="flex flex-col md:flex-row justify-between items-end gap-6">
                  <div className="flex flex-col gap-4 max-w-2xl">
                    <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white leading-tight">Our Story</h2>
                    <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
                      From bean to cup, Dreams Cafe is dedicated to the pursuit of the perfect roast. We source ethically, roast in small batches, and brew with intentional precision.
                    </p>
                  </div>
                  <a className="text-primary font-bold flex items-center gap-2 group" href="#">
                    Learn more about us <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </a>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {features.map((feature, index) => (
                    <div key={index} className="flex flex-col gap-6 p-8 rounded-2xl bg-white dark:bg-background-dark border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                      <div className="size-14 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        {index === 0 && <Leaf className="w-6 h-6" />}
                        {index === 1 && <Flame className="w-6 h-6" />}
                        {index === 2 && <Users className="w-6 h-6" />}
                      </div>
                      <div className="flex flex-col gap-2">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">{feature.title}</h3>
                        <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{feature.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
            {/* Featured Blends */}
            <section className="py-24 px-6 md:px-20" id="blends">
              <div className="max-w-7xl mx-auto flex flex-col gap-12">
                <div className="text-center flex flex-col items-center gap-4">
                  <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white leading-tight">Featured Blends</h2>
                  <div className="w-20 h-1.5 bg-primary rounded-full"></div>
                </div>
                
                {isLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : featuredProducts.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {featuredProducts.map((product, index) => (
                      <div key={index}>
                        <FeaturedProductCard
                          id={product.id}
                          image={product.image}
                          name={product.name}
                          price={product.price}
                          badge={product.badge}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    No featured products available at the moment.
                  </div>
                )}
              </div>
            </section>
            {/* Visit Section & Map */}
            <section className="bg-slate-900 text-white py-24 px-6 md:px-20 overflow-hidden relative" id="visit">
              <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/5 -skew-x-12 translate-x-1/2"></div>
              <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-16 items-center">
                <div className="flex flex-col gap-10 flex-1 z-10">
                  <div className="flex flex-col gap-4">
                    <h2 className="text-4xl md:text-5xl font-black leading-tight">A complete family restaurant & coffee shop</h2>
                    <p className="text-slate-400 text-lg">Come experience our space in person. A quiet corner for your morning thoughts or an afternoon meeting.</p>
                  </div>
                  <div className="flex flex-col gap-8">
                    <div className="flex items-start gap-4">
                      <MapPin className="w-5 h-5 text-primary mt-1" />
                      <div>
                        <h5 className="text-xl font-bold">Location</h5>
                        <p className="text-slate-400">Nagarpalika Xeu, Purano Yamaha Showroom<br />Biratchowk, Morang, Nepal</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <Clock className="w-5 h-5 text-primary mt-1" />
                      <div>
                        <h5 className="text-xl font-bold">Hours</h5>
                        <p className="text-slate-400">Mon - Fri: 7:00 AM - 8:00 PM<br />Sat - Sun: 8:00 AM - 9:00 PM</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <Phone className="w-5 h-5 text-primary mt-1" />
                      <div>
                        <h5 className="text-xl font-bold">Restaurant Contact</h5>
                        <p className="text-slate-400">9814322905</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <Phone className="w-5 h-5 text-primary mt-1" />
                      <div>
                        <h5 className="text-xl font-bold">Online Delivery Orders</h5>
                        <p className="text-slate-400">9707201255 / 9815356356</p>
                        <p className="text-primary font-bold mt-1">Online food delivery available</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex-1 w-full h-[450px] rounded-3xl overflow-hidden shadow-2xl grayscale contrast-125 border-4 border-slate-800">
                  <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDnBTRWQFPnnoqyTB-NmGxGDvo2W7EGO1_mTsujALb7Bf1QxZ8CyXNZrKyn-EsQ5f-J_e6IX7VDRRLKfsolkyVpJHBFHDCbm7dY49MhvBY47ltH3mF0xzLIEM7tv1dKwhVI3tdyTqTvNmwvFpngswa08swpevEF_BZpEa1_-4GfSf9bRgq9OUu6XV2cgZbdqW7BVDOg8e6SRi55rUqkV8qv_0hdJab_1b-IexHHsZ_WI5sq7l1uEcOMXohB62hb6HSl6ufSVr0VgrPX" alt="Map" />
                </div>
              </div>
            </section>
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
