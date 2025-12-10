import { useIsFocused } from '@react-navigation/native';
import { navigateToShield, navigateToWalletDetail } from '@src/router/NavigationServices';
import ToastService from '@src/services/ToastService';
import useDebounceSelector from '@src/shared/hooks/debounceSelector';
import { actionLoadFollowBalance } from '@src/store/followList/functions';
import {
  followTokensWalletSelector,
  isFetchingSelector,
} from '@src/store/followList/selectors';
import { setSelectedPrivacy } from '@src/store/selectedPrivacy';
import { selectedPrivacyTokenID } from '@src/store/selectedPrivacy/selectors';
import { setToken } from '@src/store/token';
import { actionRemoveFollowToken, getPTokenList } from '@src/store/token/functions';
import { debounce } from 'lodash';
import React, { memo, useCallback, useEffect, useRef } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { batch } from 'react-redux';
import WalletExtra from '../Home/Wallet.extra';
import WalletToken from '../Home/Wallet.token';
import useAssetsWithRetry from '@src/screens/Assets/useAssetsWithRetry';
import { FlashList } from '@shopify/flash-list';
import { Avatar, TouchableRipple } from 'react-native-paper';
import { COLORS } from '@src/styles';
import { BtnPrimary } from '@src/components/core/Button';
import { useSelector } from '@src/store/getStore';
import { shieldStorageSelector } from '@src/store/shield/selectors';
import { actionToggleGuide } from '@src/store/shield/functions';
import useFeatureConfig from '@src/shared/hooks/useFeatureConfig';
import { CONSTANT_APP } from '@src/constants';
import { CssView } from '@src/components/core/CssView';
import AccountHeader from '@src/components/AccountHeader/AccountHeader';

