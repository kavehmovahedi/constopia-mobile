/**
 * Authentication types matching the Laravel backend.
 * Mirrors the MobileAuthController response structure.
 */

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  phone_no?: string;
  role: UserRole | null;
  preferred_currency: string | null;
  default_timezone: string | null;
  app_language: string | null;
  onboarding_completed: boolean;
  email_verified: boolean;
  business_account: BusinessAccount | null;
  permissions: BusinessAccountPermissions | null;
  app_permissions: AppPermissions;
  available_business_accounts: AvailableBusinessAccount[];
}

export interface BusinessAccount {
  id: number;
  name: string;
  logo_url: string | null;
  type: BusinessAccountType;
  status: AccountStatus;
}

export interface AvailableBusinessAccount {
  id: number;
  name: string;
  logo_url: string | null;
}

export interface BusinessAccountPermissions {
  role: string;
  can_view: boolean;
  can_edit_profile: boolean;
  can_delete_users: boolean;
  can_add_users: boolean;
  can_manage_account: boolean;
  can_invite_users: boolean;
  can_remove_account: boolean;
  can_transfer_ownership: boolean;
  can_manage_permissions: boolean;
  can_manage_settings: boolean;
  can_manage_roles: boolean;
  can_manage_billing: boolean;
  can_manage_notifications: boolean;
  can_manage_pricing: boolean;
  can_manage_stock: boolean;
}

export interface AppPermissions {
  can_access_admin: boolean;
  projects: boolean;
  materials_offerings: boolean;
  service_offerings: boolean;
  labor_offerings: boolean;
  tools_offerings: boolean;
  shipping_enabled: boolean;
}

export interface AuthState {
  user: User | null;
  business_account: BusinessAccount | null;
  acting_as?: User | BusinessAccount | null;
  viewer_mode?: {
    id?: number;
    type?: string;
  };
  notifications_count: number;
}

export interface Wallet {
  balance_cents: number;
  currency: string;
}

// Enums
export enum UserRole {
  SuperAdmin = 'super_admin',
  Admin = 'admin',
  Vendor = 'vendor',
  Logistics = 'logistics',
  Customer = 'customer',
}

export enum AccountStatus {
  Active = 'active',
  Inactive = 'inactive',
  Suspended = 'suspended',
  Pending = 'pending',
}

export enum BusinessAccountType {
  Contractor = 'contractor',
  Supplier = 'supplier',
  Logistics = 'logistics',
  Client = 'client',
}

// API Request/Response types
export interface LoginRequest {
  email: string;
  password: string;
  device_name?: string;
}

export interface LoginResponse {
  token: string;
  token_type: 'Bearer';
  user?: User; // Included in register response
}

export interface RegisterRequest {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface UserResponse {
  user: User;
}

export interface SwitchBusinessAccountRequest {
  business_account_id: number;
}

export interface ApiValidationError {
  message: string;
  errors: Record<string, string[]>;
}
