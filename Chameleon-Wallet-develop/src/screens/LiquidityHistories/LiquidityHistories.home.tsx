import Tabs from '@src/components/core/Tabs';
import React, { memo, useEffect } from 'react';
import { View } from 'react-native';
import { styled as mainStyle } from '../PDexV3.styled';
import { TABS } from './LiquidityHistories.constant';
import ContributeHistories from './LiquidityHistories.contribute';
import withHistories from './LiquidityHistories.enhance';
import RemovePoolHistories from './LiquidityHistories.removePool';
import WithdrawRewardHistories from './LiquidityHistories.reward';

const Home = ({ onRefresh }: { onRefresh: () => void }) => {
  useEffect(() => {
    onRefresh();
  }, []);
  return (
    <>
      <Tabs
        rootTabID={TABS.ROOT_TAB_HOME_LIQUIDITY_HISTORIES}
        useTab1
        hideBackButton={false}
        styledTabs={mainStyle.tab1}
        styledTabList={mainStyle.styledTabList1}
      >
        <View tabID={TABS.TAB_CONTRIBUTE_HISTORIES_ID} label="Contribute">
          <ContributeHistories />
        </View>
        <View tabID={TABS.TAB_REMOVE_POOL_HISTORIES_ID} label="Remove">
          <RemovePoolHistories />
        </View>
        <View tabID={TABS.TAB_WITHDRAW_REWARD_HISTORIES_ID} label="Rewards">
          <WithdrawRewardHistories />
        </View>
      </Tabs>
    </>
  );
};

export default withHistories(memo(Home));
