import SelectAccountButton from '@src/components/SelectAccountButton';
import useDebounceSelector from '@src/shared/hooks/debounceSelector';
import React, {useCallback, useState} from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import OrderLimit from '../OrderLimit';
import {styled} from './Trade.styled';
import Tabs from '@src/components/core/Tabs';
import {
  ROOT_TAB_TRADE,
  TAB_BUY_LIMIT_ID,
  TAB_MARKET_ID,
  TAB_SELL_LIMIT_ID,
  TAB_SWAP_ID,
} from '@src/store/pdexV3/trade/constant';
import {Row} from '@src/components/Row';
import BtnChart from '@src/components/Button/BtnChart';
import {navigateToChart} from '@src/router/NavigationServices';
import Swap from '../Swap/Swap';
import {LoadingContainer} from '@src/components/core';
import {useSelector} from '@src/store/getStore';
import {activedTabSelector} from '@src/store/tabs/selectors';
import {poolsSelector} from '@src/store/pdexV3/pools/selectors';
import {swapInfoSelector} from '@src/store/pdexV3/swap/selectors';
import {actionInitSwapForm} from '@src/store/pdexV3/swap/functions';
import {actionFetchPools} from '@src/store/pdexV3/pools/functions';
import {ExHandler} from '@src/services/exception';
import {resetPools} from '@src/store/pdexV3/pools';
import {resetOderLimitPdexV3} from '@src/store/pdexV3/oderLimit';
import {resetSwapPdexV3} from '@src/store/pdexV3/swap';
import {NFTTokenBottomBar} from '../NFTToken';
import {visibleBtnChartSelector} from '@src/store/pdexV3/oderLimit/selectors';
import {actionInit} from '@src/store/pdexV3/oderLimit/functions';
import {ScreenContainer} from '@src/components/ScreenContainer';
import {Avatar, Button, Icon} from 'react-native-paper';
import MainHeader from '@src/components/MainHeader/MainHeader';
import {CssView} from '@src/components/core/CssView';
import { SelectTokenModal } from '../Trade/SelectTokenModal';

const tabs = [
  {label: 'Deposit', icon: 'arrow-down-bold-circle-outline'},
  {label: 'Trade', icon: 'swap-horizontal'},
  {label: 'Add Liquidity', icon: 'wallet-plus-outline'},
];

// Mock tokens data (should match SelectTokenModal)
const tokens = [
  {
    id: '0',
    name: 'Chamelion',
    network: 'Chamelion',
    tokenName: 'CHML',
    icon: require('../../assets/images/coins/chameleon.png'),
    balance: 0,
    priceToUsdt: 1000,
  },
  {
    id: '1',
    name: 'Privacy Bitcoin',
    network: 'Bitcoin',
    tokenName: 'pBTC',
    icon: require('../../assets/images/coins/btc.png'),
    balance: 0.01,
    priceToUsdt: 1000,
  },
  {
    id: '2',
    name: 'Privacy Ethereum',
    network: 'ERC20',
    tokenName: 'pETH',
    icon: require('../../assets/images/coins/eth.png'),
    balance: 1,
    priceToUsdt: 500,
  },
  {
    id: '3',
    name: 'Privacy Tether',
    network: 'ERC20',
    tokenName: 'pUSDT',
    icon: require('../../assets/images/coins/usdt.png'),
    balance: 1200,
    priceToUsdt: 1,
  },
  {
    id: '4',
    name: 'Privacy BNB',
    network: 'BSC20',
    tokenName: 'pBNB',
    icon: require('../../assets/images/coins/bnb.png'),
    balance: 1200,
    priceToUsdt: 4.65,
  },
  {
    id: '5',
    name: 'Privacy Tron',
    network: 'TRC20',
    tokenName: 'pTRX',
    icon: require('../../assets/images/coins/tron.png'),
    balance: 1200,
    priceToUsdt: 0.11,
  },
];

