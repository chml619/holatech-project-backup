import {StyleSheet} from 'react-native';
import {COLORS, FONTS} from '@src/styles';
import {FontStyle} from '@src/styles/TextStyle';

export const btnStyles = StyleSheet.create({
  button: {
    marginTop: 25,
    marginHorizontal: 4,
    flex: 1,
    backgroundColor: COLORS.blue5,
  },
});

export const coinStyles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  coinContainer: {
    flex: 1,
  },
  coin: {
    marginBottom: 20,
  },
  coinName: {
    fontFamily: FONTS.NAME.medium,
    fontSize: 20,
    color: COLORS.black,
  },
  coinInterest: {
    fontSize: 18,
    color: COLORS.blue5,
    fontFamily: FONTS.NAME.medium,
    marginBottom: 8,
  },
  coinExtra: {
    fontFamily: FONTS.NAME.medium,
    color: COLORS.newGrey,
    fontSize: 18,
  },
  textRight: {
    textAlign: 'right',
  },
  justifyRight: {
    justifyContent: 'flex-end',
  },
  button: {
    backgroundColor: COLORS.blue5,
    marginTop: 40,
    marginBottom: 16,
    borderRadius: 8
  },
  error: {
    ...FONTS.STYLE.normal,
    fontSize: FONTS.SIZE.regular,
    lineHeight: FONTS.SIZE.regular + 8,
    color: COLORS.red,
    marginTop: 10
  },
  disabled: {
    opacity: 0.5,
  },
  inputContainer: {
    marginBottom: 8
  },
  rateChange: {
    position: 'absolute',
    backgroundColor: 'white',
    paddingVertical: 15,
    bottom: 0,
    left: 0,
    right: 0,
    marginBottom: 15,
  },
  rateStyle: {
    fontFamily: FONTS.NAME.medium,
    color: COLORS.newGrey,
    fontSize: 18,
  },
  smallGray: {
    textAlign: 'right',
    color: COLORS.lightGrey34,
    fontSize: FONTS.SIZE.superSmall,
    lineHeight: FONTS.SIZE.superSmall + 6,
  },
  regularGray: {
    color: COLORS.lightGrey34,
    fontSize: FONTS.SIZE.regular,
    lineHeight: FONTS.SIZE.regular + 8,
  },
  regularDark: {
    ...FONTS.STYLE.medium,
    color: COLORS.black,
    fontSize: FONTS.SIZE.regular,
    lineHeight: FONTS.SIZE.regular + 8,
  },
  wrapInput: {
    backgroundColor: COLORS.colorGrey4,
    height: 50,
    paddingHorizontal: 8,
    borderRadius: 4
  },
  input: {
    fontSize: FONTS.SIZE.medium,
    lineHeight: FONTS.SIZE.medium + 4,
    fontFamily: FONTS.NAME.medium,
    height: '100%'
  },
  symbol: {
    fontSize: FONTS.SIZE.medium,
    lineHeight: FONTS.SIZE.medium + 9,
    fontFamily: FONTS.NAME.medium,
  },
  infinite: {
    width: 22,
    height: 10
  },
  rowCenterVertical: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  image: {
    width: 24,
    height: 24
  },
  warning: {
    color: COLORS.orange,
    fontSize: FONTS.SIZE.small,
    lineHeight: FONTS.SIZE.small + 9,
    fontFamily: FONTS.NAME.medium,
  },
});

export const confirmStyle = StyleSheet.create({
  button: {
    marginVertical: 38,
  },
  buttonTitle: {
    fontSize: 20,
    ...FONTS.STYLE.medium,
  },
  error: {
    color: COLORS.red,
  },
  bigText: {
    color: COLORS.blue5,
    fontSize: 40,
    lineHeight: 55,
    ...FONTS.STYLE.bold,
  },
  mainInfo: {
    marginVertical: 38,
  },
  bold: {
    ...FONTS.STYLE.bold,
    color: COLORS.black,
  },
  extra: {
    color: COLORS.lightGrey17,
  },
  warning: {
    color: COLORS.orange,
  },
  row: {
    flexDirection: 'row'
  },
});

export const historyStyle = StyleSheet.create({
  wrapper: {
    flex: 1,
    marginBottom: 10,
  },
  button: {
    marginVertical: 50,
  },
  buttonTitle: {
    fontSize: 20,
    marginBottom: 5,
    ...FONTS.STYLE.bold,
  },
  error: {
    color: COLORS.red,
  },
  bold: {
    ...FONTS.STYLE.bold,
    color: COLORS.black,
  },
  content: {
    fontSize: 18,
    color: COLORS.lightGrey16,
  },
  historyItem: {
    marginBottom: 30,
  },
  historyTitle: {
    paddingTop: 30,
  },
  right: {
    textAlign: 'right',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  status: {
  },
  ellipsis: {
    flex: 1,
    marginRight: 25,
  },
});

export const tabStyle = StyleSheet.create({
  title: {
    ...FontStyle.medium,
    color: COLORS.white
  },
  disabledText: {
    ...FontStyle.medium,
    color: COLORS.lightGrey31
  },
  tabEnable: {
    backgroundColor: COLORS.blue5
  }
});

export const homeStyle = StyleSheet.create({
  wrapper: {
    flex: 1,
  }
});

export const itemStyle = StyleSheet.create({
  wrapper: {
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  image: {
    width: 20,
    height: 20,
  },
  wrapImage: {
    justifyContent: 'center',
    marginRight: 12,
    height: FONTS.SIZE.medium + 9,
  },
  title: {
    ...FONTS.STYLE.medium,
    fontSize: FONTS.SIZE.medium,
    lineHeight: FONTS.SIZE.medium + 9,
  },
  subTitle: {
    ...FONTS.STYLE.normal,
    fontSize: FONTS.SIZE.small,
    lineHeight: FONTS.SIZE.small + 7,
  },
  headerTitle: {
    ...FONTS.STYLE.medium,
    fontSize: FONTS.SIZE.small,
    lineHeight: FONTS.SIZE.small + 7,
  },
  blueText: {
    color: COLORS.blue5,
  },
  rightText: {
    textAlign: 'right'
  },
  arrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end'
  },
  arrow: {
    marginLeft: 12
  },
  subRow: {
    marginTop: 3,
    marginLeft: 32
  },
  mediumTitle: {
    ...FONTS.STYLE.medium,
    fontSize: FONTS.SIZE.regular,
    lineHeight: FONTS.SIZE.regular + 9
  },
  mediumGray: {
    ...FONTS.STYLE.medium,
    fontSize: FONTS.SIZE.regular,
    lineHeight: FONTS.SIZE.regular + 9,
  }
});
