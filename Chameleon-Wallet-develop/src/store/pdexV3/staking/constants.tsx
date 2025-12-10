import {coinStyles} from '@src/screens/Staking/Staking.styled';
import React from 'react';
import {Text} from 'react-native';

export const STAKING_MESSAGES = {
  staking: 'Stake',
  stakingMore: 'Stake more',
  stakingNow: 'Stake now',
  withdraw: 'Withdraw',
  buyCrypto: 'Buy crypto',
  selectCoin: 'Select coin',
  stakeSymbol: (symbol: any) => `Stake ${symbol}`,
  withdrawSymbol: (symbol: any) => `Withdraw ${symbol}`,
  orderReview: 'Order preview',
  reward: 'Reward',
  histories: 'Histories',
  history: 'History',
  portfolio: 'Portfolio',
  listCoins: 'Coins',
  stakeMore: 'Stake more',
  stakeNow: 'Stake now',
  withdrawReward: 'Withdraw reward',
  withdrawStaking: 'Withdraw stake',
  waitNFT: 'Waiting tickets...',
  cantWithdraw:
    "You don't have any spare tickets to make this transaction. Wait for one to free up, or mint another.",
  pendingNFTs: (onPress: any) => (
    <Text style={coinStyles.warning}>
      You don&apos;t have any spare tickets&nbsp;
      <Text
        style={{textDecorationLine: 'underline'}}
        onPress={() => typeof onPress === 'function' && onPress()}>
        {' '}
        NFTs
      </Text>{' '}
      to make this transaction. Wait for one to free up, or mint another.
    </Text>
  ),
};

export const formConfigsInvest = {
  formName: 'FORM_INVEST',
  input: 'input',
};

export const formConfigsWithdrawInvest = {
  formName: 'FORM_WITHDRAW_INVEST',
  input: 'input',
};

export const formConfigsWithdrawReward = {
  formName: 'FORM_WITHDRAW_REWARD',
  input: 'input',
};

export const TABS = {
  ROOT_ID: 'staking-home',
  TAB_COINS: 'staking-coins',
  TAB_PORTFOLIO: 'staking-portfolio',
};
