import React, {memo, useCallback, useEffect, useMemo} from 'react';

import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import {CustomTabBar} from '../components/CustomTabBar';
import {
  AssetsIcon,
  HomeIcon,
  LiquidityIcon,
  MarketIcon,
  MoreIcon,
  PrivacyAppsIcon,
  SettingIcon,
  TradeIcon,
} from '@src/components/Icons';
import {useDictionary} from '@src/dictionary/hooks';
import MarketScreen from '@src/screens/Market/MarketScreen';
import EarnScreen from '@src/screens/Earn/EarnScreen';
import TradeScreen from '@src/screens/Trade/TradeScreen';
import AssetsScreen from '@src/screens/Assets/AssetsScreen';
import PrivacyAppsScreen from '@src/screens/PrivacyApps/PrivacyAppsScreen';
import MoreScreen from '@src/screens/More/MoreScreen';
import SplashScreen from 'react-native-splash-screen';
import SettingScreen from '@src/screens/Setting/SettingScreen';
import HomeScreen from '@src/screens/Home/HomeScreen';
import { Icon } from 'react-native-paper';

const TabBarStack = createBottomTabNavigator();

export const TabBarNavigator = memo(() => {
  const dict = useDictionary();

  const screenOptions = useMemo(
    () => ({
      headerShown: false,
      tabBarHideOnKeyboard: true,
    }),
    [],
  );

  const renderCustomTabBar = useCallback((props: BottomTabBarProps) => {
    return <CustomTabBar {...props} />;
  }, []);

  const options = useMemo(() => {
    return {
      Home: {
        title: 'Home',
        tabBarIcon: ({focused}: {focused: boolean}) => (
          <HomeIcon active={focused} />
        ),
      },
      Market: {
        title: dict.Markets,
        tabBarIcon: ({focused}: {focused: boolean}) => (
          <MarketIcon active={focused} />
        ),
      },
      HomeLP: {
        title: dict.Earn,
        tabBarIcon: ({focused}: {focused: boolean}) => (
          <LiquidityIcon active={focused} />
        ),
      },
      TabTrade: {
        title: dict.Trade,
        tabBarIcon: ({focused}: {focused: boolean}) => (
          <TradeIcon active={focused} />
        ),
      },
      Assets: {
        title: dict.Wallet,
        tabBarIcon: ({focused}: {focused: boolean}) => (
          <Icon
            size={24}
            source={require('../../assets/images/tabbar/wallet-3.png')}
            color={focused ? '#22B958' : '#888'}
          />
        ),
      },
      Setting: {
        title: 'Setting',
        tabBarIcon: ({focused}: {focused: boolean}) => (
          <SettingIcon active={focused} />
        ),
      },
    };
  }, [dict]);

  useEffect(() => {
    SplashScreen.hide();
  }, []);

  return (
    <TabBarStack.Navigator
      initialRouteName={'HomeScreen'}
      screenOptions={screenOptions}
      tabBar={renderCustomTabBar}>
      <TabBarStack.Screen
        name={'HomeScreen'}
        options={options.Home}
        component={HomeScreen}
      />
      <TabBarStack.Screen
        name={'MarketScreen'}
        options={options.Market}
        component={MarketScreen}
      />
      <TabBarStack.Screen
        name={'EarnScreen'}
        options={options.HomeLP}
        component={EarnScreen}
      />
      <TabBarStack.Screen
        name={'TradeScreen'}
        options={options.TabTrade}
        component={TradeScreen}
      />
      <TabBarStack.Screen
        name={'AssetsScreen'}
        options={options.Assets}
        component={AssetsScreen}
      />
      {/* <TabBarStack.Screen
        name={'PrivacyAppsScreen'}
        options={options.PrivacyApps}
        component={PrivacyAppsScreen}
      /> */}

      <TabBarStack.Screen
        name={'SettingScreen'}
        options={options.Setting}
        component={SettingScreen}
      />
    </TabBarStack.Navigator>
  );
});
