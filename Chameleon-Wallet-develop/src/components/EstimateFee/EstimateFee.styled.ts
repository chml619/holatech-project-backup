import { StyleSheet } from 'react-native';
import { FONTS } from '@src/styles';

export const styled = StyleSheet.create({
  container: {
    marginTop: 30,
  },
  labelFeeText: {
    fontFamily: FONTS.NAME.bold,
    fontSize: FONTS.SIZE.superMedium,
    lineHeight: FONTS.SIZE.superMedium + 4,
  },
  feeText: {
    fontFamily: FONTS.NAME.medium,
    fontSize: FONTS.SIZE.superMedium,
    lineHeight: FONTS.SIZE.superMedium + 4,
  },
  spFeeContainer: {
    flexDirection: 'row',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spFeeItem: {
    marginRight: 5,
  },
  symbol: {
    fontFamily: FONTS.NAME.medium,
    fontSize: FONTS.SIZE.superMedium,
    lineHeight: FONTS.SIZE.superMedium + 4,
  },
  isActived: {
    // color: COLORS.white,
  },
  tail: {
    marginRight: 0,
  },
  hook: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  btnFast: {
    marginRight: 15,
  },
});
