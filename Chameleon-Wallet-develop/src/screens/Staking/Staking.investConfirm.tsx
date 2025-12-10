import React, {memo} from 'react';
import {View} from 'react-native';
import {styled as mainStyle} from '../PDexV3.styled';
import {confirmStyle} from './Staking.styled';
import Header from '@src/components/Header/Header';
import { STAKING_MESSAGES } from '@src/store/pdexV3/staking/constants';
import { useSelector } from '@src/store/getStore';
import ScrollView from '@src/components/core/ScrollView/Component';
import { Text } from '@src/components/core';
import RowSpaceText from '@src/components/core/RowSpaceText';
import RoundCornerButton from '@src/components/core/RoundCornerButton';
import { investInputAmount, investPoolSelector, stakingFeeSelector } from '@src/store/pdexV3/staking/selectors';

const StakeMoreConfirm = () => {
  const coin = useSelector(investPoolSelector);
  const inputAmount = useSelector(investInputAmount);
  const fee = useSelector(stakingFeeSelector);
  return (
    <View style={mainStyle.container}>
      <Header title={STAKING_MESSAGES.orderReview} />
      <ScrollView>
        <View style={confirmStyle.mainInfo}>
          <Text style={confirmStyle.bigText}>{STAKING_MESSAGES.staking}</Text>
          <Text style={{fontSize: 18}} numberOfLines={3}>
            {inputAmount.inputText} {coin.token.symbol}
          </Text>
          <RowSpaceText
            label="Deposit"
            value={inputAmount.depositSymbolStr}
            style={{marginTop: 30}}
          />
          <RowSpaceText label="Fee" value={fee.feeAmountSymbolStr} />
          <RoundCornerButton
            style={[confirmStyle.button, mainStyle.button]}
            title="Confirm"
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default memo(StakeMoreConfirm);
