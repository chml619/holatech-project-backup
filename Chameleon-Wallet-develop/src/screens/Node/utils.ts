import _ from 'lodash';
// eslint-disable-next-line import/no-cycle
import { COINS } from '@src/constants';
// eslint-disable-next-line import/no-cycle
import { PRV_ID } from '@screens/Dex/constants';
import { toHumanAmount } from '@src/utils/common';

export const parseNodeRewardsToArray = (rewards: Record<string, number>, allTokens: any[]) => {
  const rewardList = (_(Object.keys(rewards)) || [])
    .map(id => {
      const value = rewards[id];
      const token = allTokens.find((token: any) => token.id === id) || {};
      return token && { ...token, balance: value, displayBalance: toHumanAmount(value, token.pDecimals) };
    })
    .filter(coin => coin && coin?.id === PRV_ID)
    .orderBy(item => item.displayBalance, 'desc')
    .value();

  if (rewardList.length === 0) {
    rewardList.push({
      ...COINS.PRV,
      balance: 0,
      displayBalance: 0,
    });
  }

  return rewardList;
};
