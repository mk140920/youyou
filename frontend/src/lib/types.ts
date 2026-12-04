export interface User {
  id: number;
  username: string;
  display_name: string;
  first_name: string;
  last_name: string;
  user_type: "particulier" | "vendeur_pro";
  city: string;
  avatar: string | null;
  bio: string;
  is_verified_seller: boolean;
  is_fast_responder?: boolean;
  sales_count: number;
  rating_avg: string;
  rating_count: number;
  favorites_count?: number;
  onboarding_completed?: boolean;
  created_at: string;
  email?: string;
}

export interface Listing {
  id: number;
  title: string;
  description?: string;
  price: number;
  size: string;
  category: string;
  condition: string;
  city: string;
  delivery_mode: "in_app" | "in_person";
  status: string;
  is_featured?: boolean;
  featured_until?: string | null;
  seller: User;
  primary_image: string | null;
  images?: { id: number; image: string; order: number }[];
  is_favorited?: boolean;
  favorites_count?: number;
  buyer_pending_transaction_id?: number | null;
  views_count?: number;
  created_at: string;
}

export interface Conversation {
  id: number;
  listing: number;
  listing_title: string;
  listing_price: number;
  listing_image: string | null;
  other_user: User;
  last_message: Message | null;
  unread_count: number;
  viewer_is_buyer?: boolean;
  buyer_pending_transaction_id?: number | null;
  updated_at: string;
  messages?: Message[];
}

export interface Message {
  id: number;
  sender: User;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Transaction {
  id: number;
  listing: Listing;
  buyer: User;
  seller: User;
  amount: number;
  commission: number;
  seller_amount: number;
  payment_method: string;
  status: string;
  phone_number: string;
  meeting_note: string;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: number;
  transaction: number;
  reviewer: User;
  seller: number;
  listing: number;
  listing_title: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface SellerStats {
  username: string;
  sales_count: number;
  active_listings: number;
  sold_listings: number;
  total_views: number;
  revenue_fcfa: number;
  rating_avg: string;
  rating_count: number;
  is_verified_seller: boolean;
  category_breakdown: Record<string, number>;
  size_breakdown: Record<string, number>;
  avg_response_minutes: number | null;
  is_fast_responder: boolean;
}

export interface ListingPromotion {
  id: number;
  listing_id: number;
  listing_title: string;
  listing_image: string | null;
  amount: number;
  payment_method: string;
  phone_number: string;
  featured_until: string;
  is_active: boolean;
  created_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface AuthTokens {
  access: string;
  refresh: string;
}
