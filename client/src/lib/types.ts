export type Pricing = 'free' | 'paid' | 'freemium' | 'open-source';
export type Platform = 'windows' | 'macos' | 'linux' | 'android' | 'ios' | 'web';
export type Role = 'user' | 'editor' | 'admin' | 'superadmin';

export interface User {
  id: number; name: string; email: string; role: Role;
  avatar_url: string | null; bio: string | null; theme: string; created_at: string;
}

export interface Resource {
  id: number; name: string; slug: string; short_description: string; overview: string | null;
  category_id: number; subcategory_id: number | null; also_in: number[];
  platforms: Platform[]; pricing: Pricing;
  website_url: string; download_url: string | null; docs_url: string | null; logo_url: string | null; brand_color?: string | null;
  screenshots: string[]; tags: string[];
  is_featured: boolean; is_trending: boolean; is_editors_choice: boolean;
  status: 'published' | 'draft'; popularity_boost: number; views: number; clicks: number;
  link_status: 'unknown' | 'ok' | 'broken'; link_status_detail: string | null; last_verified_at: string | null;
  created_at: string; updated_at: string;
  category_name: string; category_slug: string; category_color: string; category_icon: string; category_image: string | null;
  subcategory_name: string | null; subcategory_slug: string | null;
}

export interface ResourceDetail extends Resource {
  alternatives: Resource[];
  also_in_subcategories: { name: string; slug: string; category_name: string; category_slug: string }[];
  is_favorite: boolean;
}

export interface Paged<T> { items: T[]; total: number; page: number; pages: number; limit: number }

export interface SubcategoryLite { id: number; name: string; slug: string; is_visible?: boolean; display_order?: number; resource_count?: number; description?: string | null }

export interface Category {
  id: number; name: string; slug: string; tagline: string | null; description: string | null;
  icon: string; color: string; image_url: string | null; image_credit: string | null;
  is_visible: boolean; display_order: number; seo_title: string | null; seo_description: string | null;
  resource_count: number; subcategory_count?: number; subcategories: SubcategoryLite[];
}

export interface Subcategory {
  id: number; category_id: number; name: string; slug: string; description: string | null;
  is_visible: boolean; display_order: number; resource_count: number;
  category_name: string; category_slug?: string; category_color: string; category_icon?: string; category_image?: string | null;
  siblings?: SubcategoryLite[];
}

export interface Collection {
  id: number; name: string; description: string | null; is_public: boolean; is_featured: boolean;
  cover_url: string | null; item_count: number; resource_ids?: number[]; items?: Resource[];
  owner_name?: string; created_at: string; updated_at?: string;
  preview?: { name: string; slug: string; website_url: string; logo_url: string | null; brand_color?: string | null }[];
}

export interface Settings {
  site: {
    name: string; shortName: string; tagline: string; description: string; contactEmail: string; developer: string;
    socials: { github: string; linkedin: string; instagram: string; x: string; youtube: string };
  };
  seo: { titleTemplate: string; defaultTitle: string; description: string; keywords: string; ogImage: string };
  home: {
    heroBadge: string; heroTitle: string; heroSubtitle: string; heroImage?: string; heroImageCredit?: string;
    sections: Record<string, boolean>;
  };
  theme: { defaultMode: import('@/context/theme').Mode; defaultAccent: import('@/context/theme').Accent };
  gameStores: { stores: GameStore[] };
}

export interface HomeData {
  featured: Resource[]; trending: Resource[]; games: Resource[]; ai: Resource[]; recent: Resource[];
  downloads: Resource[]; editorsChoice: Resource[]; openSource: Resource[]; security: Resource[];
  categories: (Category & { subcategory_count: number })[]; collections: Collection[];
}

export interface Stats {
  resources: number; categories: number; subcategories: number; clicks: number; open_source: number;
  free: number; users: number; last_verified_at: string | null;
}

export interface GameStore { id: string; name: string; type: 'official' | 'reseller'; url?: string; host?: string }
export interface GameSetup {
  id: number; name: string; slug: string; short_description: string; website_url: string; download_url: string | null;
  logo_url: string | null; brand_color: string | null; pricing: Pricing; platforms: Platform[]; is_trending: boolean;
  is_editors_choice: boolean; clicks: number; genre: string | null; genre_slug: string | null; category_color: string;
}
