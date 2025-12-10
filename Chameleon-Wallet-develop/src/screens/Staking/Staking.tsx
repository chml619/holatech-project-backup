import { CalendarClockIcon as CalendarIcon } from '@components/Icons';
import SelectAccountButton from '@components/SelectAccountButton';
import { BtnSecondary } from '@components/core/Button';
import { Row } from '@src/components/Row';
import AmountGroup from '@src/components/core/AmountGroup';
import Tabs from '@src/components/core/Tabs';
import {
  navigateToStakingHistories,
  navigateToStakingMoreCoins,
} from '@src/router/NavigationServices';
import { defaultAccountSelector } from '@src/store/account/selectors';
import { STAKING_MESSAGES, TABS } from '@src/store/pdexV3/staking/constants';
import stakingSelectors from '@src/store/pdexV3/staking/selectors';
import React, { memo } from 'react';
import { SafeAreaView, View } from 'react-native';
import { useSelector } from 'react-redux';
import NFTTokenBottomBar from '../NFTToken/NFTToken.bottomBar';
import { styled as mainStyle } from '../PDexV3.styled';
import StakingPools from './Staking.pools';
import StakingPortfolio from './Staking.portfolio';
import useStakingFetch from './useStakingFetch';

// TODO: DO UNTIL HERE
const Reward = React.memo(() => {
  const {rewardUSDStr, rewardPRVStr} = useSelector(
    stakingSelectors.stakingRewardSelector,
  );
  const isFetching = useSelector(stakingSelectors.isFetchingCoinsSelector);
  return (
    <Row center style={{marginTop: 15}}>
      <AmountGroup
        amountStr={rewardUSDStr}
        subAmountStr={rewardPRVStr}
        loading={isFetching}
      />
      <CalendarIcon
        btnStyle={{paddingLeft: 15, position: 'absolute', right: 0, top: 0}}
        onPress={navigateToStakingHistories}
      />
    </Row>
  );
});

const Staking = () => {
  const {handleFetchData, onFreeData} = useStakingFetch();
  const account = useSelector(defaultAccountSelector);
  const isStaking = useSelector(stakingSelectors.isExistStakingSelector);
  const onStakingMore = () => navigateToStakingMoreCoins();
  React.useEffect(() => {
    setTimeout(() => {
      typeof handleFetchData === 'function' && handleFetchData();
    }, 300);
    return () => {
      onFreeData();
    };
  }, [account?.paymentAddress]);

  const TabPools = React.useMemo(
    () => (
      <View tabID={TABS.TAB_COINS} label={STAKING_MESSAGES.listCoins}>
        <Reward />
        <StakingPools />
      </View>
    ),
    [],
  );

  const TabPortfolio = React.useMemo(
    () => (
      <View tabID={TABS.TAB_PORTFOLIO} label={STAKING_MESSAGES.portfolio}>
        <Reward />
        <StakingPortfolio />
      </View>
    ),
    [],
  );

  return (
    <>
      <Tabs
        rootTabID={TABS.ROOT_ID}
        styledTabs={mainStyle.tab1}
        styledTabList={mainStyle.styledTabList1}
        defaultTabIndex={1}
        useTab1
        hideBackButton={false}
        rightCustom={
          <Row>
            <SelectAccountButton />
          </Row>
        }>
        {TabPools}
        {TabPortfolio}
      </Tabs>
      <SafeAreaView>
        <BtnSecondary
          title={
            isStaking ? STAKING_MESSAGES.stakeMore : STAKING_MESSAGES.stakeNow
          }
          onPress={onStakingMore}
        />
      </SafeAreaView>
      <NFTTokenBottomBar />
    </>
  );
};

export default memo(Staking);
