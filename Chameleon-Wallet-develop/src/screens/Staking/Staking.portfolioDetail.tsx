import { BtnPrimary, BtnSecondary } from '@components/core/Button';
import { ArrowDown } from '@components/Icons';
import ModalBottomSheet from '@components/Modal/features/ModalBottomSheet';
import { useFocusEffect } from '@react-navigation/native';
import RowSpaceText from '@src/components/core/RowSpaceText';
import Header from '@src/components/Header/Header';
import LoadingTx from '@src/components/LoadingTx';
import { Row } from '@src/components/Row';
import { Icon } from '@src/components/Token/Token.shared';
import { useNavigationParam } from '@src/hooks';
import {
  navigateToNFTToken,
  navigateToStakingWithdrawInvest,
} from '@src/router/NavigationServices';
import { isFetchingNFTSelector } from '@src/store/account/selectors';
import { actionToggleModal } from '@src/store/modal/functions';
import { STAKING_MESSAGES } from '@src/store/pdexV3/staking/constants';
import {
  actionFetchCoins,
  actionSetWithdrawInvestCoin,
} from '@src/store/pdexV3/staking/functions';
import stakingSelectors from '@src/store/pdexV3/staking/selectors';
import { COLORS } from '@src/styles';
import debounce from 'lodash/debounce';
import isEmpty from 'lodash/isEmpty';
import React, { memo, useCallback } from 'react';
import {
  RefreshControl,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';
import { styled as mainStyle } from '../PDexV3.styled';
import { HeaderRow, OneRowCoin } from './Staking.item';
import { coinStyles as coinStyled } from './Staking.styled';
import { useWithTransaction } from './useWithTransaction';

const PortfolioDetail = () => {
  const {
    onWithdrawReward,
    _error: error,
    setError,
    loadingTx,
  } = useWithTransaction();

  const tokenId = useNavigationParam('tokenId', '');
  const coin = useSelector(stakingSelectors.stakingCoinByTokenIDSelector)(
    tokenId,
  );
  const pool = useSelector(stakingSelectors.stakingPoolByTokenId)(tokenId);
  const {feeAmount} = useSelector(stakingSelectors.stakingFeeSelector);
  const loading = useSelector(isFetchingNFTSelector);
  const onFetchData = () => {
    actionFetchCoins();
    setError('');
  };
  const debounceFetchData = debounce(React.useCallback(onFetchData, []), 300);
  const renderModelCell = data => (
    <OneRowCoin token={data.token} valueText={data.rewardStr} />
  );
  const showDetailReward = () => {
    const {rewardsMerged} = coin.reward || {};
    if (isEmpty(rewardsMerged)) return;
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
  };

  const renderWarning = (hasPendingNFT: boolean, cantWithdraw: boolean) => {
    if (cantWithdraw)
      return (
        <Text style={coinStyled.warning}>{STAKING_MESSAGES.cantWithdraw}</Text>
      );
    if (hasPendingNFT) STAKING_MESSAGES.pendingNFTs(() => navigateToNFTToken());
    return null;
  };
  const renderMainContent = () => {
    const {token, staking, inValidNFTs, hasValidNFT} = coin;
    const hasPendingNFT = isEmpty(inValidNFTs);
    const cantWithdraw = staking.stakingAmount && !hasValidNFT;
    return (
      <View style={{flex: 1}}>
        <ScrollView
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={onFetchData} />
          }>
          <Row spaceBetween style={{marginBottom: 32, marginTop: 24}}>
            <Row centerVertical>
              <Icon iconUrl={token.iconUrl} style={coinStyled.image} />
              <Text style={[coinStyled.coinName, {marginLeft: 12}]}>
                {token.symbol}
              </Text>
            </Row>
            <Text style={coinStyled.coinName}>{staking.stakingAmountStr}</Text>
          </Row>
          <RowSpaceText
            label="APY"
            leftStyle={coinStyled.regularGray}
            rightStyle={coinStyled.regularDark}
            value={pool.apyStr}
          />
          <RowSpaceText
            label="Reward"
            leftStyle={coinStyled.regularGray}
            customRight={
              <TouchableOpacity
                style={coinStyled.rowCenterVertical}
                onPress={showDetailReward}>
                <Text
                  style={[
                    coinStyled.regularDark,
                    {marginRight: 5},
                    !!coin.reward.totalRewardUSD && {color: COLORS.blue5},
                  ]}>
                  {`+ ${coin.reward.totalRewardUSDStr}`}
                </Text>
                {!!coin.reward.totalRewardUSD && <ArrowDown />}
              </TouchableOpacity>
            }
          />
          {renderWarning(hasPendingNFT, cantWithdraw)}
          {!!error && <Text style={coinStyled.error}>{error}</Text>}
        </ScrollView>
      </View>
    );
  };
  const onSubmit = () => {
    if (
      !coin.withdrawReward.withdrawRewardNFT ||
      coin.withdrawReward.withdrawRewardNFT.length === 0
    )
      return;
    const params = coin.withdrawReward.withdrawRewardNFT.map(
      ({nftId, receiveTokenIds}) => ({
        nftID: nftId,
        stakingTokenID: coin.tokenId,
        fee: feeAmount,
        receiveTokenIDs: receiveTokenIds,
      }),
    );
    onWithdrawReward(params);
  };
  const renderContent = () => {
    if (!coin || !pool) return null;
    const {disableAction, reward} = coin;
    return (
      <View style={{justifyContent: 'space-between', flex: 1}}>
        {renderMainContent()}
        <SafeAreaView>
          <BtnSecondary
            title={STAKING_MESSAGES.withdrawStaking}
            disabled={disableAction}
            onPress={() => {
              navigateToStakingWithdrawInvest();
              actionSetWithdrawInvestCoin({
                tokenID: tokenId,
              });
            }}
          />
          {!!reward.totalRewardUSD && (
            <BtnPrimary
              title={STAKING_MESSAGES.withdrawReward}
              disabled={disableAction}
              onPress={onSubmit}
            />
          )}
        </SafeAreaView>
      </View>
    );
  };

  useFocusEffect(
    useCallback(() => {
      debounceFetchData();
    }, []),
  );

  return (
    <View style={mainStyle.container}>
      <Header title={STAKING_MESSAGES.staking} />
      {renderContent()}
      {loadingTx && <LoadingTx />}
    </View>
  );
};

export default memo(PortfolioDetail);
