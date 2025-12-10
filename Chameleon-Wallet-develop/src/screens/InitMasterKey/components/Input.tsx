import { Text, View } from '@components/core';
import { BaseTextInput } from '@src/components/core/BaseTextInput';
import { Row } from '@src/components/Row';
import { COLORS, FONTS, THEME } from '@src/styles';
import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';

const styles = StyleSheet.create({
  label: {
    color: COLORS.text1,
    fontFamily: FONTS.NAME.medium,
    fontSize: 14,
  },
  input: {
    marginTop: 15,
    marginBottom: 30,
    ...THEME.text.superMediumTextMotto,
  },
  left: {
    flex: 1,
    marginRight: 15,
  },
});

interface InputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  style?: StyleProp<ViewStyle>;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  rightComponent?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}
const Input = ({ label, value = '', onChangeText, placeholder, style, autoCapitalize = 'words', rightComponent, containerStyle }: InputProps) => {
  const input = (
    <BaseTextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      style={[style, !!rightComponent && styles.left]}
      autoCapitalize={autoCapitalize}
      rightComponent={rightComponent}
    />
  );

  return (
    <View style={[containerStyle, { gap: 8 }]}>
      {!!label && <Text style={styles.label}>{label}</Text>}
      {input}
    </View>
  );
};

export default Input;

