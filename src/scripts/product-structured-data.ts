import { products, type Product } from "./preorder-items-data.ts";

/** Checkout copy: cancel for a full refund within 30 days of purchase, before pickup. */
export const RETURN_WINDOW_DAYS = 30;

/**
 * Offer-level return policy from the preorder notice and confirmation email.
 * Buyers email to cancel; the store does not document mail or in-store returns.
 */
export const merchantReturnPolicy = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "US",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: RETURN_WINDOW_DAYS,
  returnFees: "https://schema.org/FreeReturn",
} as const;

/**
 * Local pickup at Purdue has no shipping charge. Destination is Indiana, where
 * the spring 2027 Hack Night pickup happens. No delivery-day window is published.
 */
export const pickupShippingDetails = {
  "@type": "OfferShippingDetails",
  shippingRate: {
    "@type": "MonetaryAmount",
    value: 0,
    currency: "USD",
  },
  shippingDestination: {
    "@type": "DefinedRegion",
    addressCountry: "US",
    addressRegion: "IN",
  },
} as const;

const productName = (product: Product) =>
  product.title.map((word) => (word === "ASCII" ? word : word[0] + word.slice(1).toLowerCase())).join(" ");

/** Homepage ItemList of the winter 2026 drop, with priced Offers when the catalog loaded. */
export function dropStructuredData(origin: string, prices: Record<string, number>) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Purdue Hackers winter 2026 drop",
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: `Purdue Hackers ${productName(product)}`,
        description: product.description.join(" "),
        image: product.images.map((image) => new URL(image.src, origin).href),
        brand: { "@type": "Brand", name: "Purdue Hackers" },
        url: `${origin}/?item=${product.id}`,
        ...(prices[product.id] != null && {
          offers: {
            "@type": "Offer",
            price: prices[product.id].toFixed(2),
            priceCurrency: "USD",
            availability: "https://schema.org/PreOrder",
            url: `${origin}/?item=${product.id}`,
            availableDeliveryMethod: "https://schema.org/OnSitePickup",
            hasMerchantReturnPolicy: merchantReturnPolicy,
            shippingDetails: pickupShippingDetails,
          },
        }),
      },
    })),
  };
}
