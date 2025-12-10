import {Text, View} from '@src/components/core';
import Header from '@src/components/Header/Header';
import {NetworkIcon, SecurityIcon, PowerIcon} from '@src/components/Icons';
import {ScreenContainer} from '@src/components/ScreenContainer';
import {CONSTANT_CONFIGS} from '@src/constants';
import {useNavigationParam} from '@src/hooks';
import {
  navigateToNetworkSetting,
  navigateToNFTToken,
} from '@src/router/NavigationServices';
import {actionFetchServers} from '@src/store/setting/functions';
import {settingSelector} from '@src/store/setting/selectors';
import {FONTS, COLORS} from '@src/styles';
import React, {memo, useEffect} from 'react';
import {StyleSheet} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import {useSelector} from 'react-redux';
import {useAuth} from '@src/context/AuthContext';
import AddressBookSection from './AddressBookSection';
// import ConvertCoinsSection from './ConvertCoinsSection';
// import ConvertToUnifiedTokenSection from './ConvertToUnifiedTokenSection';
import HideBalance from './HideBalance';
import PINSection from './PINSection/PINSection';
import RemoveBalanceCached from './RemoveBalanceCached';
// import RemoveOldPool from './RemoveOldPool';
import RemoveStorage from './RemoveStorage';
import {SectionItem} from './Section';
import {PaperProvider} from 'react-native-paper';

const SettingScreen = memo(() => {
  const {defaultServerId, server} = useSelector(settingSelector);
  const { logout } = useAuth();
  const showHeader = useNavigationParam('showHeader', false);
  const sectionItemFactories = [
    {
      title: 'Network',
      desc: `${server?.name || 'Change default server'}`,
      subDesc: `${server?.address || '---'}`,
      handlePress: navigateToNetworkSetting,
      icon: <NetworkIcon />,
      nonPaddingTop: null,
      styleItem: settingStyle.modernCard,
    },
    {
      title: 'Tickets',
      desc: 'View and mint tickets',
      handlePress: navigateToNFTToken,
      icon: <SecurityIcon />,
      styleItem: settingStyle.modernCard,
    },
  ];

  useEffect(() => {
    actionFetchServers();
  }, [defaultServerId]);

  return (
    <PaperProvider>
      <ScreenContainer isScroll style={settingStyle.screenContainer}>
        {!!showHeader && <Header title="Settings" />}

        <View style={settingStyle.container}>
          {/* Header Section */}
          <View style={settingStyle.headerSection}>
            <Text style={settingStyle.headerTitle}>Settings</Text>
            <Text style={settingStyle.headerSubtitle}>Manage your wallet preferences</Text>
          </View>

          {/* Main Settings Cards */}
          <View style={settingStyle.mainCardsContainer}>
            {sectionItemFactories.map((item, index) => (
              <View style={settingStyle.cardWrapper} key={`${item.title} ${item.desc}`}>
                <SectionItem data={item} lastItem={false} />
              </View>
            ))}
          </View>

          {/* Security & Account Section */}
          <View style={settingStyle.sectionGroup}>
            <Text style={settingStyle.sectionTitle}>Security & Account</Text>
            <View style={settingStyle.sectionWrapper}>
              <PINSection />
            </View>
            <View style={settingStyle.sectionWrapper}>
              <AddressBookSection />
            </View>
            <View style={settingStyle.sectionWrapper}>
              <HideBalance />
            </View>
            <View style={settingStyle.sectionWrapper}>
              <SectionItem
                data={{
                  title: 'Log out',
                  desc: 'Sign out of your account',
                  handlePress: logout,
                  icon: <PowerIcon />,
                  styleItem: settingStyle.modernCard,
                }}
                lastItem={false}
              />
            </View>
          </View>

          {/* Storage & Data Section */}
          <View style={settingStyle.sectionGroup}>
            <Text style={settingStyle.sectionTitle}>Storage & Data</Text>
            <View style={settingStyle.sectionWrapper}>
              <RemoveStorage />
            </View>
            <View style={settingStyle.sectionWrapper}>
              <RemoveBalanceCached />
            </View>
          </View>

          {/* App Version */}
          <View style={settingStyle.versionContainer}>
            <Text style={settingStyle.textVersion}>
            {`v${CONSTANT_CONFIGS.BUILD_VERSION}${
                (global as any).isDebug()
                  ? ` (${DeviceInfo.getBuildNumber()})`
                  : ''
              }`}
            </Text>
          </View>
        </View>
      </ScreenContainer>
    </PaperProvider>
  );
});

export default SettingScreen;

export const settingStyle = StyleSheet.create({
  screenContainer: {
    backgroundColor: COLORS.lightGrey14,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  headerSection: {
    paddingVertical: 24,
    paddingHorizontal: 4,
  },
  headerTitle: {
    fontFamily: FONTS.NAME.bold,
    fontSize: 28,
    lineHeight: 34,
    color: COLORS.text1,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontFamily: FONTS.NAME.regular,
    fontSize: FONTS.SIZE.regular,
    lineHeight: FONTS.SIZE.regular + 4,
    color: COLORS.lightGrey36,
  },
  mainCardsContainer: {
    marginBottom: 32,
  },
  cardWrapper: {
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    shadowColor: COLORS.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  modernCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderWidth: 0,
    shadowColor: COLORS.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionGroup: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontFamily: FONTS.NAME.bold,
    fontSize: FONTS.SIZE.large,
    lineHeight: FONTS.SIZE.large + 4,
    color: COLORS.text1,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  sectionWrapper: {
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    shadowColor: COLORS.black,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
    overflow: 'hidden',
  },
  versionContainer: {
    paddingVertical: 24,
    paddingHorizontal: 16,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 1,
    borderColor: COLORS.lightGrey37,
  },
  textVersion: {
    textAlign: 'center',
    fontFamily: FONTS.NAME.medium,
    fontSize: FONTS.SIZE.small,
    lineHeight: FONTS.SIZE.small + 3,
    color: COLORS.lightGrey36,
  },
});
