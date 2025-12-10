import Header from '@src/components/Header/Header';
import ScrollView from '@src/components/core/ScrollView/Component';
import {navigateToStakingMoreInput} from '@src/router/NavigationServices';
import {useSelector} from '@src/store/getStore';
import {STAKING_MESSAGES} from '@src/store/pdexV3/staking/constants';
import {actionSetInvestCoin} from '@src/store/pdexV3/staking/functions';
import stakingSelectors from '@src/store/pdexV3/staking/selectors';
import {PRVIDSTR} from 'chameleon-chain-web-js/build/wallet';
import orderBy from 'lodash/orderBy';
import React, {memo, useCallback} from 'react';
import {RefreshControl, View} from 'react-native';
import {batch} from 'react-redux';
import {styled as mainStyle} from '../PDexV3.styled';
import {HeaderRow, OneRowCoin} from './Staking.item';
import {coinStyles as coinStyled} from './Staking.styled';
import useStakingFetch from './useStakingFetch';

const CoinItem = memo(({coin}) => {
  const {token, userBalanceStr, userBalance, tokenId} = coin;
  const onInvestCoin = () => {
    batch(() => {
      actionSetInvestCoin({tokenID: tokenId});
      navigateToStakingMoreInput();
    });
  };
  return (
    <OneRowCoin
      valueText={userBalanceStr}
      token={token}
      disabled={!userBalance}
      onPress={onInvestCoin}
    />
  );
});

const StakingMoreCoins = () => {
  const {handleFetchStakingPools} = useStakingFetch();

  const coins = orderBy(
    useSelector(stakingSelectors.stakingPoolSelector),
    [c => c.tokenId === PRVIDSTR, 'userBalanceStr'],
    ['desc', 'asc'],
  );
  const isFetching = useSelector(stakingSelectors.isFetchingPoolSelector);
  const onRefresh = useCallback(() => {
    handleFetchStakingPools && handleFetchStakingPools();
  }, [handleFetchStakingPools]);
  return (
    <View style={mainStyle.container}>
      <Header title={STAKING_MESSAGES.selectCoin} />
      <HeaderRow array={['Name', 'Balance']} />
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={isFetching} onRefresh={onRefresh} />
        }
        style={[coinStyled.coinContainer, {marginTop: 25}]}>
        {coins.map(coin => (
          <CoinItem coin={coin} />
        ))}
      </ScrollView>
    </View>
  );
};

export default memo(StakingMoreCoins);
