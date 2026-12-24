export type CategoryId =
  | 'farm-eggs'
  | 'country-eggs'
  | 'specialty-eggs'
  | 'chicken'
  | 'live-birds'
  | 'bulk-supply'
  | string;

export type ProductKind = 'egg' | 'poultry' | 'live-bird';

export type OrderStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'CONFIRMED'
  | 'PACKING'
  | 'OUT_FOR_DELIVERY'
  | 'COMPLETED'
  | 'CANCELLED';

export interface ProductVariant {
  id: string;
  label: string;
  subtitle?: string;
  /** Number of base units (e.g., 1, 6, 12, 30, 90 eggs; or 0.5, 1, 1.5 kg) */
  unitMultiplier: number;
  /** Optional explicit price for this pack/weight, overriding basePrice * unitMultiplier */
  priceOverride?: number;
  weightKg?: number;
  enabled: boolean;
}

export interface BulkDiscountTier {
  id: string;
  label: string;
  /** Minimum base units (e.g. eggs, kg, birds) required to unlock this tier */
  minUnits: number;
  maxUnits?: number | null;
  discountType: 'percentage' | 'fixed_per_unit';
  discountValue: number;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  categoryId: CategoryId;
  productType: ProductKind;
  shortDescription: string;
  description: string;
  images: string[];
  enabled: boolean;
  featured: boolean;
  baseUnitLabel: string;
  /** Standard selling price per 1 base unit (editable demo price) */
  basePrice: number;
  /** Optional product-level sale price per 1 base unit */
  salePrice?: number | null;
  /** Optional manual benchmark price per 1 base unit (not live market feed) */
  marketReferencePrice?: number | null;
  minimumOrderQty: number;
  variants: ProductVariant[];
  discountTiers: BulkDiscountTier[];
  /** Stock tracked in base units (eggs, kg, or birds) */
  stockUnits: number;
  lowStockThreshold: number;
  available: boolean;
  enquiryOnly?: boolean;
  qualityNotes: string[];
  deliveryInfo: string;
}

export interface CategoryConfig {
  id: CategoryId;
  slug: string;
  name: string;
  eyebrow: string;
  description: string;
  image: string;
  enabled: boolean;
  routePath: string;
}

export interface PromotionRule {
  id: string;
  name: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  appliesTo: 'all' | 'category' | 'products';
  targetIds: string[];
  startDate: string;
  endDate: string;
  enabled: boolean;
}

export interface StockLogEntry {
  id: string;
  productId: string;
  productName: string;
  deltaUnits: number;
  newStockUnits: number;
  reason: string;
  createdAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
}

export interface OrderLineItem {
  productId: string;
  productName: string;
  variantLabel: string;
  quantity: number;
  baseUnitsTotal: number;
  unitPriceOriginal: number;
  unitPriceFinal: number;
  lineSubtotal: number;
  lineDiscount: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  type: 'retail' | 'bulk' | 'live-bird-enquiry';
  createdAt: string;
  customerName: string;
  businessName?: string;
  phone: string;
  address: string;
  pinCode: string;
  fulfillmentMethod: 'delivery' | 'pickup';
  supplyCadence?: 'one-time' | 'daily' | 'weekly';
  notes: string;
  items: OrderLineItem[];
  subtotal: number;
  discountTotal: number;
  estimatedTotal: number;
  status: OrderStatus;
  isDemoRecord: true;
}

export interface TrustIndicator {
  id: string;
  eyebrow: string;
  title: string;
  detail: string;
}

export interface TimelineMilestone {
  id: string;
  phase: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  image: string;
  batchNote: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
}

export interface DemoTestimonial {
  id: string;
  author: string;
  context: string;
  quote: string;
  productBought: string;
  isSampleDemo: true;
}

export interface FarmContentConfig {
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  trustIndicators: TrustIndicator[];
  farmIntroEyebrow: string;
  farmIntroHeadline: string;
  farmIntroParagraphs: string[];
  farmStoryImage: string;
  milestones: TimelineMilestone[];
  processSteps: ProcessStep[];
  teamMembers: TeamMember[];
  bulkSectionEyebrow: string;
  bulkSectionHeadline: string;
  bulkSectionBody: string;
  bulkSectionImage: string;
  testimonials: DemoTestimonial[];
  finalCtaHeadline: string;
  finalCtaSubtext: string;
}

export interface StoreSettings {
  brandName: string;
  tagline: string;
  logoUrl: string;
  whatsappNumber: string;
  contactEmail: string;
  phoneDisplay: string;
  address: string;
  deliveryAreas: string[];
  minimumOrderAmount: number;
  deliveryNotes: string;
  currencySymbol: string;
  currencyCode: string;
  socialInstagram: string;
  socialFacebook: string;
}

export interface StoreState {
  settings: StoreSettings;
  content: FarmContentConfig;
  categories: CategoryConfig[];
  products: Product[];
  promotions: PromotionRule[];
  orders: OrderRecord[];
  stockLogs: StockLogEntry[];
}
