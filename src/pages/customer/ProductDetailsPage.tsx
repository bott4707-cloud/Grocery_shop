import React, { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Heart,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  Truck,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../../components/products/ProductCard';
import { formatDate, formatINR, getDiscountPercent, makeSvgFallback } from '../../utils/format';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    products,
    stores,
    reviews,
    wishlist,
    currentUser,
    addToCart,
    toggleWishlist,
    addReview,
    trackProductView,
  } = useApp();

  const product = products.find((p) => p.id === id);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState('Default');
  const [selectedSize, setSelectedSize] = useState('Standard');
  const [pinInput, setPinInput] = useState('560001');
  const [pinStatus, setPinStatus] = useState<string>('Illustrative delivery available in Bengaluru • Store pickup ready in 30 mins');

  React.useEffect(() => {
    if (product?.id) {
      trackProductView(product.id);
    }
  }, [product?.id, trackProductView]);

  // Review form state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-display font-bold text-[#172B4D]">Product not found</h1>
        <Link to="/products" className="inline-block px-5 py-2.5 rounded-xl bg-[#168A55] text-white text-sm font-semibold">
          Browse All Products
        </Link>
      </div>
    );
  }

  const store = stores.find((s) => s.id === product.storeId);
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id && p.status === 'Active')
    .slice(0, 4);
  const isWishlisted = wishlist.includes(product.id);
  const discount = getDiscountPercent(product.originalPrice, product.sellingPrice);
  const outOfStock = product.stock <= 0 || product.status !== 'Active';

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewComment.trim()) return;
    addReview({
      productId: product.id,
      productName: product.name,
      storeId: product.storeId,
      storeName: product.storeName,
      customerId: currentUser?.id || 'cust-1',
      customerName: currentUser?.name || 'LocalMart Shopper',
      rating,
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
      verifiedPurchase: true,
    });
    setReviewTitle('');
    setReviewComment('');
    setRating(5);
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumb */}
      <nav className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
        <Link to="/" className="hover:text-[#168A55]">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-[#168A55]">{product.category}</Link>
        <span>/</span>
        <span className="text-slate-800 font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="bg-white rounded-3xl border border-[#E4EBE6] p-5 sm:p-8 grid lg:grid-cols-12 gap-8 shadow-xs">
        {/* Image Gallery */}
        <div className="lg:col-span-5 space-y-3">
          <div className="aspect-square rounded-2xl bg-slate-100 overflow-hidden border border-slate-100">
            <img
              src={product.images[selectedImage] || product.images[0] || makeSvgFallback(product.name)}
              alt={product.name}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = makeSvgFallback(product.name);
              }}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                    selectedImage === idx ? 'border-[#168A55]' : 'border-[#E4EBE6]'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = makeSvgFallback(product.name);
                    }}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#168A55]">
                {product.brand}
              </span>
              <span className="text-xs text-slate-400">SKU: {product.sku}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#172B4D] leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mt-3">
              <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                {product.rating.toFixed(1)} <Star className="w-3.5 h-3.5 fill-current" />
              </span>
              <span className="text-xs text-slate-500">
                {product.reviewCount + productReviews.length} customer reviews
              </span>
              <span className="text-xs font-semibold text-emerald-700">
                {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
              </span>
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-display font-extrabold text-[#172B4D]">
                {formatINR(product.sellingPrice)}
              </span>
              {product.originalPrice > product.sellingPrice && (
                <>
                  <span className="text-base text-slate-400 line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                  <span className="text-sm font-bold text-[#FF9F1C]">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">Inclusive of all local taxes</p>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

          {/* Variants & Return/Warranty Info (Flipkart / Amazon style) */}
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
              <div className="font-bold text-[#172B4D]">Select Variant</div>
              <div className="flex flex-wrap gap-1.5">
                {(product.colors || ['Classic', 'Midnight']).map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                      selectedColor === c ? 'border-[#168A55] bg-emerald-50 text-[#168A55] font-semibold' : 'border-[#E4EBE6] bg-white'
                    }`}
                  >
                    {c}
                  </button>
                ))}
                {(product.sizes || ['Standard', 'Pack of 2']).map((sz) => (
                  <button
                    type="button"
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                      selectedSize === sz ? 'border-[#168A55] bg-emerald-50 text-[#168A55] font-semibold' : 'border-[#E4EBE6] bg-white'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="font-bold text-[#172B4D]">Policy & Warranty</div>
              <div className="text-slate-600">{product.returnPolicy || '7-Day Replacement / Return (Demo)'}</div>
              <div className="text-slate-500">{product.warranty || 'Seller Assured Local Quality'}</div>
            </div>
          </div>

          {/* Specifications Table */}
          <div className="rounded-xl border border-[#E4EBE6] bg-white p-3.5 space-y-2 text-xs">
            <div className="font-bold text-[#172B4D]">Product Specifications</div>
            <div className="grid grid-cols-2 gap-y-1.5 gap-x-4">
              <span className="text-slate-500">Brand</span>
              <span className="font-semibold text-[#172B4D]">{product.brand}</span>
              <span className="text-slate-500">Category</span>
              <span className="font-semibold text-[#172B4D]">{product.category} / {product.subcategory}</span>
              <span className="text-slate-500">SKU</span>
              <span className="font-semibold text-[#172B4D]">{product.sku}</span>
              <span className="text-slate-500">Availability</span>
              <span className="font-semibold text-[#168A55]">
                {outOfStock ? 'Out of Stock' : `${product.stock} units in stock`}
              </span>
            </div>
          </div>

          {/* Delivery PIN Code Checker */}
          <div className="rounded-xl border border-[#E4EBE6] bg-white p-3.5 space-y-2 text-xs">
            <div className="font-bold text-[#172B4D] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#168A55]" /> Check Delivery & Pickup Availability (Demo)
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit PIN"
                className="flex-1 border border-[#E4EBE6] rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-[#168A55]"
              />
              <button
                type="button"
                onClick={() => {
                  if (pinInput.length !== 6) {
                    setPinStatus('Please enter a valid 6-digit PIN code.');
                  } else {
                    setPinStatus(
                      `Illustrative local delivery available to ${pinInput} (${store?.city || 'Local Hub'}) • Store pickup in ${store?.pickupTime || '30 mins'}`
                    );
                  }
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#172B4D] text-white font-semibold hover:bg-[#168A55] cursor-pointer"
              >
                Check
              </button>
            </div>
            <div className="text-[11px] text-[#66756D]">{pinStatus}</div>
          </div>

          {/* Fulfilment Options Preview */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border border-[#E4EBE6] flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#168A55] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[#172B4D]">Local Home Delivery</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {store
                    ? `₹${store.deliveryFee} (Free above ₹${store.freeDeliveryAbove})`
                    : 'Fast neighborhood delivery'}
                </div>
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-[#E4EBE6] flex items-start gap-3">
              <Zap className="w-5 h-5 text-[#FF9F1C] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[#172B4D]">Free Store Pickup</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Ready in {store?.pickupTime || '30 mins'} with pickup code
                </div>
              </div>
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="flex items-center border border-[#E4EBE6] rounded-xl bg-white">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-slate-600 hover:text-[#172B4D] cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 font-bold text-sm text-[#172B4D]">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                className="p-3 text-slate-600 hover:text-[#172B4D] cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => addToCart(product, quantity)}
              disabled={outOfStock}
              className="flex-1 min-w-[160px] py-3 px-6 rounded-xl bg-[#168A55] hover:bg-[#116B45] disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              Add to Cart
            </button>

            <button
              onClick={() => {
                addToCart(product, quantity);
                navigate('/checkout');
              }}
              disabled={outOfStock}
              className="py-3 px-6 rounded-xl bg-[#FF9F1C] hover:bg-[#E58C12] disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Buy Now
            </button>

            <button
              onClick={() => toggleWishlist(product.id)}
              className={`p-3 rounded-xl border transition-colors cursor-pointer ${
                isWishlisted
                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                  : 'border-[#E4EBE6] text-slate-600 hover:bg-slate-50'
              }`}
              aria-label="Toggle wishlist"
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Sold By Card */}
          {store && (
            <Link
              to={`/store/${store.id}`}
              className="mt-4 p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex items-center justify-between gap-4 hover:bg-emerald-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <img
                  src={store.logo}
                  alt={store.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = makeSvgFallback(store.name);
                  }}
                  className="w-12 h-12 rounded-xl object-cover border border-white shadow-xs"
                />
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-sm text-[#172B4D]">
                    <Store className="w-4 h-4 text-[#168A55]" />
                    <span>{store.name}</span>
                    {store.isVerified && <BadgeCheck className="w-4 h-4 text-[#168A55]" />}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" /> {store.address}, {store.city}
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#168A55] shrink-0">
                Visit Store →
              </span>
            </Link>
          )}
        </div>
      </div>

      {/* Reviews & Write Review */}
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E4EBE6] p-6 h-fit space-y-4">
          <h2 className="text-lg font-display font-bold text-[#172B4D]">
            Write a Customer Review
          </h2>
          <form onSubmit={handleReviewSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    type="button"
                    key={num}
                    onClick={() => setRating(num)}
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      num <= rating ? 'text-amber-500' : 'text-slate-300'
                    }`}
                  >
                    <Star className="w-5 h-5 fill-current" />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Headline</label>
              <input
                type="text"
                required
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Summarize your experience"
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#168A55]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Review</label>
              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="How was the product quality and local delivery/pickup?"
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#168A55]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#172B4D] hover:bg-[#168A55] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Submit Review
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-lg font-display font-bold text-[#172B4D]">
            Verified Reviews ({productReviews.length})
          </h2>
          {productReviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E4EBE6] p-6 text-sm text-slate-500">
              No reviews yet for this item. Be the first to share your feedback!
            </div>
          ) : (
            productReviews.map((rev) => (
              <div key={rev.id} className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-2 py-0.5 rounded-md">
                      {rev.rating} <Star className="w-3 h-3 fill-current" />
                    </span>
                    <span className="font-bold text-sm text-[#172B4D]">{rev.title}</span>
                  </div>
                  <span className="text-xs text-slate-400">{formatDate(rev.createdAt)}</span>
                </div>
                <p className="text-sm text-slate-600">{rev.comment}</p>
                <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                  <span className="font-semibold text-slate-700">{rev.customerName}</span>
                  {rev.verifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                      <ShieldCheck className="w-3.5 h-3.5" /> Verified Purchase
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-display font-bold text-[#172B4D]">
            More in {product.category}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
