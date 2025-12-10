import useDebounceSelector from '@src/shared/hooks/debounceSelector';
import {
  currencySelector,
  hideWalletBalanceSelector,
} from '@src/store/setting/selectors';
import { COLORS } from '@src/styles';
import { formatAmount, formatPrice } from '@src/utils/token';
import format from '@utils/format';
import { PRVIDSTR } from 'chameleon-chain-web-js/build/wallet';
import replace from 'lodash/replace';
import round from 'lodash/round';
import React, { memo } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'styled-components/native';
import { useWithToken } from './useWithToken';
// import { styles } from '@src/components/Token/TokenFollow';
import { itemStyled } from '@src/screens/Setting/Keychain/keychain.styled';
// import Swipeout from 'react-native-swipeout';
import { CssView } from '@src/components/core/CssView';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Icon } from 'react-native-paper';

// Mock data for development and testing
export const MOCK_TOKEN_DATA: ITokenDefaultProps = {
  pDecimals: 9,
  displayName: 'Privacy',
  amount: 1234.567890123,
  symbol: 'PRV',
  isGettingBalance: false,
  style: {},
  isVerified: true,
  iconUrl: 'https://example.com/prv-icon.png',
  amountInPRV: 1234.567890123,
  price: 0.15,
  percentChange: 5.67,
  pricePrv: 1,
  swipable: true,
  handleRemoveToken: () => console.log('Remove token mock'),
  onPress: () => console.log('Token pressed mock'),
  priceUsd: 0.15,
  decimalDigits: '6',
  change: '+5.67',
  showGettingBalance: false,
  shortName: 'PRV',
  networkName: 'Incognito',
  tokenId: 'prv_token_id',
  network: 'INC',
};

interface ITokenProps {
  tokenId: string;
  pDecimals: number | string;
  displayName: string;
  amount: number;
  onPress: () => void;
  symbol: string;
  isGettingBalance: boolean;
  style: any;
  isVerified: boolean;
  iconUrl: string;
  amountInPRV: number;
  price: number;
  percentChange: number;
  pricePrv: number;
  swipable: boolean;
  handleRemoveToken: () => void;
}

interface ITokenDefaultProps extends ITokenProps {
  symbol: string;
  priceUsd: number;
  amount: number;
  pDecimals: string | number;
  decimalDigits: string;
  pricePrv: number;
  change: string;
  onPress: () => void;
  isGettingBalance: boolean;
  showGettingBalance: boolean;
  iconUrl: string;
  shortName: string;
  networkName: string;
  tokenId: string;
  network: string;
}

const TokenDefault = React.memo((props: ITokenDefaultProps) => {
  const {
    symbol,
    priceUsd,
    pDecimals,
    decimalDigits,
    pricePrv = 0,
    change,
    onPress,
    shortName,
    isGettingBalance,
    showGettingBalance,
    iconUrl,
    amount = 0,
    networkName,
    tokenId,
    network,
  } = props;

  useWithToken()
  const theme = useTheme();
  const shouldShowGettingBalance = isGettingBalance || showGettingBalance;
  const isToggleUSD = useDebounceSelector(currencySelector);
  const hideBalance = useDebounceSelector(hideWalletBalanceSelector);
  const balance = React.useMemo(() => {
    const price = isToggleUSD ? priceUsd : pricePrv;
    const amountCompare = formatAmount(
      price,
      amount,
      pDecimals,
      pDecimals,
      decimalDigits,
      false,
    );
    const tokenAmount = format.amountVer2(amount, pDecimals);
    const isTokenDecrease = change[0] === '-';
    const changeToNumber = Number(replace(change, '-', ''));
    const changeStr =
      changeToNumber === 0
        ? ''
        : `${isTokenDecrease ? '-' : '+'}${round(changeToNumber, 2)}%`;
    const changeColor = isTokenDecrease ? COLORS.red2 : COLORS.green;
    return {
      amountCompare,
      price: formatPrice(price),
      tokenAmount,
      changeStr,
      changeColor,
    };
  }, [priceUsd, pricePrv, amount, isToggleUSD]);

  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.coinCard}>
      <View style={styles.coinLeft}>
        <CssView borderRadius={22} overflow="hidden" marginRight={12}>
          <Icon
            size={32}
            source={iconUrl}
          />
        </CssView>
        <View>
          <Text style={styles.coinLabel}>{shortName}</Text>
          {!!network && tokenId !== PRVIDSTR && (
            <Text style={styles.coinSub}>{network}</Text>
          )}
        </View>
      </View>
      <Text style={styles.coinValue}>{!hideBalance ? balance.amountCompare : '****'}</Text>
    </TouchableOpacity>
  )
});

const handleDeleteCoin = (coinId: string) => {
  Alert.alert('WIP: REMOVED COIN')
}

const renderRightActions = (coinId: string) => () => {
  return (
    <View style={styles.deleteAction}>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteCoin(coinId)}>
        <Text style={styles.deleteText}>Remove</Text>
      </TouchableOpacity>
    </View>
  );
};


const Token = (props: ITokenProps) => {
  const { swipable } = props;
  const theme = useTheme();

  if (swipable === true) {
    return (
      <ReanimatedSwipeable
        key={props.tokenId}
        overshootRight={false}
        renderRightActions={renderRightActions(props.tokenId)}
        rightThreshold={40}
        containerStyle={styles.swipeableContainer}
      >
        <TokenDefault {...props} />
      </ReanimatedSwipeable>
    );
  }
  return (
    <View
      style={{
        ...itemStyled.swipeout,
        borderBottomColor: theme.border4,
      }}>
      {/* <TokenDefault {...props} /> */}
    </View>
  );
};

export default memo(Token);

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
    backgroundColor: '#FFF',
    padding: 16,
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
  },
  addCoinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  addCoinIcon: {
    backgroundColor: '#E6FFE6',
    marginRight: 10,
  },
  addCoinText: {
    fontSize: 16,
    color: '#43B049',
    fontWeight: 'bold',
  },
  swipeableContainer: {
    marginHorizontal: 12,
    marginBottom: 14,
  },
  deleteAction: {
    backgroundColor: '#FF4757',
    justifyContent: 'center',
    alignItems: 'center',
    width: 100,
    height: '100%',
    shadowColor: '#FF4757',
    shadowOffset: {
      width: -2,
      height: 0,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  deleteButton: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
    width: '100%',
    borderTopRightRadius: 22,
    borderBottomRightRadius: 22,
  },
  deleteText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});

