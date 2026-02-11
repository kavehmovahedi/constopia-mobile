/**
 * Themed Button component with rate limiting to prevent double-taps.
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
} from 'react-native';
import { useThemeColor } from '../../hooks/use-theme-color';
import { Spacing, BorderRadius, Typography, Colors } from '../../constants/theme';
import { useRateLimitedCallback } from '../../hooks/use-rate-limited-callback';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<TouchableOpacityProps, 'onPress'> {
  /** Button text */
  title: string;
  /** Button variant */
  variant?: ButtonVariant;
  /** Button size */
  size?: ButtonSize;
  /** Show loading spinner */
  loading?: boolean;
  /** Disable the button */
  disabled?: boolean;
  /** Press handler */
  onPress?: () => void;
  /** Left icon component */
  leftIcon?: React.ReactNode;
  /** Right icon component */
  rightIcon?: React.ReactNode;
  /** Prevent double-tap cooldown in ms (0 to disable) */
  rateLimitMs?: number;
  /** Full width button */
  fullWidth?: boolean;
  /** Custom container style */
  style?: ViewStyle;
  /** Custom text style */
  textStyle?: TextStyle;
}

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  onPress,
  leftIcon,
  rightIcon,
  rateLimitMs = 500,
  fullWidth = false,
  style,
  textStyle,
  ...props
}: ButtonProps): React.ReactElement {
    // Get theme colors
    const buttonPrimary = useThemeColor({}, 'buttonPrimary');
    const buttonPrimaryText = useThemeColor({}, 'buttonPrimaryText');
    const buttonSecondary = useThemeColor({}, 'buttonSecondary');
    const buttonSecondaryText = useThemeColor({}, 'buttonSecondaryText');
    const buttonDisabled = useThemeColor({}, 'buttonDisabled');
    const buttonDisabledText = useThemeColor({}, 'buttonDisabledText');
    const primary = useThemeColor({}, 'primary');
    const text = useThemeColor({}, 'text');
    
    // Rate limit the press handler
    const { call: rateLimitedPress } = useRateLimitedCallback(
        () => onPress?.(),
        { limit: 1, window: rateLimitMs }
    );
    
    const handlePress = () => {
        if (disabled || loading) return;
        
        if (rateLimitMs > 0) {
        rateLimitedPress();
        } else {
        onPress?.();
        }
    };
    
    // Get styles based on variant
    const getBackgroundColor = (): string => {
        if (disabled) return buttonDisabled;
        
        switch (variant) {
        case 'primary':
            return buttonPrimary;
        case 'secondary':
            return buttonSecondary;
        case 'outline':
        case 'ghost':
            return 'transparent';
        default:
            return buttonPrimary;
        }
    };
    
    const getTextColor = (): string => {
        if (disabled) return buttonDisabledText;
        
        switch (variant) {
        case 'primary':
            return buttonPrimaryText;
        case 'secondary':
            return buttonSecondaryText;
        case 'outline':
            return text;
        case 'ghost':
            return text;
        default:
            return buttonPrimaryText;
        }
    };
    
    const getBorderColor = (): string | undefined => {
        if (variant === 'outline') {
            return disabled ? buttonDisabled : text;
        }
        return undefined;
    };
    
    // Get size styles
    const getSizeStyles = (): { container: ViewStyle; text: TextStyle } => {
        switch (size) {
        case 'sm':
            return {
            container: {
                paddingVertical: Spacing.sm,
                paddingHorizontal: Spacing.md,
            },
            text: {
                fontSize: Typography.sizes.sm,
            },
            };
        case 'lg':
            return {
            container: {
                paddingVertical: Spacing.lg,
                paddingHorizontal: Spacing.xl,
            },
            text: {
                fontSize: Typography.sizes.lg,
            },
            };
        case 'md':
        default:
            return {
            container: {
                paddingVertical: Spacing.md,
                paddingHorizontal: Spacing.lg,
            },
            text: {
                fontSize: Typography.sizes.md,
            },
            };
        }
    };
    
    const sizeStyles = getSizeStyles();
    
    return (
        <TouchableOpacity
            {...props}
            onPress={handlePress}
            disabled={disabled || loading}
            activeOpacity={0.7}
            style={[
                styles.container,
                sizeStyles.container,
                {
                backgroundColor: getBackgroundColor(),
                borderColor: getBorderColor(),
                borderWidth: variant === 'outline' ? 1 : 0,
                },
                fullWidth && styles.fullWidth,
                style,
            ]}
        >
        {loading ? (
            <ActivityIndicator
                size="small"
                color={getTextColor()}
                style={styles.loader}
            />
        ) : (
            <>
                {leftIcon && <>{leftIcon}</>}
                <Text
                    style={[
                    styles.text,
                    sizeStyles.text,
                    { color: getTextColor() },
                    leftIcon ? styles.textWithLeftIcon : undefined,
                    rightIcon ? styles.textWithRightIcon : undefined,
                    textStyle,
                    ]}
                >
                    {title}
                </Text>
                {rightIcon && <>{rightIcon}</>}
            </>
        )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.md,
  },
  fullWidth: {
    width: '100%',
  },
  text: {
    fontWeight: Typography.weights.semibold,
    textAlign: 'center',
  },
  textWithLeftIcon: {
    marginLeft: Spacing.sm,
  },
  textWithRightIcon: {
    marginRight: Spacing.sm,
  },
  loader: {
    marginVertical: 2,
  },
});
