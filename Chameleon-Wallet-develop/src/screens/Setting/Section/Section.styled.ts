import {FONTS} from '@src/styles';
import {StyleSheet} from 'react-native';
import globalStyled from '@src/theme/theme.styled';

const HEADER_HEIGHT = 35;

export const sectionStyle = StyleSheet.create({
  container: {
    ...globalStyled.defaultPaddingHorizontal,
    paddingVertical: 20,
    borderBottomWidth: 0,
    borderRadius: 16,
    minHeight: 80,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: HEADER_HEIGHT,
  },
  iconContainer: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  infoContainer: {},
  subItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lastItem: {},
  nonPaddingTop: {
    paddingTop: 0,
  },
  label: {
    fontFamily: FONTS.NAME.medium,
    fontSize: FONTS.SIZE.medium,
    lineHeight: FONTS.SIZE.medium + 8,
    fontWeight: '600',
  },
  desc: {
    fontFamily: FONTS.NAME.medium,
    fontWeight: '400',
    fontSize: FONTS.SIZE.regular,
    lineHeight: FONTS.SIZE.regular + 8,
    marginTop: 4,
    opacity: 0.7,
  },
  subDesc: {
    marginTop: 10,
  },
  wrapIcon: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    borderRadius: 12,
  },
});
