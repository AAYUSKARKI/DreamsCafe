import { useParams, Link } from "react-router-dom";
import { useMenuItem } from "../hooks/useMenuItems";
import { useCart } from "../context/CartContext";
import { ArrowLeft, Share2, Truck, Leaf, ShoppingBag, Check } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { formatPrice } from "../lib";
import { SeoHead } from "../components/SeoHead";
import { Footer } from "../components";
import type { MenuItemVariant } from "../types";

const SITE_URL = "https://dreamscafe.com.np";

const ItemsDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: menuItem, isLoading, error } = useMenuItem(id || "");
  const { addToCart } = useCart();
  const [addedToCart, setAddedToCart] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");

  const availableVariants = useMemo<MenuItemVariant[]>(
    () => (menuItem?.variants ?? []).filter((v) => v.isAvailable),
    [menuItem]
  );

  useEffect(() => {
    if (availableVariants.length === 0) {
      setSelectedVariantId("");
      return;
    }
    const stillValid = availableVariants.some((v) => v.id === selectedVariantId);
    if (!stillValid) {
      setSelectedVariantId(availableVariants[0].id);
    }
  }, [availableVariants, selectedVariantId]);

  const selectedVariant =
    availableVariants.find((v) => v.id === selectedVariantId) ?? availableVariants[0];

  const hasVariants = (menuItem?.variants?.length ?? 0) > 0;
  const isSoldOutByVariants = hasVariants && availableVariants.length === 0;
  const canOrder = Boolean(menuItem?.isAvailable && !isSoldOutByVariants);

  const rawPrice = selectedVariant?.price ?? menuItem?.price ?? "";
  const numericPrice = Number(String(rawPrice).replace(/[^0-9.]/g, ""));

  const itemJsonLd = useMemo(() => {
    if (!menuItem || !id) return undefined;

    const itemUrl = `${SITE_URL}/item/${id}`;
    const resolvedImage = menuItem.image
      ? menuItem.image.startsWith("http")
        ? menuItem.image
        : `${SITE_URL}${menuItem.image.startsWith("/") ? "" : "/"}${menuItem.image}`
      : `${SITE_URL}/Logo.png`;

    return [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Menu", item: `${SITE_URL}/menu` },
          { "@type": "ListItem", position: 3, name: menuItem.name, item: itemUrl },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": `${itemUrl}#product`,
        name: menuItem.name,
        description:
          menuItem.description ||
          `${menuItem.name} from Dreams Cafe in Koshi Haraicha & Biratchowk, Morang.`,
        image: [resolvedImage],
        url: itemUrl,
        brand: { "@id": `${SITE_URL}/#cafe` },
        offers: {
          "@type": "Offer",
          url: itemUrl,
          priceCurrency: "NPR",
          ...(Number.isFinite(numericPrice) && numericPrice > 0
            ? { price: numericPrice }
            : {}),
          availability: canOrder
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          seller: { "@id": `${SITE_URL}/#cafe` },
        },
      },
    ];
  }, [menuItem, id, numericPrice, canOrder]);

  const handleAddToCart = () => {
    if (!menuItem || !canOrder) return;
    addToCart(menuItem, 1, selectedVariant);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: menuItem?.name ?? "Dreams Cafe", url });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (error || !menuItem) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark">
        <SeoHead
          title="Item Not Found — Dreams Cafe"
          description="This menu item is unavailable. Browse the full Dreams Cafe menu in Koshi Haraicha & Biratchowk."
          canonicalPath="/menu"
          noindex
        />
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Product not found</h1>
          <Link to="/menu" className="text-primary hover:underline">
            Back to Menu
          </Link>
        </div>
      </div>
    );
  }

  const price = formatPrice(rawPrice);
  const canonicalPath = id ? `/item/${id}` : "/menu";
  const seoDescription = menuItem.description
    ? `${menuItem.description} — Order from Dreams Cafe in Koshi Haraicha & Biratchowk, Morang.`
    : `Order ${menuItem.name} from Dreams Cafe in Koshi Haraicha & Biratchowk, Morang. Daily 8 AM–9 PM.`;

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100">
      <SeoHead
        title={`${menuItem.name} — Dreams Cafe Biratchowk`}
        description={seoDescription}
        canonicalPath={canonicalPath}
        ogType="product"
        image={menuItem.image || "/Logo.png"}
        jsonLd={itemJsonLd}
      />

      <header className="flex items-center justify-between border-b border-primary/10 px-6 py-4 lg:px-40 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/Logo.png"
              alt="Dreams Cafe logo"
              className="h-9 w-auto rounded-md object-contain"
            />
            <span className="text-xl font-black tracking-tight">Dreams Cafe</span>
          </Link>
        </div>

        <div className="flex flex-1 justify-end gap-6 items-center">
          <Link
            to="/menu"
            className="flex items-center gap-2 text-sm font-semibold hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Menu
          </Link>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Share product"
            className="flex items-center justify-center rounded-lg h-10 w-10 bg-primary/10 hover:bg-primary/20"
          >
            {copied ? (
              <Check className="w-5 h-5 text-green-600" />
            ) : (
              <Share2 className="w-5 h-5 text-primary" />
            )}
          </button>
        </div>
      </header>

      <main className="flex flex-1 justify-center py-8 lg:py-12">
        <div className="flex flex-col max-w-5xl flex-1 px-6">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500 flex items-center gap-2">
            <Link to="/" className="hover:text-primary">Home</Link>
            <span>/</span>
            <Link to="/menu" className="hover:text-primary">Menu</Link>
            <span>/</span>
            <span className="text-slate-900 dark:text-slate-100 font-medium">{menuItem.name}</span>
          </nav>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="flex flex-col gap-4">
              <div className="aspect-square w-full rounded-2xl shadow-xl overflow-hidden border border-primary/5 bg-slate-100 dark:bg-slate-800">
                {menuItem.image ? (
                  <img
                    src={menuItem.image}
                    alt={`${menuItem.name} at Dreams Cafe`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-slate-400">
                    No image available
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      menuItem.isVeg ? "bg-green-600" : "bg-red-600"
                    }`}
                  >
                    <span className="text-white text-xs font-bold">
                      {menuItem.isVeg ? "✓" : "✗"}
                    </span>
                  </div>
                  <span className="text-sm text-slate-500">
                    {menuItem.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                  </span>
                </div>

                <h1 className="text-4xl lg:text-5xl font-black">{menuItem.name}</h1>

                <p className="text-2xl font-bold text-primary">{price}</p>
              </div>

              {availableVariants.length > 0 && (
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="variant-select"
                    className="text-sm font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Select Option
                  </label>
                  <select
                    id="variant-select"
                    value={selectedVariant?.id ?? ""}
                    onChange={(e) => setSelectedVariantId(e.target.value)}
                    className="w-full rounded-xl border border-primary/20 bg-white dark:bg-slate-800 px-4 py-3 text-sm font-medium text-slate-900 dark:text-slate-100"
                  >
                    {availableVariants.map((variant) => (
                      <option key={variant.id} value={variant.id}>
                        {variant.name} — {formatPrice(variant.price)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {menuItem.description && (
                <p className="text-lg text-slate-600 dark:text-slate-300">
                  {menuItem.description}
                </p>
              )}

              <div className="flex flex-col gap-4 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                <h2 className="text-xl font-bold">About This Product</h2>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {menuItem.description ||
                    "A delicious choice from Dreams Cafe, made with fresh ingredients in Koshi Haraicha & Biratchowk."}
                </p>
                <div className="flex flex-wrap gap-4 mt-2">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Truck className="w-4 h-4 text-primary" />
                    <span>Local delivery in Koshi Haraicha &amp; Biratchowk</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Leaf className="w-4 h-4 text-primary" />
                    <span>Prepared fresh daily (8 AM–9 PM)</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!canOrder}
                className={`${
                  addedToCart ? "bg-green-600" : "bg-primary"
                } text-slate-950 h-14 rounded-xl font-black text-lg shadow-lg hover:scale-[1.02] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
              >
                {addedToCart ? (
                  <>
                    <Check className="w-5 h-5" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5" />
                    {canOrder ? `Add to Cart — ${price}` : "Out of Stock"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ItemsDetailsPage;