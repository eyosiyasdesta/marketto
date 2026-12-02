const token = () =>
  typeof localStorage === "undefined" ? null : localStorage.getItem("sw_token");

async function request(path, options = {}) {
  const { timeout = 15000, ...fetchOptions } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  const headers = {
    "Content-Type": "application/json",
    ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
    ...fetchOptions.headers,
  };

  try {
    const response = await fetch(path, {
      ...fetchOptions,
      headers,
      signal: controller.signal,
    });
    const type = response.headers.get("content-type") || "";
    const data = type.includes("application/json")
      ? await response.json()
      : await response.text();
    if (!response.ok) {
      throw new Error(
        typeof data === "string"
          ? data
          : data?.message || `Request failed (${response.status})`,
      );
    }
    return data;
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("Server is waking up — please try again in a moment.");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export const categories = [
  "Electronics",
  "Clothing",
  "Home & Living",
  "Books",
  "Accessories",
];

export const heroImages = ["/marketto-hero.png", "/marketto-electronics.png"];

const fallbackImages = {
  watch:
    "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop&q=80",
  speaker:
    "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=80",
  phone:
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80",
  headphone:
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
  tracker:
    "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800&auto=format&fit=crop&q=80",
  keyboard:
    "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80",
  tee: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80",
  sneaker:
    "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&auto=format&fit=crop&q=80",
  coffee:
    "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&auto=format&fit=crop&q=80",
  vase: "https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?w=800&auto=format&fit=crop&q=80",
  book: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&auto=format&fit=crop&q=80",
  bag: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80",
  daypack:
    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80",
};

export const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80";

const imageFor = (name, raw) => {
  if (raw && !/placeholder|loremflickr/i.test(raw)) return raw;
  const n = (name || "").toLowerCase();
  const match = Object.entries(fallbackImages).find(([key]) => n.includes(key));
  return match?.[1] || FALLBACK_IMAGE;
};

const variantName = (variant) =>
  [variant.size, variant.color].filter(Boolean).join(" · ") || "Standard";

function normalizeProduct(p) {
  const variants = (p.variants || []).map((v) => ({
    ...v,
    label: variantName(v),
  }));
  const salePrice = Number(p.discountPrice ?? p.price ?? 0);
  return {
    id: p.id,
    name: p.name,
    brand: p.brand || "Marketto",
    category:
      (p.category?.name || p.category || "General") === "Home"
        ? "Home & Living"
        : p.category?.name || p.category || "General",
    price: salePrice,
    originalPrice: p.discountPrice != null ? Number(p.price) : null,
    rating: Number(p.rating || 0),
    reviews: Number(p.reviewCount || 0),
    image: imageFor(p.name, p.imageUrl),
    stock: Number(p.stock || 0),
    tag:
      p.discountPrice != null
        ? "Good find"
        : Number(p.reviewCount || 0) > 300
          ? "Bestseller"
          : "Everyday essential",
    variants: variants.length ? variants.map((v) => v.label) : ["Standard"],
    variantRecords: variants,
    description: p.description || "Thoughtfully chosen for your everyday.",
  };
}

const RAW_FALLBACK_PRODUCTS = [
  {
    id: 1,
    name: "Smart Watch Series 7",
    description: "Fitness tracking smartwatch",
    price: 399.99,
    discountPrice: 329.99,
    brand: "TechWatch",
    stock: 47,
    imageUrl: fallbackImages.watch,
    rating: 4.7,
    reviewCount: 689,
    category: { id: 1, name: "Electronics", parent: null },
    variants: [],
  },
  {
    id: 2,
    name: "Portable Bluetooth Speaker",
    description: "Waterproof 360-degree speaker",
    price: 89.99,
    discountPrice: 69.99,
    brand: "SoundWave",
    stock: 40,
    imageUrl: fallbackImages.speaker,
    rating: 4.6,
    reviewCount: 523,
    category: { id: 1, name: "Electronics", parent: null },
    variants: [],
  },
  {
    id: 3,
    name: "Flagship Smartphone Pro",
    description: "Latest flagship smartphone",
    price: 999.99,
    discountPrice: 899.99,
    brand: "TechPhone",
    stock: 20,
    imageUrl: fallbackImages.phone,
    rating: 4.5,
    reviewCount: 445,
    category: { id: 1, name: "Electronics", parent: null },
    variants: [],
  },
  {
    id: 4,
    name: "Premium Wireless Headphones",
    description: "Noise-cancelling headphones",
    price: 299.99,
    discountPrice: 249.99,
    brand: "SoundWave",
    stock: 35,
    imageUrl: fallbackImages.headphone,
    rating: 4.7,
    reviewCount: 342,
    category: { id: 1, name: "Electronics", parent: null },
    variants: [],
  },
  {
    id: 5,
    name: "Fitness Tracker Band",
    description: "Slim fitness band, 14-day battery",
    price: 79.99,
    discountPrice: null,
    brand: "FitBand",
    stock: 60,
    imageUrl: fallbackImages.tracker,
    rating: 4.3,
    reviewCount: 1024,
    category: { id: 1, name: "Electronics", parent: null },
    variants: [],
  },
  {
    id: 6,
    name: "Gaming Mechanical Keyboard",
    description: "RGB mechanical keyboard",
    price: 149.99,
    discountPrice: 119.99,
    brand: "GameGear",
    stock: 30,
    imageUrl: fallbackImages.keyboard,
    rating: 4.6,
    reviewCount: 412,
    category: { id: 1, name: "Electronics", parent: null },
    variants: [],
  },
  {
    id: 7,
    name: "Premium Black Tee",
    description: "Soft cotton t-shirt",
    price: 34.99,
    discountPrice: 24.99,
    brand: "BasicCo",
    stock: 99,
    imageUrl: fallbackImages.tee,
    rating: 4.5,
    reviewCount: 345,
    category: { id: 2, name: "Clothing", parent: null },
    variants: [
      { id: 1, size: "S", color: "Black", stock: 15 },
      { id: 2, size: "M", color: "Black", stock: 15 },
      { id: 3, size: "L", color: "Black", stock: 15 },
      { id: 4, size: "XL", color: "Black", stock: 15 },
      { id: 5, size: "S", color: "White", stock: 15 },
      { id: 6, size: "M", color: "White", stock: 15 },
      { id: 7, size: "L", color: "White", stock: 15 },
      { id: 8, size: "XL", color: "White", stock: 15 },
      { id: 9, size: "S", color: "Gray", stock: 15 },
      { id: 10, size: "M", color: "Gray", stock: 15 },
      { id: 11, size: "L", color: "Gray", stock: 15 },
      { id: 12, size: "XL", color: "Gray", stock: 15 },
    ],
  },
  {
    id: 8,
    name: "High-Top Canvas Sneakers",
    description: "Classic canvas sneakers",
    price: 119.99,
    discountPrice: 89.99,
    brand: "StepUp",
    stock: 45,
    imageUrl: fallbackImages.sneaker,
    rating: 4.4,
    reviewCount: 156,
    category: { id: 2, name: "Clothing", parent: null },
    variants: [
      { id: 13, size: "8", color: "Black", stock: 15 },
      { id: 14, size: "9", color: "Black", stock: 15 },
      { id: 15, size: "10", color: "Black", stock: 15 },
      { id: 16, size: "11", color: "Black", stock: 15 },
      { id: 17, size: "8", color: "White", stock: 15 },
      { id: 18, size: "9", color: "White", stock: 15 },
      { id: 19, size: "10", color: "White", stock: 15 },
      { id: 20, size: "11", color: "White", stock: 15 },
    ],
  },
  {
    id: 9,
    name: "Retro Coffee Maker",
    description: "Classic style coffee maker",
    price: 199.99,
    discountPrice: 149.99,
    brand: "BrewMaster",
    stock: 25,
    imageUrl: fallbackImages.coffee,
    rating: 4.4,
    reviewCount: 178,
    category: { id: 3, name: "Home", parent: null },
    variants: [],
  },
  {
    id: 10,
    name: "Artisan Ceramic Vase",
    description: "Handcrafted ceramic vase",
    price: 39.99,
    discountPrice: 29.99,
    brand: "Artisan",
    stock: 49,
    imageUrl: fallbackImages.vase,
    rating: 4.5,
    reviewCount: 156,
    category: { id: 3, name: "Home", parent: null },
    variants: [],
  },
  {
    id: 11,
    name: "Mystery of the Night",
    description: "Bestselling mystery novel",
    price: 19.99,
    discountPrice: 14.99,
    brand: "PenPress",
    stock: 80,
    imageUrl: fallbackImages.book,
    rating: 4.2,
    reviewCount: 189,
    category: { id: 4, name: "Books", parent: null },
    variants: [],
  },
  {
    id: 12,
    name: "Canvas Daypack",
    description: "Everyday canvas backpack",
    price: 69.99,
    discountPrice: 49.99,
    brand: "CarryAll",
    stock: 39,
    imageUrl: fallbackImages.daypack,
    rating: 4.3,
    reviewCount: 345,
    category: { id: 5, name: "Accessories", parent: null },
    variants: [
      { id: 21, size: "One Size", color: "Black", stock: 15 },
      { id: 22, size: "One Size", color: "Navy", stock: 15 },
      { id: 23, size: "One Size", color: "Tan", stock: 15 },
    ],
  },
];

export const initialProducts = RAW_FALLBACK_PRODUCTS.map(normalizeProduct);
let productCache = [...initialProducts];

export function getCachedProduct(id) {
  return productCache.find((p) => String(p.id) === String(id));
}

export async function getProducts() {
  try {
    const rows = await request("/api/products", { timeout: 8000 });
    if (Array.isArray(rows) && rows.length > 0) {
      productCache = rows.map(normalizeProduct);
    }
    return productCache;
  } catch {
    return productCache;
  }
}

export async function getProduct(id) {
  try {
    const row = await request(`/api/products/${id}`, { timeout: 8000 });
    const product = normalizeProduct(row);
    productCache = [...productCache.filter((p) => p.id !== product.id), product];
    return product;
  } catch (err) {
    const cached = getCachedProduct(id);
    if (cached) return cached;
    throw err;
  }
}

export async function getCategories() {
  try {
    const rows = await request("/api/categories", { timeout: 8000 });
    const list = (Array.isArray(rows) ? rows : [])
      .filter((c) => !c.parent)
      .map((c) => (c.name === "Home" ? "Home & Living" : c.name));
    return list.length ? list : categories;
  } catch {
    return categories;
  }
}

export async function register({ name, fullName, email, password }) {
  await request("/api/auth/register", {
    method: "POST",
    timeout: 30000,
    body: JSON.stringify({ fullName: fullName || name, email, password }),
  });
  return login({ email, password });
}

export async function login({ email, password }) {
  const data = await request("/api/auth/login", {
    method: "POST",
    timeout: 30000,
    body: JSON.stringify({ email, password }),
  });
  localStorage.setItem("sw_token", data.token);
  return {
    token: data.token,
    name: data.fullName,
    displayName: data.fullName,
    email: data.email,
    role: data.role,
    preferences: "All collections",
  };
}

export async function updateProfile(profile) {
  // The current Spring API has no profile update endpoint; retain editable profile preferences locally.
  const saved = {
    ...JSON.parse(localStorage.getItem("marketto-profile") || "{}"),
    ...profile,
  };
  localStorage.setItem("marketto-profile", JSON.stringify(saved));
  return saved;
}

export function logout() {
  localStorage.removeItem("sw_token");
}

function normalizeCart(cart) {
  return (cart?.items || []).map((item) => {
    const product = normalizeProduct(item.product);
    const variant = item.variant ? variantName(item.variant) : "Standard";
    return {
      id: item.id,
      productId: product.id,
      product,
      quantity: item.quantity,
      variant,
    };
  });
}

export async function getCart() {
  return normalizeCart(await request("/api/cart", { timeout: 15000 }));
}

export async function addToCart(productId, quantity = 1, variant = "") {
  let product = productCache.find((p) => String(p.id) === String(productId));
  if (!product) product = await getProduct(productId);
  const selectedVariant = product.variantRecords?.find(
    (v) => v.label === variant,
  );
  const cart = await request("/api/cart/add", {
    method: "POST",
    timeout: 30000,
    body: JSON.stringify({
      productId: Number(productId),
      quantity,
      variantId: selectedVariant?.id ?? null,
    }),
  });
  return normalizeCart(cart);
}

export async function updateCart(id, quantity) {
  return normalizeCart(
    await request(`/api/cart/update/${id}`, {
      method: "PUT",
      timeout: 30000,
      body: JSON.stringify({ quantity }),
    }),
  );
}

export async function removeFromCart(id) {
  return normalizeCart(
    await request(`/api/cart/remove/${id}`, {
      method: "DELETE",
      timeout: 30000,
    }),
  );
}

export function shippingCost(subtotal) {
  return subtotal >= 75 ? 0 : 6.99;
}

const shippingText = (address) =>
  typeof address === "string" ? address : JSON.stringify(address);

export async function checkout(address) {
  return request("/api/orders/checkout", {
    method: "POST",
    timeout: 30000,
    body: JSON.stringify({ shippingAddress: shippingText(address) }),
  });
}

export async function getOrders() {
  const rows = await request("/api/orders", { timeout: 15000 });
  return (Array.isArray(rows) ? rows : []).map((order) => {
    const items = (order.items || []).map((item) => ({
      id: item.id,
      quantity: item.quantity,
      variant: item.variant ? variantName(item.variant) : "Standard",
      product: normalizeProduct(item.product),
    }));
    const total = Number(order.totalAmount || 0);
    const shipping = Number(order.shippingCost || 0);
    let address = {};
    try {
      address = JSON.parse(order.shippingAddress || "{}");
    } catch {
      const [street = "", city = "", country = ""] = String(
        order.shippingAddress || "",
      )
        .split(",")
        .map((s) => s.trim());
      address = { street, city, country };
    }
    return {
      id: `MKT-${String(order.id).padStart(8, "0")}`,
      date: order.createdAt,
      status: order.status,
      items,
      address,
      subtotal: total - shipping,
      shipping,
      total,
    };
  });
}
