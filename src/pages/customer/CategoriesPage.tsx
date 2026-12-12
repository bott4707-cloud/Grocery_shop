import React, { useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Baby,
  BadgeCheck,
  BookOpen,
  ChefHat,
  ChevronRight,
  Dumbbell,
  Footprints,
  Gem,
  Home,
  LayoutGrid,
  MapPin,
  PawPrint,
  Search,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Tag,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../../components/products/ProductCard';
import { makeSvgFallback } from '../../utils/format';

interface RichCategory {
  id: string;
  name: string;
  slug: string;
  mappedAppCategory: string;
  description: string;
  image: string;
  icon: React.ReactNode;
  subcategories: string[];
  fallbackCount: number;
}

const FEATURED_CATEGORIES: RichCategory[] = [
  {
    id: 'groceries',
    name: 'Groceries',
    slug: 'groceries-fresh',
    mappedAppCategory: 'Groceries & Fresh',
    description: 'Farm-fresh produce, dairy, organic staples & daily kirana essentials.',
    image:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
    icon: <ShoppingBasket className="w-4 h-4" />,
    subcategories: [
      'Fruits & Vegetables',
      'Dairy & Bakery',
      'Snacks',
      'Beverages',
      'Rice, Atta & Pulses',
      'Household Essentials',
    ],
    fallbackCount: 42,
  },
  {
    id: 'electronics',
    name: 'Electronics',
    slug: 'electronics-gadgets',
    mappedAppCategory: 'Electronics & Gadgets',
    description: 'Smartphones, audio gear, laptops & local warranty accessories.',
    image:
      'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=600&q=80',
    icon: <Smartphone className="w-4 h-4" />,
    subcategories: [
      'Smartphones',
      'Laptops',
      'Headphones',
      'Smart Watches',
      'Accessories',
      'Home Electronics',
    ],
    fallbackCount: 28,
  },
  {
    id: 'fashion',
    name: 'Fashion',
    slug: 'fashion-apparel',
    mappedAppCategory: 'Fashion & Apparel',
    description: 'Handloom ethnic wear, casuals, kids fashion & boutique styles.',
    image:
      'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&q=80',
    icon: <Shirt className="w-4 h-4" />,
    subcategories: ['Men', 'Women', 'Kids', 'Traditional Wear', 'Bags', 'Accessories'],
    fallbackCount: 36,
  },
  {
    id: 'home-furniture',
    name: 'Home & Furniture',
    slug: 'home-kitchen',
    mappedAppCategory: 'Home & Kitchen',
    description: 'Solid wood furniture, ambient lighting, cotton bedding & decor.',
    image:
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80',
    icon: <Home className="w-4 h-4" />,
    subcategories: ['Furniture', 'Home Decor', 'Lighting', 'Bedding', 'Storage'],
    fallbackCount: 24,
  },
  {
    id: 'beauty-personal-care',
    name: 'Beauty & Personal Care',
    slug: 'beauty-wellness',
    mappedAppCategory: 'Beauty & Wellness',
    description: 'Ayurvedic skincare, herbal haircare, fragrances & wellness.',
    image:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
    icon: <Sparkles className="w-4 h-4" />,
    subcategories: ['Skincare', 'Haircare', 'Makeup', 'Fragrances', 'Personal Care'],
    fallbackCount: 19,
  },
  {
    id: 'sports-fitness',
    name: 'Sports & Fitness',
    slug: 'sports-fitness',
    mappedAppCategory: 'Sports & Fitness',
    description: 'Yoga mats, dumbbells, cricket gear & outdoor fitness essentials.',
    image:
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80',
    icon: <Dumbbell className="w-4 h-4" />,
    subcategories: ['Yoga & Pilates', 'Home Gym', 'Cricket & Badminton', 'Cycling', 'Fitness Gear'],
    fallbackCount: 15,
  },
  {
    id: 'books-stationery',
    name: 'Books & Stationery',
    slug: 'books-stationery',
    mappedAppCategory: 'Books & Stationery',
    description: 'Bestsellers, notebooks, fountain pens & fine art supplies.',
    image:
      'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=80',
    icon: <BookOpen className="w-4 h-4" />,
    subcategories: ['Fiction & Non-Fiction', 'Notebooks & Planners', 'Art Supplies', 'Office Essentials'],
    fallbackCount: 22,
  },
  {
    id: 'toys-baby',
    name: 'Toys & Baby Products',
    slug: 'toys-baby-products',
    mappedAppCategory: 'Books & Stationery',
    description: 'Educational wooden toys, baby care, strollers & kids games.',
    image:
      'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80',
    icon: <Baby className="w-4 h-4" />,
    subcategories: ['Wooden & STEM Toys', 'Baby Skincare', 'Diapers & Feeding', 'Board Games'],
    fallbackCount: 14,
  },
  {
    id: 'kitchen-appliances',
    name: 'Kitchen & Appliances',
    slug: 'home-kitchen',
    mappedAppCategory: 'Home & Kitchen',
    description: 'Tri-ply cookware, mixer grinders, ceramic tableware & kettles.',
    image:
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=600&q=80',
    icon: <ChefHat className="w-4 h-4" />,
    subcategories: ['Cookware', 'Small Appliances', 'Tableware', 'Containers & Flasks'],
    fallbackCount: 21,
  },
  {
    id: 'footwear',
    name: 'Footwear',
    slug: 'fashion-apparel',
    mappedAppCategory: 'Fashion & Apparel',
    description: 'Running sneakers, handcrafted Kolhapuris & everyday loafers.',
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
    icon: <Footprints className="w-4 h-4" />,
    subcategories: ['Running Shoes', 'Casual Sneakers', 'Ethnic Sandals', 'Formal Shoes'],
    fallbackCount: 17,
  },
  {
    id: 'jewellery-accessories',
    name: 'Jewellery & Accessories',
    slug: 'fashion-apparel',
    mappedAppCategory: 'Fashion & Apparel',
    description: 'Artisanal silver jewellery, dupattas, watches & leather wallets.',
    image:
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80',
    icon: <Gem className="w-4 h-4" />,
    subcategories: ['Silver Jewellery', 'Festive Sets', 'Watches', 'Wallets & Belts'],
    fallbackCount: 16,
  },
  {
    id: 'pet-supplies',
    name: 'Pet Supplies',
    slug: 'pet-supplies',
    mappedAppCategory: 'Groceries & Fresh',
    description: 'Nutritious pet food, grooming essentials, collars & cozy beds.',
    image:
      'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=600&q=80',
    icon: <PawPrint className="w-4 h-4" />,
    subcategories: ['Dog Food & Treats', 'Cat Care', 'Toys & Leashes', 'Pet Grooming'],
    fallbackCount: 12,
  },
];

export const CategoriesPage: React.FC = () => {
  const { products, stores, selectedCity } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const browseRef = useRef<HTMLDivElement | null>(null);

  const searchQuery = searchParams.get('q') || '';
  const selectedParam = searchParams.get('selected') || FEATURED_CATEGORIES[0].id;

  const setSearchQuery = (val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set('q', val);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const handleSelectCategory = (catId: string, scrollToBrowse = false) => {
    const next = new URLSearchParams(searchParams);
    next.set('selected', catId);
    setSearchParams(next);
    if (scrollToBrowse && browseRef.current) {
      browseRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activeProducts = useMemo(
    () => products.filter((p) => p.status !== 'Suspended'),
    [products]
  );

  const getProductCount = (cat: RichCategory) => {
    const realCount = activeProducts.filter(
      (p) => p.category === cat.mappedAppCategory
    ).length;
    return realCount > 0 ? realCount : cat.fallbackCount;
  };

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FEATURED_CATEGORIES;
    return FEATURED_CATEGORIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.subcategories.some((s) => s.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const activeCategory =
    FEATURED_CATEGORIES.find((c) => c.id === selectedParam) || FEATURED_CATEGORIES[0];

  const categoryProducts = useMemo(() => {
    const matched = activeProducts.filter(
      (p) =>
        p.category === activeCategory.mappedAppCategory ||
        p.name.toLowerCase().includes(activeCategory.name.toLowerCase().split(' ')[0])
    );
    return matched.slice(0, 4);
  }, [activeProducts, activeCategory]);

  const popularProducts = useMemo(
    () => activeProducts.filter((p) => p.isFeatured || p.isTopDeal).slice(0, 5),
    [activeProducts]
  );

  const popularStores = useMemo(() => {
    const active = stores.filter((s) => s.status === 'Active');
    if (selectedCity === 'All Cities') return active.slice(0, 4);
    const cityMatches = active.filter((s) => s.city === selectedCity);
    return (cityMatches.length > 0 ? cityMatches : active).slice(0, 4);
  }, [stores, selectedCity]);

  return (
    <div className="bg-[#F7F9F7] min-h-screen w-full pb-12 space-y-10">
      {/* B. Breadcrumb & C. Compact Hero Section */}
      <section className="bg-gradient-to-br from-[#172B4D] via-[#1F3A66] to-[#168A55] text-white">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-7 sm:py-9 space-y-5">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-sky-200"
          >
            <Link to="/" className="hover:text-white font-medium transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-sky-300" />
            <span className="text-white font-semibold">Categories</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold tracking-tight">
                Explore All Categories
              </h1>
              <p className="text-sm sm:text-base text-slate-200 max-w-xl">
                Discover products from trusted local stores near you.
              </p>

              {/* Category Search Input */}
              <div className="relative max-w-lg pt-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 mt-0.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search categories or subcategories (e.g., Groceries, Laptops)..."
                  aria-label="Search categories"
                  className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-sm pl-10 pr-10 py-3 rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-[#FF9F1C]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear category search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 mt-0.5 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Compact Promotional Card */}
            <div className="lg:col-span-5 bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <Tag className="w-3.5 h-3.5" /> Local Deals Live
                </span>
                <div className="font-display font-bold text-base sm:text-lg text-white">
                  Same-Day Delivery & 20-Min Pickup
                </div>
                <p className="text-xs text-slate-200">
                  Shop across {FEATURED_CATEGORIES.length} neighborhood categories.
                </p>
              </div>
              <Link
                to="/products?deal=true"
                className="shrink-0 px-4 py-2.5 rounded-xl bg-[#FF9F1C] hover:bg-[#E58C12] text-white text-xs font-semibold transition-colors shadow-sm"
              >
                Top Deals
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* D. Featured Categories Grid */}
      <section className="w-full px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#172B4D]">
              Featured Categories
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              {searchQuery
                ? `Showing ${filteredCategories.length} matching categories for "${searchQuery}"`
                : 'Click any category to explore subcategories and local products'}
            </p>
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs font-semibold text-[#168A55] hover:underline cursor-pointer"
            >
              Reset Search
            </button>
          )}
        </div>

        {filteredCategories.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E4EBE6] p-10 text-center space-y-3 shadow-xs">
            <LayoutGrid className="w-10 h-10 text-slate-300 mx-auto" />
            <div className="font-bold text-[#172B4D]">
              No categories found matching "{searchQuery}"
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              Try searching for Groceries, Electronics, Fashion, or Pet Supplies.
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="px-5 py-2 rounded-xl bg-[#168A55] text-white text-xs font-semibold hover:bg-[#116B45] cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredCategories.map((cat) => {
              const isSelected = activeCategory.id === cat.id;
              const count = getProductCount(cat);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id, true)}
                  className={`group text-left bg-white rounded-2xl border overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col cursor-pointer ${
                    isSelected
                      ? 'border-[#168A55] ring-2 ring-[#168A55]/20'
                      : 'border-[#E4EBE6]/80 hover:border-[#168A55]/50'
                  }`}
                >
                  <div className="relative h-36 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = makeSvgFallback(cat.name);
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2.5 left-2.5 w-8 h-8 rounded-xl bg-white/95 text-[#168A55] flex items-center justify-center shadow-xs">
                      {cat.icon}
                    </div>
                    <span className="absolute bottom-2.5 right-2.5 bg-[#172B4D]/85 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                      {count} Products
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-1.5">
                    <div>
                      <h3 className="font-display font-bold text-sm sm:text-base text-[#172B4D] group-hover:text-[#168A55] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                        {cat.description}
                      </p>
                    </div>
                    <div className="pt-2 text-xs font-semibold text-[#168A55] flex items-center gap-1">
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* E. Browse by Category + F. Subcategory Section */}
      <section ref={browseRef} className="w-full px-4 sm:px-6 lg:px-8 scroll-mt-24 space-y-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-[#172B4D]">
            Browse by Category
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Select a category to inspect its subcategories and available local items
          </p>
        </div>

        {/* Mobile Horizontal Scrollable Category Navigation */}
        <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-2 -mx-1 px-1">
          {FEATURED_CATEGORIES.map((cat) => {
            const active = activeCategory.id === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#168A55] text-white border-[#168A55] shadow-xs'
                    : 'bg-white text-slate-700 border-[#E4EBE6] hover:border-[#168A55]'
                }`}
              >
                {cat.icon}
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-[#E4EBE6] p-3 shadow-xs sticky top-24">
            <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              All Categories
            </div>
            <nav className="space-y-1">
              {FEATURED_CATEGORIES.map((cat) => {
                const active = activeCategory.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer text-left ${
                      active
                        ? 'bg-[#168A55] text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-[#168A55]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {cat.icon}
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {getProductCount(cat)}
                    </span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Content Area: Active Category + Subcategories + Relevant Products */}
          <div className="lg:col-span-9 space-y-6">
            <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3.5">
                  <img
                    src={activeCategory.image}
                    alt={activeCategory.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = makeSvgFallback(
                        activeCategory.name
                      );
                    }}
                    className="w-14 h-14 rounded-2xl object-cover border border-[#E4EBE6] shrink-0"
                  />
                  <div>
                    <h3 className="text-xl font-display font-bold text-[#172B4D]">
                      {activeCategory.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500">
                      {activeCategory.description}
                    </p>
                  </div>
                </div>
                <Link
                  to={`/products?cat=${encodeURIComponent(activeCategory.mappedAppCategory)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-xs font-semibold transition-colors"
                >
                  Browse All {activeCategory.name} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Subcategories */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Subcategories in {activeCategory.name}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {activeCategory.subcategories.map((sub) => (
                    <Link
                      key={sub}
                      to={`/products?cat=${encodeURIComponent(
                        activeCategory.mappedAppCategory
                      )}&sub=${encodeURIComponent(sub)}`}
                      className="group p-3.5 rounded-xl bg-[#F7F9F7] hover:bg-emerald-50 border border-[#E4EBE6]/80 hover:border-[#168A55] flex items-center justify-between gap-2 transition-all"
                    >
                      <span className="text-xs sm:text-sm font-semibold text-[#172B4D] group-hover:text-[#168A55] truncate">
                        {sub}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#168A55] shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>

              {/* Relevant Products for Selected Category */}
              {categoryProducts.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Top Picks in {activeCategory.name}
                    </div>
                    <Link
                      to={`/products?cat=${encodeURIComponent(activeCategory.mappedAppCategory)}`}
                      className="text-xs font-semibold text-[#168A55] hover:underline"
                    >
                      View More →
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {categoryProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* G. Popular Products Section */}
      <section className="w-full px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#172B4D]">
              Popular Products
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Customer favorites across all local categories
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-[#168A55] hover:underline flex items-center gap-1"
          >
            All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {popularProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* H. Popular Local Stores Section */}
      <section className="w-full px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#172B4D]">
              Popular Local Stores
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Verified neighborhood shops ready for delivery or instant pickup
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularStores.map((store) => (
            <div
              key={store.id}
              className="bg-white rounded-2xl border border-[#E4EBE6]/80 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
            >
              <div className="h-28 bg-slate-100 relative overflow-hidden">
                <img
                  src={store.banner}
                  alt={store.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = makeSvgFallback(store.name);
                  }}
                  className="w-full h-full object-cover"
                />
                {store.isVerified && (
                  <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 bg-white/95 text-[#168A55] text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                    <BadgeCheck className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>

              <div className="p-4 pt-0 relative flex-1 flex flex-col">
                <img
                  src={store.logo}
                  alt={store.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = makeSvgFallback(store.name);
                  }}
                  className="w-12 h-12 rounded-xl object-cover border-2 border-white shadow-md -mt-6 bg-white mb-2.5"
                />

                <h3 className="font-display font-bold text-sm text-[#172B4D] line-clamp-1">
                  {store.name}
                </h3>
                <div className="text-xs font-medium text-[#168A55] mt-0.5">
                  {store.category}
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#FF9F1C] shrink-0" />
                  <span className="truncate">
                    {store.address}, {store.city}
                  </span>
                </div>

                <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                    <Star className="w-3.5 h-3.5 fill-current" /> {store.rating} ({store.reviewCount})
                  </span>
                  <Link
                    to={`/store/${store.id}`}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#172B4D] hover:bg-[#168A55] text-white text-xs font-semibold transition-colors"
                  >
                    <Store className="w-3.5 h-3.5" /> View Store
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* I. Promotional Banner */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#172B4D] via-[#1A3A6E] to-[#168A55] rounded-3xl p-6 sm:p-10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-lg">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FF9F1C] text-white">
              Shop Local • Grow Local
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold">
              Support Local Shops. Discover More.
            </h2>
            <p className="text-sm text-slate-200">
              Every order helps neighborhood businesses thrive — with flexible home delivery or zero-fee store pickup.
            </p>
          </div>
          <Link
            to="/products"
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FF9F1C] hover:bg-[#E58C12] text-white font-semibold text-sm shadow-md transition-colors"
          >
            Start Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