// Enhanced Mock data for FlashList with complete token information (20 tokens)
const MOCK_WALLET_TOKENS = [
  {
    id: 'prv_token',
    tokenId: 'prv_token',
    amount: 1234.567,
    swipable: true,
    symbol: 'PRV',
    displayName: 'Privacy',
    shortName: 'PRV',
    priceUsd: 0.15,
    pricePrv: 1,
    change: '+5.67',
    network: 'INC',
    pDecimals: 9,
    decimalDigits: '6',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Incognito',
    isVerified: true,
    style: {},
    amountInPRV: 1234.567,
    price: 0.15,
    percentChange: 5.67,
  },
  {
    id: 'btc_token',
    tokenId: 'btc_token',
    amount: 0.00123456,
    swipable: true,
    symbol: 'BTC',
    displayName: 'Bitcoin',
    shortName: 'BTC',
    priceUsd: 45000,
    pricePrv: 300000,
    change: '+2.34',
    network: 'BTC',
    pDecimals: 8,
    decimalDigits: '8',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Bitcoin',
    isVerified: true,
    style: {},
    amountInPRV: 370.37,
    price: 45000,
    percentChange: 2.34,
  },
  {
    id: 'eth_token',
    tokenId: 'eth_token',
    amount: 12.345678,
    swipable: true,
    symbol: 'ETH',
    displayName: 'Ethereum',
    shortName: 'ETH',
    priceUsd: 3000,
    pricePrv: 20000,
    change: '-1.23',
    network: 'ETH',
    pDecimals: 18,
    decimalDigits: '6',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Ethereum',
    isVerified: true,
    style: {},
    amountInPRV: 246914,
    price: 3000,
    percentChange: -1.23,
  },
  {
    id: 'usdt_token',
    tokenId: 'usdt_token',
    amount: 1000.00,
    swipable: true,
    symbol: 'USDT',
    displayName: 'Tether USD',
    shortName: 'USDT',
    priceUsd: 1.00,
    pricePrv: 6.67,
    change: '+0.01',
    network: 'ETH',
    pDecimals: 6,
    decimalDigits: '2',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Ethereum',
    isVerified: true,
    style: {},
    amountInPRV: 6670,
    price: 1.00,
    percentChange: 0.01,
  },
  {
    id: 'usdc_token',
    tokenId: 'usdc_token',
    amount: 500.25,
    swipable: true,
    symbol: 'USDC',
    displayName: 'USD Coin',
    shortName: 'USDC',
    priceUsd: 1.00,
    pricePrv: 6.67,
    change: '0.00',
    network: 'ETH',
    pDecimals: 6,
    decimalDigits: '2',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Ethereum',
    isVerified: true,
    style: {},
    amountInPRV: 3334,
    price: 1.00,
    percentChange: 0,
  },
  {
    id: 'bnb_token',
    tokenId: 'bnb_token',
    amount: 5.67890,
    swipable: true,
    symbol: 'BNB',
    displayName: 'Binance Coin',
    shortName: 'BNB',
    priceUsd: 300,
    pricePrv: 2000,
    change: '+8.45',
    network: 'BSC',
    pDecimals: 18,
    decimalDigits: '6',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Binance Smart Chain',
    isVerified: true,
    style: {},
    amountInPRV: 11358,
    price: 300,
    percentChange: 8.45,
  },
  {
    id: 'ada_token',
    tokenId: 'ada_token',
    amount: 1000.00,
    swipable: false,
    symbol: 'ADA',
    displayName: 'Cardano',
    shortName: 'ADA',
    priceUsd: 0.45,
    pricePrv: 3,
    change: '-3.21',
    network: 'ADA',
    pDecimals: 6,
    decimalDigits: '6',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Cardano',
    isVerified: true,
    style: {},
    amountInPRV: 3000,
    price: 0.45,
    percentChange: -3.21,
  },
  {
    id: 'dot_token',
    tokenId: 'dot_token',
    amount: 50.12345,
    swipable: true,
    symbol: 'DOT',
    displayName: 'Polkadot',
    shortName: 'DOT',
    priceUsd: 7.5,
    pricePrv: 50,
    change: '+12.34',
    network: 'DOT',
    pDecimals: 10,
    decimalDigits: '6',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Polkadot',
    isVerified: true,
    style: {},
    amountInPRV: 2506,
    price: 7.5,
    percentChange: 12.34,
  },
  {
    id: 'sol_token',
    tokenId: 'sol_token',
    amount: 25.789,
    swipable: true,
    symbol: 'SOL',
    displayName: 'Solana',
    shortName: 'SOL',
    priceUsd: 95,
    pricePrv: 633,
    change: '+15.67',
    network: 'SOL',
    pDecimals: 9,
    decimalDigits: '6',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Solana',
    isVerified: true,
    style: {},
    amountInPRV: 16324,
    price: 95,
    percentChange: 15.67,
  },
  {
    id: 'matic_token',
    tokenId: 'matic_token',
    amount: 750.456,
    swipable: true,
    symbol: 'MATIC',
    displayName: 'Polygon',
    shortName: 'MATIC',
    priceUsd: 0.85,
    pricePrv: 5.67,
    change: '+4.32',
    network: 'MATIC',
    pDecimals: 18,
    decimalDigits: '6',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Polygon',
    isVerified: true,
    style: {},
    amountInPRV: 4255,
    price: 0.85,
    percentChange: 4.32,
  },
  {
    id: 'avax_token',
    tokenId: 'avax_token',
    amount: 15.234,
    swipable: true,
    symbol: 'AVAX',
    displayName: 'Avalanche',
    shortName: 'AVAX',
    priceUsd: 22,
    pricePrv: 147,
    change: '-2.18',
    network: 'AVAX',
    pDecimals: 18,
    decimalDigits: '6',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Avalanche',
    isVerified: true,
    style: {},
    amountInPRV: 2239,
    price: 22,
    percentChange: -2.18,
  },
  {
    id: 'link_token',
    tokenId: 'link_token',
    amount: 100.567,
    swipable: true,
    symbol: 'LINK',
    displayName: 'Chainlink',
    shortName: 'LINK',
    priceUsd: 14.5,
    pricePrv: 97,
    change: '+7.89',
    network: 'ETH',
    pDecimals: 18,
    decimalDigits: '6',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Ethereum',
    isVerified: true,
    style: {},
    amountInPRV: 9755,
    price: 14.5,
    percentChange: 7.89,
  },
  {
    id: 'uni_token',
    tokenId: 'uni_token',
    amount: 45.678,
    swipable: true,
    symbol: 'UNI',
    displayName: 'Uniswap',
    shortName: 'UNI',
    priceUsd: 6.75,
    pricePrv: 45,
    change: '+3.45',
    network: 'ETH',
    pDecimals: 18,
    decimalDigits: '6',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Ethereum',
    isVerified: true,
    style: {},
    amountInPRV: 2055,
    price: 6.75,
    percentChange: 3.45,
  },
  {
    id: 'ltc_token',
    tokenId: 'ltc_token',
    amount: 3.456789,
    swipable: true,
    symbol: 'LTC',
    displayName: 'Litecoin',
    shortName: 'LTC',
    priceUsd: 85,
    pricePrv: 567,
    change: '-0.89',
    network: 'LTC',
    pDecimals: 8,
    decimalDigits: '8',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Litecoin',
    isVerified: true,
    style: {},
    amountInPRV: 1959,
    price: 85,
    percentChange: -0.89,
  },
  {
    id: 'atom_token',
    tokenId: 'atom_token',
    amount: 67.89,
    swipable: true,
    symbol: 'ATOM',
    displayName: 'Cosmos',
    shortName: 'ATOM',
    priceUsd: 12.5,
    pricePrv: 83,
    change: '+6.78',
    network: 'ATOM',
    pDecimals: 6,
    decimalDigits: '6',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Cosmos',
    isVerified: true,
    style: {},
    amountInPRV: 5635,
    price: 12.5,
    percentChange: 6.78,
  },
  {
    id: 'algo_token',
    tokenId: 'algo_token',
    amount: 500.123,
    swipable: true,
    symbol: 'ALGO',
    displayName: 'Algorand',
    shortName: 'ALGO',
    priceUsd: 0.25,
    pricePrv: 1.67,
    change: '+1.23',
    network: 'ALGO',
    pDecimals: 6,
    decimalDigits: '6',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Algorand',
    isVerified: true,
    style: {},
    amountInPRV: 835,
    price: 0.25,
    percentChange: 1.23,
  },
  {
    id: 'xrp_token',
    tokenId: 'xrp_token',
    amount: 2000.567,
    swipable: true,
    symbol: 'XRP',
    displayName: 'Ripple',
    shortName: 'XRP',
    priceUsd: 0.55,
    pricePrv: 3.67,
    change: '-4.56',
    network: 'XRP',
    pDecimals: 6,
    decimalDigits: '6',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Ripple',
    isVerified: true,
    style: {},
    amountInPRV: 7342,
    price: 0.55,
    percentChange: -4.56,
  },
  {
    id: 'doge_token',
    tokenId: 'doge_token',
    amount: 10000.789,
    swipable: true,
    symbol: 'DOGE',
    displayName: 'Dogecoin',
    shortName: 'DOGE',
    priceUsd: 0.08,
    pricePrv: 0.53,
    change: '+25.67',
    network: 'DOGE',
    pDecimals: 8,
    decimalDigits: '8',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Dogecoin',
    isVerified: true,
    style: {},
    amountInPRV: 5300,
    price: 0.08,
    percentChange: 25.67,
  },
  {
    id: 'shib_token',
    tokenId: 'shib_token',
    amount: 5000000.123,
    swipable: false,
    symbol: 'SHIB',
    displayName: 'Shiba Inu',
    shortName: 'SHIB',
    priceUsd: 0.000012,
    pricePrv: 0.00008,
    change: '+18.34',
    network: 'ETH',
    pDecimals: 18,
    decimalDigits: '8',
    isGettingBalance: false,
    showGettingBalance: false,
    iconUrl: '',
    networkName: 'Ethereum',
    isVerified: false,
    style: {},
    amountInPRV: 400,
    price: 0.000012,
    percentChange: 18.34,
  },
];

