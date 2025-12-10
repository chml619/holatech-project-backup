import { RefreshControl } from '@components/core';
import { EmptyBookIcon } from '@components/Icons';
import ModalBottomSheet from '@components/Modal/features/ModalBottomSheet';
import withFetch from './useStakingFetch';
import { styled as mainStyle } from '../PDexV3.styled';
import { navigateToStakingDetail } from '@src/router/NavigationServices';
import { actionToggleModal } from '@src/store/modal/functions';
import React, { memo } from 'react';
import { FlatList, View } from 'react-native';
import { useSelector } from 'react-redux';
import { HeaderRow, OneRowCoin, PortfolioItem } from './Staking.item';
import stakingSelectors from '@src/store/pdexV3/staking/selectors';
import useStakingFetch from './useStakingFetch';

const StakingPortfolio = () => {

  const {handleFetchCoins} = useStakingFetch();
  const coins = useSelector(stakingSelectors.stakingCoinsSelector);
  const isFetching = useSelector(stakingSelectors.isFetchingCoinsSelector);
  const renderModelCell = (data: any) => (
    <OneRowCoin token={data.token} valueText={data.rewardStr} />
  );
  const showDetailReward = React.useCallback((rewardsMerged: any) => {
    actionToggleModal({
      data: (
        <ModalBottomSheet
          title="Rewards"
          headerView={<HeaderRow array={['Name', 'Amount']} />}
          contentView={
            <View style={{marginTop: 24}}>
              {rewardsMerged.map(renderModelCell)}
            </View>
          }
        />
      ),
      visible: true,
      shouldCloseModalWhenTapOverlay: true,
    });
  }, []);

  const renderItem = React.useCallback(
    data => (
      <PortfolioItem
        item={data.item}
        onPressArrow={showDetailReward}
        onPressItem={() => navigateToStakingDetail(data?.item?.tokenId)}
      />
    ),
    [showDetailReward]
  );

  const renderContent = () => {
    return (
      <FlatList
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={handleFetchCoins}
          />
        }
        data={coins}
        renderItem={renderItem}
        keyExtractor={item => item.tokenId}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{flexGrow: 1}}
        ListEmptyComponent={
          <EmptyBookIcon message="You aren't staking any coins right now. Browse the list and find a yield you like." />
        }
      />
    );
  };
  return <View style={mainStyle.fullFlex}>{renderContent()}</View>;
};

export default memo(StakingPortfolio)
