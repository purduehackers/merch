import assert from "node:assert/strict";
import test from "node:test";
import { dropStructuredData, merchantReturnPolicy, pickupShippingDetails } from "./product-structured-data.ts";

const origin = "https://merch.purduehackers.com";
const prices = { shirt: 25, tote: 12, socks: 10, keychain: 5 };

const offers = (data) => data.itemListElement.map((entry) => entry.item.offers);

test("priced offers include the documented US return window and Indiana pickup", () => {
  const data = dropStructuredData(origin, prices);
  assert.equal(data["@type"], "ItemList");
  assert.equal(data.itemListElement.length, 4);

  for (const offer of offers(data)) {
    assert.equal(offer["@type"], "Offer");
    assert.equal(offer.priceCurrency, "USD");
    assert.equal(offer.availableDeliveryMethod, "https://schema.org/OnSitePickup");
    assert.deepEqual(offer.hasMerchantReturnPolicy, merchantReturnPolicy);
    assert.deepEqual(offer.shippingDetails, pickupShippingDetails);
  }

  assert.equal(merchantReturnPolicy.applicableCountry, "US");
  assert.equal(merchantReturnPolicy.returnPolicyCategory, "https://schema.org/MerchantReturnFiniteReturnWindow");
  assert.equal(merchantReturnPolicy.merchantReturnDays, 30);
  assert.equal(merchantReturnPolicy.returnFees, "https://schema.org/FreeReturn");
  assert.equal("returnMethod" in merchantReturnPolicy, false);

  assert.equal(pickupShippingDetails.shippingRate.value, 0);
  assert.equal(pickupShippingDetails.shippingRate.currency, "USD");
  assert.equal(pickupShippingDetails.shippingDestination.addressCountry, "US");
  assert.equal(pickupShippingDetails.shippingDestination.addressRegion, "IN");
  assert.equal("deliveryTime" in pickupShippingDetails, false);
});

test("structured data does not invent ratings, reviews, or a no-returns policy", () => {
  const json = JSON.stringify(dropStructuredData(origin, prices));
  assert.equal(json.includes("aggregateRating"), false);
  assert.equal(json.includes('"review"'), false);
  assert.equal(json.includes("MerchantReturnNotPermitted"), false);
  assert.equal(json.includes("ReturnByMail"), false);
});

test("products without a catalog price omit offers", () => {
  const data = dropStructuredData(origin, { shirt: 25 });
  const byId = Object.fromEntries(data.itemListElement.map((entry) => [entry.item.url.split("=")[1], entry.item]));
  assert.equal(byId.shirt.offers.price, "25.00");
  assert.equal("offers" in byId.tote, false);
});