const FollowList = () => {
  const { onRetrySubmitWithdraw } = useAssetsWithRetry();

  // Use try-catch to handle selector errors and provide fallbacks
  let data: any[] = [];
  let isRefreshing = false;
  let selectPrivacyTokenID: string | null = null;

  try {
    data = useDebounceSelector(followTokensWalletSelector) || [];
    isRefreshing = useDebounceSelector(isFetchingSelector) || false;
    selectPrivacyTokenID = useDebounceSelector(selectedPrivacyTokenID) || null;
  } catch (error) {
    console.warn('Selector error, using defaults:', error);
  }

  const isFocused = useIsFocused();
  const refInit = useRef(false);

  // Use mock data if no real data is available
  const displayData = (Array.isArray(data) && data.length > 0) ? data : MOCK_WALLET_TOKENS;

  const handleSelectToken = async (tokenId: string, balance: number) => {
    if (!tokenId) return;
    if (
      selectPrivacyTokenID &&
      typeof selectPrivacyTokenID === 'string' &&
      selectPrivacyTokenID.toLowerCase() !== tokenId.toLowerCase()
    ) {
      // actionFreeHistory(); //TODO
    }
    setSelectedPrivacy(tokenId);
    navigateToWalletDetail({ tokenId });
    setTimeout(async () => {
      setToken({
        id: tokenId,
        amount: balance,
        loading: false,
      });
    }, 1500);
  };

  const handleRemoveToken = async (tokenId: string) => {
    actionRemoveFollowToken(tokenId);
    ToastService.show('Add coin again to restore balance.');
  };

  const renderItem = useCallback(
    ({ item }: { item: any }) => {
      // Ensure item has all required properties by spreading the item and providing defaults
      const tokenProps = {
        ...item,
        tokenId: item.tokenId || item.id,
        amount: typeof item.amount === 'number' ? item.amount : parseFloat(item.amount || '0'),
        onPress: () => handleSelectToken(item.tokenId || item.id, typeof item.amount === 'number' ? item.amount : parseFloat(item.amount || '0')),
        handleRemoveToken: () => handleRemoveToken(item.tokenId || item.id),
      };

      return <WalletToken {...tokenProps} />;
    },
    [selectPrivacyTokenID],
  );

  const onRefresh = useCallback(() => {
    batch(() => {
      onRetrySubmitWithdraw();
      loadBalance();
    });
  }, []);

  // debounce load balance
  const loadBalance = useCallback(debounce(() => {
    batch(() => {
      getPTokenList()
      actionLoadFollowBalance()
    });
  }, 1000), []);

  useEffect(() => {
    if (!refInit || !refInit.current) {
      refInit.current = true;
      return;
    }
    isFocused && loadBalance();
  }, [isFocused]);

  const { guide } = useSelector(shieldStorageSelector);
  const handleShield = async () => {
    if (isDisabled) return;
    navigateToShield();
    if (!guide) {
      await actionToggleGuide();
    }
  };
  const [onFeaturePress, isDisabled] = useFeatureConfig(
    CONSTANT_APP.DISABLED.SHIELD,
    handleShield,
  );

  return (
    <View style={{ flex: 1 }}>
      {/* MOVE TO MAIN SCREEN */}
      {/* <WalletExtra /> */}

      <AccountHeader />

      <FlatList
        data={displayData}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            tintColor="white"
            refreshing={isRefreshing || false}
            onRefresh={onRefresh}
          />
        }
        // estimatedItemSize={75}
        showsVerticalScrollIndicator={false}
      />
      <TouchableRipple
        style={styles.addCoinCard}
        onPress={() => { }}
        borderless>
        <View style={styles.addCoinRow}>
          <Avatar.Icon
            size={20}
            icon="plus"
            style={styles.addCoinIcon}
            color="#FFF"
          />
          <Text style={styles.addCoinText}>Add a coin your list</Text>
        </View>
      </TouchableRipple>
      <CssView marginHorizontal={16} backgroundColor={'transparent'}>
        <BtnPrimary onPress={onFeaturePress} title="Issue your own privacy coin" />
      </CssView>
    </View>
  );
};
export default memo(FollowList);


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E6FFE6',
  },
  headerBg: {
    paddingHorizontal: 16,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headerRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  userName: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111',
    marginLeft: 16,
  },
  bellWrapper: {
    marginLeft: 16,
  },
  bellIcon: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 24,
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FF5252',
    borderWidth: 2,
    borderColor: '#fff',
  },
  coinCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.7)',
    borderRadius: 22,
    padding: 16,
    marginHorizontal: 12,
    marginBottom: 14,
  },
  coinLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coinLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111',
  },
  coinSub: {
    fontSize: 12,
    color: '#444',
    fontWeight: '500',
    marginTop: 2,
  },
  coinValue: {
    fontSize: 16,
    color: '#43B049',
    fontWeight: 'bold',
  },
  addCoinCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    padding: 12,
    borderRadius: 16,
    marginHorizontal: 12,
    justifyContent: 'center',
    height: 52,
    marginBottom: 16,
    marginTop: 16,
  },
  addCoinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  addCoinIcon: {
    backgroundColor: COLORS.primary,
    marginRight: 10,
  },
  addCoinText: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  issueBtn: {
    backgroundColor: '#43B049',
    borderRadius: 32,
    paddingVertical: 8,
    width: '90%',
    alignSelf: 'center',
    marginBottom: 24,
    marginTop: 16,
  },
  issueBtnLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
