/**
 * Theme configuration for Constopia mobile app.
 * Brand color: #ffd550 (golden yellow)
 * Supports light and dark modes with semantic color tokens.
 */

import { Platform } from 'react-native';

// Brand colors
const brandPrimary = '#ffd550';
const brandPrimaryDark = '#e6c049'; // Slightly darker for dark mode accents
const brandSecondary = '#1a1a1a';

export const Colors = {
  // Brand colors (constant across themes)
  brand: {
    primary: brandPrimary,
    primaryDark: brandPrimaryDark,
    secondary: brandSecondary,
  },
  
  light: {
    // Base colors
    text: '#11181C',
    textSecondary: '#687076',
    textMuted: '#9BA1A6',
    background: '#ffffff',
    backgroundSecondary: '#f5f5f5',
    surface: '#ffffff',
    surfaceSecondary: '#f9fafb',
    
    // Brand
    tint: brandPrimary,
    primary: brandPrimary,
    primaryForeground: '#1a1a1a', // Dark text on yellow
    
    // Semantic colors
    error: '#dc2626',
    errorBackground: '#fef2f2',
    success: '#16a34a',
    successBackground: '#f0fdf4',
    warning: '#f59e0b',
    warningBackground: '#fffbeb',
    info: '#0ea5e9',
    infoBackground: '#f0f9ff',
    
    // UI elements
    border: '#e5e7eb',
    borderFocused: brandPrimary,
    icon: '#687076',
    iconActive: brandPrimary,
    
    // Navigation
    tabIconDefault: '#687076',
    tabIconSelected: brandPrimary,
    
    // Input fields
    inputBackground: '#ffffff',
    inputBorder: '#d1d5db',
    inputPlaceholder: '#9ca3af',
    
    // Buttons
    buttonPrimary: brandPrimary,
    buttonPrimaryText: '#1a1a1a',
    buttonSecondary: '#f3f4f6',
    buttonSecondaryText: '#374151',
    buttonDisabled: '#e5e7eb',
    buttonDisabledText: '#9ca3af',
  },
  
  dark: {
    // Base colors
    text: '#ECEDEE',
    textSecondary: '#9BA1A6',
    textMuted: '#687076',
    background: '#0a0a0a',
    backgroundSecondary: '#151718',
    surface: '#1a1a1a',
    surfaceSecondary: '#252525',
    
    // Brand
    tint: brandPrimary,
    primary: brandPrimary,
    primaryForeground: '#1a1a1a', // Dark text on yellow
    
    // Semantic colors
    error: '#ef4444',
    errorBackground: '#450a0a',
    success: '#22c55e',
    successBackground: '#052e16',
    warning: '#fbbf24',
    warningBackground: '#422006',
    info: '#38bdf8',
    infoBackground: '#082f49',
    
    // UI elements
    border: '#2d2d2d',
    borderFocused: brandPrimary,
    icon: '#9BA1A6',
    iconActive: brandPrimary,
    
    // Navigation
    tabIconDefault: '#9BA1A6',
    tabIconSelected: brandPrimary,
    
    // Input fields
    inputBackground: '#1a1a1a',
    inputBorder: '#3d3d3d',
    inputPlaceholder: '#6b7280',
    
    // Buttons
    buttonPrimary: brandPrimary,
    buttonPrimaryText: '#1a1a1a',
    buttonSecondary: '#2d2d2d',
    buttonSecondaryText: '#e5e7eb',
    buttonDisabled: '#1f1f1f',
    buttonDisabledText: '#4b5563',
  },
};

// Spacing scale (based on 4px grid)
export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

// Border radius
export const BorderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

// Typography
export const Typography = {
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    display: 40,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
} as const;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// Helper type for accessing theme colors
export type ThemeColors = typeof Colors.light | typeof Colors.dark;
export type ColorScheme = 'light' | 'dark';
