import React, { memo, useMemo } from 'react';

import { View } from '@components/core';
import { Text } from '@components/core/Text';
import IconEye from '@components/Icons/icon.eye';
import { PRV } from '@services/wallet/tokenService';
import { Row } from '@src/components/Row';
import { Amount } from '@src/components/Token/TokenAmount';
import useDebounceSelector from '@src/shared/hooks/debounceSelector';
import { useSelector } from '@src/store/getStore';
import { actionUpdateShowWalletBalance } from '@src/store/setting';
import { hideWalletBalanceSelector } from '@src/store/setting/selectors';
import {
  isGettingBalance as isGettingTotalBalanceSelector,
  totalShieldedTokensSelector,
} from '@src/store/shared/selectors';
import globalStyled from '@src/theme/theme.styled';
import isNaN from 'lodash/isNaN';
import { TouchableOpacity } from 'react-native';
import { styledBalance } from './Wallet.styled';

const Balance = React.memo(({ hideBalance }: { hideBalance: boolean }) => {
  const rawTotalShielded = useDebounceSelector(totalShieldedTokensSelector);
  const isGettingTotalBalance = useSelector(isGettingTotalBalanceSelector).length > 0;

  const totalShielded = useMemo(() => {
    if (isNaN(rawTotalShielded) || rawTotalShielded == null) {
      return 0;
    }
    return rawTotalShielded;
  }, [rawTotalShielded]);

  return (
    <View style={[styledBalance.container]}>
      <Row centerVertical spaceBetween>
        <Text style={styledBalance.title}>Shielded balance</Text>
        {/* <WalletAddToken /> */}
      </Row>
      <Row style={styledBalance.wrapBalance} center>
        <TouchableOpacity
          style={styledBalance.wrapperAmount}
          onPress={actionUpdateShowWalletBalance}
          activeOpacity={1}>
          <Amount
            amount={totalShielded}
            pDecimals={PRV.pDecimals}
            showSymbol={false}
            isGettingBalance={isGettingTotalBalance}
            customStyle={styledBalance.balance}
            hasPSymbol
            stylePSymbol={styledBalance.pSymbol}
            containerStyle={styledBalance.balanceContainer}
            ellipsizeMode="clip"
            size="large"
            hideBalance={hideBalance}
            fromBalance
            rightIcon={
              <View style={styledBalance.btnHideBalance}>
                <IconEye hideEye={!hideBalance} />
              </View>
            }
          />
        </TouchableOpacity>
      </Row>
    </View>
  );
});

const WalletExtra = memo(() => {
  const hideBalance = useSelector(hideWalletBalanceSelector);
  return (
    <View borderTop style={[globalStyled.defaultPaddingHorizontal]}>
      <Balance hideBalance={hideBalance} />
    </View>
  );
});

export default memo(WalletExtra);
