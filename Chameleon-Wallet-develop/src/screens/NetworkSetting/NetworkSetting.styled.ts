import { FONTS, SPACINGS } from '@src/styles';
import { StyleSheet } from 'react-native';

export const styled = StyleSheet.create({
  container: {
    flex: 1,
  },
  wrapper: {
    flex: 1,
  },
});

export const networkItemStyle = StyleSheet.create({
  activeItem: {
    opacity: 1,
  },
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    height: 60,
    opacity: 0.4
  },
  editContainer: {
    marginBottom: SPACINGS.large,
    paddingHorizontal: SPACINGS.small,
  },
  iconContainer: {
    alignItems: 'center',
    flexBasis: 60,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  infoContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-between',
  },
  networkName: {
    fontSize: FONTS.SIZE.medium,
    lineHeight: FONTS.SIZE.medium + 4,
    fontFamily: FONTS.NAME.bold,
  },
  networkAddr: {
    fontSize: FONTS.SIZE.regular,
    lineHeight: FONTS.SIZE.regular + 3,
    fontFamily: FONTS.NAME.medium,
  },
  textInfoContainer: {
    flex: 1,
    width: '100%',
    marginLeft: 16,
    justifyContent:'center',
  },
  circle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    alignSelf:'center'
  },
});
