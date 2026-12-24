import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_STORE_STATE } from '../config/siteConfig';
import type {
  CartItem,
  CategoryConfig,
  FarmContentConfig,
  OrderRecord,
  OrderStatus,
  Product,
  PromotionRule,
  StockLogEntry,
  StoreSettings,
  StoreState,
} from '../types/store';
import { clearStoredMedia } from '../utils/mediaDb';
import { calculateCartSummary, formatMoney, type CartPricingSummary } from '../utils/pricingEngine';

const STORE_STORAGE_KEY = 'field_and_flock_store_v1';
const CART_STORAGE_KEY = 'field_and_flock_cart_v1';

interface StoreContextValue {
  state: StoreState;
  cart: CartItem[];
  cartSummary: CartPricingSummary;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (productId: string, variantId: string, quantity?: number) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  updateCartVariant: (cartItemId: string, variantId: string) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  formatPrice: (amount: number) => string;
  submitDemoOrder: (
    payload: Omit<OrderRecord, 'id' | 'orderNumber' | 'createdAt' | 'status' | 'isDemoRecord'>
  ) => OrderRecord;
  buildWhatsAppOrderUrl: (order: OrderRecord) => string;
  buildDirectWhatsAppUrl: (text: string) => string;
  // Admin mutations
  upsertProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  toggleProductEnabled: (productId: string) => void;
  adjustStock: (productId: string, newStockUnits: number, reason: string) => void;
  updateCategory: (category: CategoryConfig) => void;
  upsertPromotion: (promo: PromotionRule) => void;
  deletePromotion: (promoId: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateContent: (content: FarmContentConfig) => void;
  updateSettings: (settings: StoreSettings) => void;
  resetDemoData: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function migrateAssetUrl(url: string): string {
  if (typeof url !== 'string') return url;
  if (url.startsWith('/assets/') && /\.(jpe?g|png)$/i.test(url)) {
    return url.replace(/^\/assets\//, '/images/').replace(/\.(jpe?g|png)$/i, '.webp');
  }
  return url;
}

function loadPersistedStore(): StoreState {
  try {
    const raw = localStorage.getItem(STORE_STORAGE_KEY);
    if (!raw) return DEFAULT_STORE_STATE;
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    const rawContent = { ...DEFAULT_STORE_STATE.content, ...(parsed.content ?? {}) };
    const migratedContent: FarmContentConfig = {
      ...rawContent,
      farmStoryImage: migrateAssetUrl(rawContent.farmStoryImage),
      bulkSectionImage: migrateAssetUrl(rawContent.bulkSectionImage),
      processSteps: rawContent.processSteps.map((s) => ({ ...s, image: migrateAssetUrl(s.image) })),
      teamMembers: rawContent.teamMembers.map((m) => ({ ...m, image: migrateAssetUrl(m.image) })),
    };
    const migratedCategories = (parsed.categories ?? DEFAULT_STORE_STATE.categories).map((c) => ({
      ...c,
      image: migrateAssetUrl(c.image),
    }));
    const migratedProducts = (parsed.products ?? DEFAULT_STORE_STATE.products).map((p) => ({
      ...p,
      images: p.images.map(migrateAssetUrl),
    }));

    const mergedSettings: StoreSettings = {
      ...DEFAULT_STORE_STATE.settings,
      ...(parsed.settings ?? {}),
    };
    if (mergedSettings.whatsappNumber === '910000000000') {
      mergedSettings.whatsappNumber = DEFAULT_STORE_STATE.settings.whatsappNumber;
    }
    if (mergedSettings.phoneDisplay === '+91 00000 00000 (Demo)') {
      mergedSettings.phoneDisplay = DEFAULT_STORE_STATE.settings.phoneDisplay;
    }

    return {
      settings: mergedSettings,
      content: migratedContent,
      categories: migratedCategories,
      products: migratedProducts,
      promotions: parsed.promotions ?? DEFAULT_STORE_STATE.promotions,
      orders: parsed.orders ?? DEFAULT_STORE_STATE.orders,
      stockLogs: parsed.stockLogs ?? DEFAULT_STORE_STATE.stockLogs,
    };
  } catch {
    return DEFAULT_STORE_STATE;
  }
}

function loadPersistedCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(loadPersistedStore);
  const [cart, setCart] = useState<CartItem[]>(loadPersistedCart);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota exceptions gracefully
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota exceptions gracefully
    }
  }, [cart]);

  const cartSummary = useMemo(
    () => calculateCartSummary(cart, state.products, state.promotions),
    [cart, state.products, state.promotions]
  );

  const formatPrice = (amount: number) => formatMoney(amount, state.settings.currencySymbol);

  const addToCart = (productId: string, variantId: string, quantity = 1) => {
    const safeQty = Math.max(1, Math.round(quantity));
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === productId && item.variantId === variantId
      );
      if (existing) {
        return prev.map((item) =>
          item.id === existing.id ? { ...item, quantity: item.quantity + safeQty } : item
        );
      }
      return [
        ...prev,
        {
          id: `cart_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          productId,
          variantId,
          quantity: safeQty,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const updateCartQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== cartItemId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.id === cartItemId ? { ...item, quantity: Math.max(1, Math.round(quantity)) } : item
      )
    );
  };

  const updateCartVariant = (cartItemId: string, variantId: string) => {
    setCart((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, variantId } : item))
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const clearCart = () => setCart([]);

  const submitDemoOrder: StoreContextValue['submitDemoOrder'] = (payload) => {
    const prefix =
      payload.type === 'bulk' ? 'FF-BULK' : payload.type === 'live-bird-enquiry' ? 'FF-BIRD' : 'FF-DEMO';
    const order: OrderRecord = {
      ...payload,
      id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      orderNumber: `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      status: 'NEW',
      isDemoRecord: true,
    };
    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
    }));
    return order;
  };

  const buildDirectWhatsAppUrl = (text: string) => {
    const rawDigits = state.settings.whatsappNumber.replace(/[^\d]/g, '');
    const digits = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
    const encoded = encodeURIComponent(text);
    return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  };

  const buildWhatsAppOrderUrl = (order: OrderRecord) => {
    const sym = state.settings.currencySymbol;
    const header =
      order.type === 'bulk'
        ? `*${state.settings.brandName} — WHOLESALE / BULK ENQUIRY (DEMO)*`
        : order.type === 'live-bird-enquiry'
          ? `*${state.settings.brandName} — LIVE BIRD AVAILABILITY ENQUIRY (DEMO)*`
          : `*${state.settings.brandName} — NEW ORDER DRAFT (DEMO)*`;

    const lines: string[] = [
      header,
      `Ref: ${order.orderNumber}`,
      `Customer: ${order.customerName}${order.businessName ? ` (${order.businessName})` : ''}`,
      `Phone: ${order.phone}`,
      `Fulfillment: ${order.fulfillmentMethod === 'pickup' ? 'Farm Pickup' : 'Morning Delivery'}`,
    ];

    if (order.supplyCadence) {
      lines.push(`Supply Cadence: ${order.supplyCadence.toUpperCase()}`);
    }

    lines.push('', '*Items Requested:*');
    for (const item of order.items) {
      const discText =
        item.lineDiscount > 0 ? ` (Saved ${formatMoney(item.lineDiscount, sym)})` : '';
      lines.push(
        `• ${item.productName} — ${item.variantLabel} × ${item.quantity} = ${formatMoney(
          item.lineTotal,
          sym
        )}${discText}`
      );
    }

    lines.push(
      '',
      `Subtotal: ${formatMoney(order.subtotal, sym)}`,
      `Discounts Applied: -${formatMoney(order.discountTotal, sym)}`,
      `*Estimated Total: ${formatMoney(order.estimatedTotal, sym)}*`,
      '',
      `Address: ${order.address || 'Farm Pickup'}`,
      `PIN Code: ${order.pinCode || 'N/A'}`
    );

    if (order.notes.trim()) {
      lines.push(`Notes: ${order.notes.trim()}`);
    }

    lines.push(
      '',
      '_(Frontend demo order draft — confirm final stock & delivery slot directly with the farm.)_'
    );

    return buildDirectWhatsAppUrl(lines.join('\n'));
  };

  const upsertProduct = (product: Product) => {
    setState((prev) => {
      const exists = prev.products.some((p) => p.id === product.id);
      const products = exists
        ? prev.products.map((p) => (p.id === product.id ? product : p))
        : [product, ...prev.products];
      return { ...prev, products };
    });
  };

  const deleteProduct = (productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
  };

  const toggleProductEnabled = (productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, enabled: !p.enabled } : p
      ),
    }));
  };

  const adjustStock = (productId: string, newStockUnits: number, reason: string) => {
    setState((prev) => {
      const target = prev.products.find((p) => p.id === productId);
      if (!target) return prev;
      const safeStock = Math.max(0, Math.round(newStockUnits));
      const deltaUnits = safeStock - target.stockUnits;
      const log: StockLogEntry = {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        productId: target.id,
        productName: target.name,
        deltaUnits,
        newStockUnits: safeStock,
        reason: reason || 'Manual admin adjustment',
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId
            ? { ...p, stockUnits: safeStock, available: safeStock > 0 ? p.available : false }
            : p
        ),
        stockLogs: [log, ...prev.stockLogs].slice(0, 60),
      };
    });
  };

  const updateCategory = (category: CategoryConfig) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === category.id ? category : c)),
    }));
  };

  const upsertPromotion = (promo: PromotionRule) => {
    setState((prev) => {
      const exists = prev.promotions.some((p) => p.id === promo.id);
      const promotions = exists
        ? prev.promotions.map((p) => (p.id === promo.id ? promo : p))
        : [promo, ...prev.promotions];
      return { ...prev, promotions };
    });
  };

  const deletePromotion = (promoId: string) => {
    setState((prev) => ({
      ...prev,
      promotions: prev.promotions.filter((p) => p.id !== promoId),
    }));
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    }));
  };

  const updateContent = (content: FarmContentConfig) => {
    setState((prev) => ({ ...prev, content }));
  };

  const updateSettings = (settings: StoreSettings) => {
    setState((prev) => ({ ...prev, settings }));
  };

  const resetDemoData = async () => {
    localStorage.removeItem(STORE_STORAGE_KEY);
    localStorage.removeItem(CART_STORAGE_KEY);
    await clearStoredMedia();
    setState(DEFAULT_STORE_STATE);
    setCart([]);
  };

  return (
    <StoreContext.Provider
      value={{
        state,
        cart,
        cartSummary,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQuantity,
        updateCartVariant,
        removeFromCart,
        clearCart,
        formatPrice,
        submitDemoOrder,
        buildWhatsAppOrderUrl,
        buildDirectWhatsAppUrl,
        upsertProduct,
        deleteProduct,
        toggleProductEnabled,
        adjustStock,
        updateCategory,
        upsertPromotion,
        deletePromotion,
        updateOrderStatus,
        updateContent,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
