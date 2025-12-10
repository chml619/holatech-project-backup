import { View } from '@src/components/core';
import React, { useCallback } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

import BtnInfo from '@src/components/Button/BtnInfo';
import Header from '@src/components/Header/Header';
import { Amount } from '@src/components/Token/TokenAmount';
import WrapContainer from '@src/components/WrapContainer';
import { CONSTANT_APP } from '@src/constants';
import { useNavigationParam } from '@src/hooks';
import useWithLazy from '@src/hooks/useWithLazy';
import {
  goBack,
  navigateToReceiveCrypto,
  navigateToSend
} from '@src/router/NavigationServices';
import useDebounceSelector from '@src/shared/hooks/debounceSelector';
import useFeatureConfig from '@src/shared/hooks/useFeatureConfig';
import {
  defaultAccountSelector,
  isGettingBalance as isGettingMainCryptoBalanceSelector,
} from '@src/store/account/selectors';
import { followTokenItemSelector } from '@src/store/followList/selectors';
import { actionToggleModal } from '@src/store/modal/functions';
import {
  selectedPrivacy,
  selectedPrivacyByFollowedSelector,
  selectedPrivacy as selectedPrivacySelector,
} from '@src/store/selectedPrivacy/selectors';
import { actionUpdateShowWalletBalance } from '@src/store/setting';
import { hideWalletBalanceSelector } from '@src/store/setting/selectors';
import { isGettingBalance as isGettingBalanceSharedSelector } from '@src/store/shared/selectors';
import {
  historyTokenSelector,
  isGettingBalance as isGettingTokenBalanceSelector,
} from '@src/store/token/selectors';
import { fontNames } from '@src/styles';
import { Icon } from 'react-native-paper';
import { useTheme } from 'styled-components/native';
import { useHistoryEffect } from '../History';
import HistoryToken from '../HistoryToken';
import MainCryptoHistory from '../MainCryptoHistory';
import { balanceStyled, historyStyled } from './Detail.styled';

const tabs = [
  { label: 'Send', icon: require('../../../assets/images/Send.png') },
  { label: 'Receive', icon: require('../../../assets/images/Receive.png') },
  { label: 'Shield', icon: require('../../../assets/images/Shield.png') },
];


const Balance = React.memo(() => {
  const selected = useDebounceSelector(selectedPrivacy);
  const tokenID = useNavigationParam('tokenId', '');
  const token = useDebounceSelector(followTokenItemSelector)(tokenID);
  const theme = useTheme();
  const isGettingBalance = useDebounceSelector(
    isGettingBalanceSharedSelector,
  ).includes(selected?.tokenId);
  const tokenData = {
    ...selected,
    isGettingBalance,
  };
  const hideBalance = useDebounceSelector(hideWalletBalanceSelector);
  const toggleHideBalance = () => actionUpdateShowWalletBalance();

  const amountProps = {
    customStyle: balanceStyled.amount,
    ...tokenData,
    showSymbol: false,
  };
  const changePriceProps = {
    customStyle: balanceStyled.changePrice,
    ...tokenData,
  };

  return (
    <View style={styles.balanceWrapper}>
      <Text style={styles.balanceText}>Balance</Text>
      <TouchableOpacity
        activeOpacity={1}
        onPress={toggleHideBalance}>
        <Amount
          {...amountProps}
          amount={token?.amount}
          hideBalance={hideBalance}
          showSymbol={true}
          fromBalance
        />
      </TouchableOpacity>
      {/* <Price
          pricePrv={selected?.pricePrv}
          priceUsd={selected?.priceUsd}
          textStyle={{ color: theme.text3 }}
        /> */}
      {/* <ChangePrice {...changePriceProps} /> */}
    </View>
  )
});

const History = React.memo(() => {
  const selectedPrivacy = useDebounceSelector(selectedPrivacySelector);
  const [page, setPage] = React.useState(15);

  const onLoadmoreHistory = React.useCallback(() => {
    setPage(page => page + 15);
  }, []);

  return (
    <View style={[historyStyled.container, { marginTop: 12 }]}>
      {selectedPrivacy?.isMainCrypto ? (
        <MainCryptoHistory page={page} onLoadmoreHistory={onLoadmoreHistory} />
      ) : (
        <HistoryToken page={page} onLoadmoreHistory={onLoadmoreHistory} />
      )}
    </View>
  );
});

const Detail = (props) => {
  useWithLazy({ shouldLazy: true });
  const selected = useDebounceSelector(selectedPrivacySelector);
  const { isFetching } = useDebounceSelector(historyTokenSelector);
  const token = useDebounceSelector(selectedPrivacyByFollowedSelector);
  const isGettingTokenBalance = useDebounceSelector(
    isGettingTokenBalanceSelector,
  );
  const isGettingMainCryptoBalance = useDebounceSelector(
    isGettingMainCryptoBalanceSelector,
  );
  const defaultAccount = useDebounceSelector(defaultAccountSelector);
  const refreshing =
    !!isFetching || selected?.isMainCrypto
      ? isGettingMainCryptoBalance.length > 0 || !defaultAccount
      : isGettingTokenBalance.length > 0 || !token;
  const onGoBack = useCallback(() => goBack(), []);
  const { onRefresh } = useHistoryEffect();

  const handleSend = useCallback(() => {
    navigateToSend();
    actionToggleModal({ visible: false });
  }, []);

  const handleReceive = useCallback(() => {
    navigateToReceiveCrypto();
    actionToggleModal({ visible: false });
  }, []);
  const [onPressSend, isSendDisabled] = useFeatureConfig(
    CONSTANT_APP.DISABLED.SEND,
    handleSend,
  );

  const onTabPress = useCallback((tab: any) => {
    if (tab === 'Receive') {
      handleReceive()
    } else if (tab === 'Send') {
      onPressSend()
    }
  }, [handleReceive, onPressSend]);

  return (
    <WrapContainer>
      <Header
        title={selected?.name || 'Demo'}
        customHeaderTitle={<BtnInfo />}
        onGoBack={onGoBack}
        handleSelectedAccount={onRefresh}
      />
      <Balance />
      <View style={styles.tabsRow}>
        {tabs.map((tab, idx) => (
          <TouchableOpacity
            key={tab.label}
            style={[styles.tabItem]}
            onPress={() => onTabPress(tab.label)}
            activeOpacity={0.8}>
            <Icon size={44} source={tab.icon} />
            <Text style={[styles.tabLabel]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View borderTop fullFlex>
        <History {...{ ...props, refreshing }} />
      </View>
    </WrapContainer>
  );
};
export default React.memo(Detail);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E6FFE6',
  },
  tabsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 16,
    gap: 16,
    marginHorizontal: 16,
  },
  tabItem: {
    flex: 1,
    height: 97,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.7)',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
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
    shadowOffset: { width: 0, height: 4 },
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
    paddingTop: 4,
    fontSize: 14,
    color: '#888',
    fontWeight: '600',
  },
  tabLabelActive: {
    color: '#43B049',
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
  balanceWrapper: {
    marginVertical: 16,
    marginHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 16,
    height: 56,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  balanceText: {
    color: '#000',
    fontFamily: fontNames.bold,
    fontSize: 16,
  }
});

