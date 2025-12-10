import { StyleSheet } from 'react-native';
import { FONTS, COLORS } from '@src/styles';

export const styledForm = StyleSheet.create({
  container: {
    flex: 1,
  },
  form: {
    flex: 1,
  },
  submitBtn: {
    marginVertical: 50,
  },
  faucetStyle: {
    // ovnerride if needed
    //(example)
    // backgroundColor: 'black',
    // color: 'white',
  },
  submitBtnUnShield: {
    backgroundColor: COLORS.orange,
  },
  warningText: {
    fontFamily: FONTS.NAME.regular,
    fontSize: FONTS.SIZE.small - 2,
    lineHeight: FONTS.SIZE.small + 4,
    color: COLORS.colorGreyBold,
    marginTop: 10,
  },
  amount: {
    fontFamily: FONTS.NAME.medium,
    fontSize: FONTS.SIZE.medium,
    lineHeight: FONTS.SIZE.medium + 4,
    color: COLORS.colorGreyBold,
    maxWidth: '50%',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    marginTop: 42,
  },
  errorText: {
    fontFamily: FONTS.NAME.medium,
    lineHeight: FONTS.SIZE.regular + 5,
    fontSize: FONTS.SIZE.regular,
    color: COLORS.colorGreyBold,
    textAlign: 'center',
    marginTop: 15,
  },
  btnRetry: {
    width: '100%',
    marginTop: 50,
  },
  titleBtnRetry: {
    fontSize: FONTS.SIZE.medium,
    lineHeight: FONTS.SIZE.medium + 3,
  },
  unshieldPortalCheckbox: {
    marginTop: 30,
    marginLeft: 0,
    paddingLeft: 0,
    backgroundColor: 'transparent',
    borderWidth: 0,
    width: '100%',
  },
  unshieldPortalCheckboxText: {
    fontFamily: FONTS.NAME.medium,
    fontSize: FONTS.SIZE.medium,
    lineHeight: FONTS.SIZE.medium + 4,
    color: COLORS.black2,
    fontWeight: 'normal',
  },
  selectNetwork: {
    marginTop: 24
  }
});

