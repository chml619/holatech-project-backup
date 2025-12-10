import { BtnPrimary } from '@components/core/Button';
import { SuccessIcon } from '@components/Icons';
import { actionToggleModal } from '@src/store/modal/functions';
import { COLORS, FONTS } from '@src/styles';
import PropTypes from 'prop-types';
import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from 'styled-components/native';

const SuccessModal = ({
  onButtonPress,
  title,
  content,
  subContent,
  buttonText,
}) => {
  const onPress = () => {
    typeof onButtonPress === 'function' && onButtonPress();
    actionToggleModal();
  };
  const colors = useTheme();

  return (
    <View style={styled.container}>
      <SuccessIcon fill={colors.icon1} />
      {!!title && <Text style={styled.title}>{title}</Text>}
      {!!content && <Text style={styled.content}>{content}</Text>}
      {!!subContent && <Text style={styled.content}>{subContent}</Text>}
      <BtnPrimary
        title={buttonText}
        wrapperStyle={styled.button}
        onPress={onPress}
      />
    </View>
  );
};

SuccessModal.defaultProps = {
  title: null,
  content: null,
  subContent: null,
  buttonText: 'OK',
};

SuccessModal.propTypes = {
  onButtonPress: PropTypes.func.isRequired,
  title: PropTypes.string,
  content: PropTypes.string,
  subContent: PropTypes.string,
  buttonText: PropTypes.string,
};

const styled = StyleSheet.create({
  container: {
    marginHorizontal: 24,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
  },
  title: {
    ...FONTS.STYLE.bold,
    fontSize: FONTS.SIZE.superMedium,
    lineHeight: FONTS.SIZE.superMedium + 5,
    textAlign: 'center',
    marginTop: 8,
  },
  content: {
    ...FONTS.STYLE.medium,
    fontSize: FONTS.SIZE.regular,
    color: COLORS.newGrey,
    lineHeight: FONTS.SIZE.regular + 5,
    textAlign: 'center',
    marginTop: 24,
  },
  button: {
    width: '100%',
    marginTop: 37,
    marginBottom: 0,
  },
});

export default memo(SuccessModal);
