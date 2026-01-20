/**
 * Themed TextInput component with optional debounced onChange.
 */

import React, { useState, forwardRef } from 'react';
import {
  TextInput as RNTextInput,
  View,
  Text,
  StyleSheet,
  TextInputProps as RNTextInputProps,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useThemeColor } from '../../hooks/use-theme-color';
import { Spacing, BorderRadius, Typography } from '../../constants/theme';
import { useDebouncedCallback } from '../../hooks/use-debounced-callback';

interface TextInputProps extends Omit<RNTextInputProps, 'onChangeText'> {
  /** Label text displayed above the input */
  label?: string;
  /** Error message displayed below the input */
  error?: string;
  /** Helper text displayed below the input */
  helperText?: string;
  /** Called when text changes */
  onChangeText?: (text: string) => void;
  /** Debounce delay in ms for onChangeText (0 to disable) */
  debounceMs?: number;
  /** Left icon/element */
  leftElement?: React.ReactNode;
  /** Right icon/element */
  rightElement?: React.ReactNode;
  /** Custom container style */
  containerStyle?: ViewStyle;
  /** Custom input container style */
  inputContainerStyle?: ViewStyle;
  /** Custom input style */
  inputStyle?: TextStyle;
  /** Whether the input is disabled */
  disabled?: boolean;
}

export const TextInput = forwardRef<RNTextInput, TextInputProps>(
  (
    {
      label,
      error,
      helperText,
      onChangeText,
      debounceMs = 0,
      leftElement,
      rightElement,
      containerStyle,
      inputContainerStyle,
      inputStyle,
      disabled = false,
      secureTextEntry,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [localValue, setLocalValue] = useState(props.value || props.defaultValue || '');
    
    // Theme colors
    const textColor = useThemeColor({}, 'text');
    const textSecondary = useThemeColor({}, 'textSecondary');
    const inputBackground = useThemeColor({}, 'inputBackground');
    const inputBorder = useThemeColor({}, 'inputBorder');
    const borderFocused = useThemeColor({}, 'borderFocused');
    const placeholderColor = useThemeColor({}, 'inputPlaceholder');
    const errorColor = useThemeColor({}, 'error');
    const backgroundColor = useThemeColor({}, 'background');
    
    // Debounced change handler
    const { call: debouncedOnChange } = useDebouncedCallback(
      (text: string) => onChangeText?.(text),
      { wait: debounceMs }
    );
    
    const handleChangeText = (text: string) => {
      setLocalValue(text);
      
      if (debounceMs > 0) {
        debouncedOnChange(text);
      } else {
        onChangeText?.(text);
      }
    };
    
    const getBorderColor = (): string => {
      if (error) return errorColor;
      if (isFocused) return borderFocused;
      return inputBorder;
    };
    
    return (
      <View style={[styles.container, containerStyle]}>
        {label && (
          <Text style={[styles.label, { color: textColor }]}>{label}</Text>
        )}
        
        <View
          style={[
            styles.inputContainer,
            {
              backgroundColor: disabled ? backgroundColor : inputBackground,
              borderColor: getBorderColor(),
            },
            isFocused && styles.inputContainerFocused,
            error && styles.inputContainerError,
            disabled && styles.inputContainerDisabled,
            inputContainerStyle,
          ]}
        >
          {leftElement && (
            <View style={styles.leftElement}>{leftElement}</View>
          )}
          
          <RNTextInput
            ref={ref}
            {...props}
            value={props.value !== undefined ? props.value : localValue}
            onChangeText={handleChangeText}
            onFocus={(e) => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            editable={!disabled}
            secureTextEntry={secureTextEntry}
            placeholderTextColor={placeholderColor}
            style={[
              styles.input,
              { color: textColor },
              leftElement ? styles.inputWithLeftElement : undefined,
              rightElement ? styles.inputWithRightElement : undefined,
              disabled ? styles.inputDisabled : undefined,
              inputStyle,
            ]}
          />
          
          {rightElement && (
            <View style={styles.rightElement}>{rightElement}</View>
          )}
        </View>
        
        {(error || helperText) && (
          <Text
            style={[
              styles.helperText,
              { color: error ? errorColor : textSecondary },
            ]}
          >
            {error || helperText}
          </Text>
        )}
      </View>
    );
  }
);

TextInput.displayName = 'TextInput';

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    marginBottom: Spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    minHeight: 48,
  },
  inputContainerFocused: {
    borderWidth: 2,
  },
  inputContainerError: {
    borderWidth: 2,
  },
  inputContainerDisabled: {
    opacity: 0.6,
  },
  input: {
    flex: 1,
    fontSize: Typography.sizes.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  inputWithLeftElement: {
    paddingLeft: Spacing.xs,
  },
  inputWithRightElement: {
    paddingRight: Spacing.xs,
  },
  inputDisabled: {
    opacity: 0.6,
  },
  leftElement: {
    paddingLeft: Spacing.md,
  },
  rightElement: {
    paddingRight: Spacing.md,
  },
  helperText: {
    fontSize: Typography.sizes.xs,
    marginTop: Spacing.xs,
  },
});
