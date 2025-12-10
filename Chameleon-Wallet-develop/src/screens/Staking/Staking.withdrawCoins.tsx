import React from 'react';
import { RefreshControl, TouchableOpacity, View } from 'react-native';
import { batch, useSelector } from 'react-redux';
import { styled as mainStyle } from '../PDexV3.styled';

import { Text } from '@src/components/core';
import ScrollView from '@src/components/core/ScrollView/Component';
import Header from '@src/components/Header/Header';
import { Row } from '@src/components/Row';
import {
  navigateToStakingWithdrawInvest,
  navigateToStakingWithdrawReward,
} from '@src/router/NavigationServices';
import { STAKING_MESSAGES } from '@src/store/pdexV3/staking/constants';
import {
  actionSetWithdrawInvestCoin,
  actionSetWithdrawRewardCoin,
} from '@src/store/pdexV3/staking/functions';
import { stakingCoinsSelector } from '@src/store/pdexV3/staking/selectors';
import { coinStyles as coinStyled } from './Staking.styled';
import useStakingFetch from './useStakingFetch';

const CoinItem = React.memo(({coin}) => {
  const {token, tokenId, balanceStakingStr, balanceRewardStakingStr} = coin;
  const navigateWithdawInvest = () => {
    batch(() => {
      actionSetWithdrawInvestCoin({tokenID: tokenId});
      navigateToStakingWithdrawInvest();
    });
  };
  const navigateWithdawReward = () => {
    batch(() => {
      actionSetWithdrawRewardCoin({tokenID: tokenId});
      navigateToStakingWithdrawReward();
    });
  };
  return (
    <View key={tokenId}>
      {!!balanceStakingStr && (
        <TouchableOpacity
          style={coinStyled.coin}
          onPress={navigateWithdawInvest}>
          <Row>
            <Text style={coinStyled.coinName}>{token.symbol}</Text>
            <View style={coinStyled.flex}>
              <Text style={[coinStyled.coinName, coinStyled.textRight]}>
                {balanceStakingStr}
              </Text>
            </View>
          </Row>
          <Text style={coinStyled.coinExtra}>{STAKING_MESSAGES.staking}</Text>
        </TouchableOpacity>
      )}
      {!!balanceRewardStakingStr && (
        <TouchableOpacity
          style={coinStyled.coin}
          onPress={navigateWithdawReward}>
          <Row>
            <Text style={coinStyled.coinName}>{token.symbol}</Text>
            <View style={coinStyled.flex}>
              <Text style={[coinStyled.coinName, coinStyled.textRight]}>
                {balanceRewardStakingStr}
              </Text>
            </View>
          </Row>
          <Text style={coinStyled.coinExtra}>{STAKING_MESSAGES.reward}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
});

const StakingWithdrawCoins = React.memo(() => {
  const coins = useSelector(stakingCoinsSelector);

  const {handleFetchData} = useStakingFetch();

  const renderItem = coin => <CoinItem coin={coin} />;
  return (
    <View style={mainStyle.container}>
      <Header title={STAKING_MESSAGES.withdraw} />
      <ScrollView
      refreshControl={
        <RefreshControl refreshing={false} onRefresh={handleFetchData} />
      }
      >
        <View style={coinStyled.coinContainer}>
          {(coins || []).map(renderItem)}
        </View>
      </ScrollView>
    </View>
  );
});

export default StakingWithdrawCoins;
