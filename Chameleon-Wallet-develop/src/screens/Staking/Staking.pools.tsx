import { RefreshControl } from '@components/core';
import { navigateToStakingMoreInput } from '@src/router/NavigationServices';
import { actionSetInvestCoin } from '@src/store/pdexV3/staking/functions';
import stakingSelectors from '@src/store/pdexV3/staking/selectors';
import React, { memo } from 'react';
import { FlatList, View } from 'react-native';
import { batch, useSelector } from 'react-redux';
import { styled as mainStyle } from '../PDexV3.styled';
import { PoolItem } from './Staking.item';
import useStakingFetch from './useStakingFetch';

const StakingPools = () => {
  const {handleFetchStakingPools} = useStakingFetch();
  const pools = useSelector(stakingSelectors.stakingPoolSelector);
  const isFetching = useSelector(stakingSelectors.isFetchingPoolSelector);
  const onInvestCoin = (tokenId: string) => {
    batch(() => {
      actionSetInvestCoin({tokenID: tokenId});
      navigateToStakingMoreInput();
    });
  };
  const renderItem = data => (
    <PoolItem
      item={data.item}
      onPress={onInvestCoin}
      isLast={data.index === pools.length - 1}
    />
  );
  return (
    <View style={mainStyle.fullFlex}>
      <FlatList
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={handleFetchStakingPools}
          />
        }
        data={pools}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

export default memo(StakingPools);