const Trade = () => {
  const visibleBtnChart = useDebounceSelector(visibleBtnChartSelector);
  const [showSelectTokenModal, setShowSelectTokenModal] = React.useState<boolean>(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const {isFetching, isFetched} = useSelector(poolsSelector);
  const activedTab = useSelector(activedTabSelector)(ROOT_TAB_TRADE);
  const swapInfo = useDebounceSelector(swapInfoSelector);
  const [activeTab, setActiveTab] = useState(1); // 0: Deposit, 1: Trade, 2: Add Liquidity]
  const [fromToken, setFromToken] = useState(tokens[0]);
  const [toToken, setToToken] = useState(tokens[2]);

  // Mock input amount
  const [fromAmount, setFromAmount] = useState(0);
  const [toAmount, setToAmount] = useState(0);
  const [exchangeRate, setExchangeRate] = useState(0);

  const onRefresh = async () => {
    try {
      await setRefreshing(true);
      switch (activedTab) {
        case TAB_SWAP_ID: {
          await actionInitSwapForm({
            defaultPair: swapInfo?.defaultPair,
            refresh: true,
            shouldFetchHistory: true,
          });
          break;
        }
        case TAB_SELL_LIMIT_ID:
        case TAB_BUY_LIMIT_ID: {
          await actionInit();
          break;
        }
        case TAB_MARKET_ID: {
          await actionFetchPools();
          break;
        }
        default:
          break;
      }
    } catch (error) {
      new ExHandler(error).showErrorToast();
    } finally {
      await setRefreshing(false);
    }
  };
  React.useEffect(() => {
    return () => {
      resetPools();
      // actionResetChart(); //TODO
      resetOderLimitPdexV3();
      resetSwapPdexV3();
    };
  }, []);

  // Track which token is being selected ('from' or 'to')
  const [selectingTokenType, setSelectingTokenType] = useState<'from' | 'to'>(
    'from',
  );

  // Show modal for selecting 'from' token
  const showSelectFromTokenModal = () => {
    setSelectingTokenType('from');
    console.log('showSelectFromTokenModal');
    setShowSelectTokenModal(true);
  };

  // Show modal for selecting 'to' token
  const showSelectToTokenModal = () => {
    setSelectingTokenType('to');
    setShowSelectTokenModal(true);
  };

  const onSwapPositionToken = useCallback(() => {
    setFromToken(toToken);
    setToToken(fromToken);
    setFromAmount(toAmount);
    setToAmount(fromAmount);
  }, [fromToken, toToken, fromAmount, toAmount]);

    // Select token for 'from' or 'to'
    const handleSelectToken = (token: any) => {
      if (selectingTokenType === 'from') {
        setFromToken(token);
      } else {
        setToToken(token);
      }
    };

  // Swap function (mock)
  const swap = () => {
    // For demo, just log the swap
    console.log(
      `Swapping ${fromAmount} ${fromToken.tokenName} to ${toAmount} ${toToken.tokenName} at rate ${exchangeRate}`,
    );

    // Here you could update balances, show a toast, etc.
  };

  if (isFetching && !isFetched) {
    return <LoadingContainer />;
  }

  const isAddLiquidity = activeTab === 2;

  return (
    <ScreenContainer>
      {/* <View style={styled.container}>
        <Tabs
          rootTabID={ROOT_TAB_TRADE}
          defaultTabHeader
          styledTabs={styled.styledTabs}
          useTab1
          defaultTabIndex={0}
          styledTabList={styled.styledTabList}
          rightCustom={
            <Row style={styled.rightHeader}>
              {visibleBtnChart && (
                <BtnChart
                  onPress={navigateToChart}
                  style={{ marginRight: 15 }}
                />
              )}
              <View>
                <SelectAccountButton handleSelectedAccount={onRefresh} />
              </View>
            </Row>
          }>
          <View tabID={TAB_SWAP_ID} label="Swap">
            <Swap />
          </View>
            <View
              tabID={TAB_BUY_LIMIT_ID}
              label="Buy"
              onChangeTab={() => actionInit(false)}>
              <OrderLimit />
            </View>
            <View
              tabID={TAB_SELL_LIMIT_ID}
              label="Sell"
              onChangeTab={() => actionInit(false)}>
              <OrderLimit />
            </View>
        </Tabs>
      </View> */}
      {(activedTab === TAB_BUY_LIMIT_ID ||
        activedTab === TAB_SELL_LIMIT_ID) && <NFTTokenBottomBar />}
      <ScrollView
        contentContainerStyle={{flexGrow: 1}}
        showsVerticalScrollIndicator={false}>
        <MainHeader />
        <View style={styles.tabsRow}>
          {tabs.map((tab, idx) => (
            <TouchableOpacity
              key={tab.label}
              style={[
                styles.tabItem,
                activeTab === idx && styles.tabItemActive,
              ]}
              onPress={() => {
                if (idx === 0) {
                  //TODO
                  // setShowSelectAddressDepositModal(true);
                } else {
                  setActiveTab(idx);
                }
              }}
              activeOpacity={0.8}>
              <Avatar.Icon
                size={44}
                icon={tab.icon}
                style={[
                  styles.tabIcon,
                  activeTab === idx && styles.tabIconActive,
                ]}
                color={activeTab === idx ? '#43B049' : '#888'}
              />
              <Text
                style={[
                  styles.tabLabel,
                  activeTab === idx && styles.tabLabelActive,
                ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.tradeCard}>
          <View style={styles.tradeItem}>
            <CssView
              flexDirection="row"
              alignItems="center"
              justifyContent="space-between">
              <Text style={styles.tradeLabel}>
                {isAddLiquidity ? 'Deposit' : 'From'}
              </Text>
            </CssView>
            <CssView
              flexDirection="row"
              alignItems="center"
              justifyContent="space-between">
              <TextInput
                style={[styles.tradeValue, {minWidth: 60}]}
                value={fromAmount.toString()}
                keyboardType="numeric"
                onChangeText={text => {
                  setFromAmount(Number(text) || 0);
                }}
                placeholder="0.00"
                returnKeyType="done"
              />
              <TouchableOpacity
                style={styles.tradeCoinBox}
                onPress={showSelectFromTokenModal}>
                <Icon size={24} source={fromToken.icon} />
                <Text style={styles.tradeCoinText}>{fromToken.tokenName}</Text>
              </TouchableOpacity>
            </CssView>
            <CssView
              flexDirection="row"
              alignItems="center"
              justifyContent="space-between">
              <Text style={styles.tradeSubValue}>
                ≈${(fromAmount * (fromToken.priceToUsdt || 1)).toFixed(2)}
              </Text>
              <View style={styles.tradeBalanceBox}>
                <Text style={styles.tradeBalanceLabel}>
                  Balance: {fromToken.balance}
                </Text>
              </View>
            </CssView>
          </View>
          <TouchableOpacity
            onPress={onSwapPositionToken}
            style={styles.tradeSwitchRow}>
            <Avatar.Icon
              size={40}
              icon="swap-vertical"
              style={styles.tradeSwitchIcon}
              color="#FFF"
            />
          </TouchableOpacity>
          <View style={[styles.tradeItem, {marginTop: 8}]}>
            <View style={styles.tradeRow}>
              <View style={{flex: 1}}>
                <Text style={styles.tradeLabel}>
                  {isAddLiquidity ? 'Deposit' : 'To'}
                </Text>
                <TextInput
                  style={[styles.tradeValue, {minWidth: 60}]}
                  value={toAmount.toString()}
                  keyboardType="numeric"
                  onChangeText={text => {
                    setToAmount(Number(text) || 0);
                  }}
                  placeholder="0.00"
                  returnKeyType="done"
                />
              </View>
              <TouchableOpacity
                style={styles.tradeCoinBox}
                onPress={showSelectToTokenModal}>
                <Icon size={24} source={toToken.icon} />
                <Text style={styles.tradeCoinText}>{toToken.tokenName}</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={[styles.tradeItem, {marginTop: 8}]}>
            <View style={styles.tradeInfoRow}>
              <Text style={styles.tradeInfoLabel}>Exchange Rate</Text>
              <Text style={styles.tradeInfoValue}>
                1 {fromToken.tokenName} = {exchangeRate.toFixed(6)}{' '}
                {toToken.tokenName}
              </Text>
            </View>
            <View style={styles.tradePoolBox}>
              <Text style={styles.tradePoolLabel}>Pool Size</Text>
              <Text style={styles.tradePoolValue}>
                1.5696 BTC + 9,695.5681 USDT
              </Text>
            </View>
          </View>
          <Button
            mode="contained"
            style={styles.tradeBtn}
            labelStyle={styles.tradeBtnLabel}
            onPress={swap}>
            {isAddLiquidity ? 'Add Liquidity' : 'Trade'}
          </Button>
        </View>
      </ScrollView>
      <SelectTokenModal
        visible={showSelectTokenModal}
        onSelectToken={handleSelectToken}
        onClose={() => setShowSelectTokenModal(false)}
      />
    </ScreenContainer>
  );
};

export default React.memo(Trade);

const styles = StyleSheet.create({
  tabsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 8,
    marginTop: 8,
    marginBottom: 16,
  },
  tabItem: {
    flex: 1,
    height: 97,
    borderWidth: 3,
    borderColor: '#F8FFFB',
    alignItems: 'center',
    backgroundColor: '#F8FFFB',
    borderRadius: 18,
    padding: 10,
    marginHorizontal: 4,
  },
  tabItemActive: {
    height: 97,
    borderWidth: 3,
    borderColor: '#A7F3D0',
    backgroundColor: '#fff',
    shadowColor: '#43B049',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  tabIcon: {
    backgroundColor: '#E6FFE6',
    marginBottom: 4,
  },
  tabIconActive: {
    backgroundColor: '#E6FFE6',
  },
  tabLabel: {
    fontSize: 14,
    color: '#888',
    fontWeight: '600',
  },
  tabLabelActive: {
    color: '#43B049',
    fontWeight: 'bold',
  },
  tradeCard: {
    marginHorizontal: 12,

    marginBottom: 18,
  },
  tradeItem: {
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255, 0.5)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255, 0.75)',
    padding: 18,
  },
  tradeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  tradeLabel: {
    fontSize: 18,
    color: '#111',
    fontWeight: '600',
    marginBottom: 2,
  },
  tradeValue: {
    fontSize: 24,
    color: '#111',
    fontWeight: 'bold',
    marginBottom: 2,
  },
  tradeSubValue: {
    fontSize: 14,
    color: '#888',
    marginBottom: 2,
  },
  tradeCoinBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(34, 185, 88, 1)',
    gap: 4,
  },
  tradeCoinIcon: {
    backgroundColor: 'transparent',
    marginRight: 4,
  },
  tradeCoinText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111',
    marginRight: 2,
  },
  tradeCoinCheck: {
    fontSize: 16,
    color: '#43B049',
    fontWeight: 'bold',
  },
  tradeBalanceBox: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  tradeBalanceLabel: {
    fontSize: 12,
    color: '#888',
  },
  tradeBalanceValue: {
    fontSize: 14,
    color: '#111',
    fontWeight: 'bold',
  },
  tradeSwitchRow: {
    alignItems: 'center',
    marginVertical: 8,
    position: 'absolute',
    left: 0,
    right: 0,
    top: 116,
    zIndex: 999,
  },
  tradeSwitchIcon: {
    backgroundColor: 'rgba(34, 185, 88, 1)',
    borderWidth: 6,
    borderColor: '#FFF',
  },
  tradeInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 4,
  },
  tradeInfoLabel: {
    fontSize: 14,
    color: '#888',
    fontWeight: '600',
  },
  tradeInfoValue: {
    fontSize: 14,
    color: '#111',
    fontWeight: 'bold',
  },
  tradePoolBox: {
    backgroundColor: 'rgba(245, 245, 245, 1)',
    borderRadius: 14,
    padding: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  tradePoolLabel: {
    fontSize: 14,
    color: '#888',
    fontWeight: '600',
    marginBottom: 2,
  },
  tradePoolValue: {
    fontSize: 16,
    color: '#111',
    fontWeight: 'bold',
  },
  tradeBtn: {
    backgroundColor: 'rgba(34, 185, 88, 1)',
    borderRadius: 99,
    paddingVertical: 8,
    width: '100%',
    alignSelf: 'center',
    marginTop: 16,
  },
  tradeBtnLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  activityHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginLeft: 16,
  },
  viewAllBtn: {
    backgroundColor: 'transparent',
    marginRight: 16,
  },
  viewAllBtnLabel: {
    color: '#43B049',
    fontWeight: 'bold',
    fontSize: 14,
  },
  activityCard: {
    marginHorizontal: 16,
    marginBottom: 14,
    borderRadius: 16,
    padding: 16,
    backgroundColor: '#fff',
    elevation: 1,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activityType: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111',
  },
  activityId: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  activityAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#262626',
    marginBottom: 2,
  },
  activityAccount: {
    fontSize: 14,
    color: '#888',
    fontWeight: '600',
    marginBottom: 2,
  },
  activityDate: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  statusBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 2,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  statusBadgeText: {
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 10,
    paddingBottom: 30,
    paddingHorizontal: 20,
    minHeight: 200,
  },
  bottomSheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#ddd',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  bottomSheetTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111',
    marginBottom: 20,
    textAlign: 'center',
  },
  bottomSheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 10,
    backgroundColor: '#F8FFFB',
  },
  bottomSheetOptionTextContainer: {
    flex: 1,
    marginLeft: 15,
  },
  bottomSheetOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
    marginBottom: 2,
  },
  bottomSheetOptionSubtitle: {
    fontSize: 13,
    color: '#888',
    lineHeight: 18,
  },
});
