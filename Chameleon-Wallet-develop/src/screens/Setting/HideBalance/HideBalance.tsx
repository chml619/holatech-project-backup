import React, { useCallback } from 'react';
import Section from '../Section';
import { useSelector } from 'react-redux';

import { CurrencyIcon } from '@components/Icons';
import { actionUpdateShowWalletBalance } from '@src/store/setting';
import { hideWalletBalanceSelector } from '@src/store/setting/selectors';
import { Switch } from 'react-native-paper';
import { COLORS } from '@src/styles';

const HideBalanceSection = () => {

  const onToggleValue = useCallback(() => actionUpdateShowWalletBalance(), []);
  const showWalletBalance = useSelector(hideWalletBalanceSelector);

  return (
    <Section
      label='Hide my balance'
      headerIcon={<CurrencyIcon />}
      headerRight={<Switch onValueChange={onToggleValue} value={showWalletBalance} color={COLORS.primary} />}
    />
  );
};

export default React.memo(HideBalanceSection);
