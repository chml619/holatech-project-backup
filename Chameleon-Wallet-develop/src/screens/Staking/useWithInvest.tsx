import React, { useCallback, useEffect } from 'react';
import {batch, useDispatch, useSelector} from 'react-redux';
import {HeaderRow, OneRowCoin} from './Staking.item';
import {View} from 'react-native';
import {PRVIDSTR} from 'chameleon-chain-web-js/build/wallet';
import debounce from 'lodash/debounce';
import ModalBottomSheet from '@components/Modal/features/ModalBottomSheet';
import stakingSelectors from '@src/store/pdexV3/staking/selectors';
import {actionSetNFTTokenData} from '@src/store/account/functions';
import {
  actionGetBalances,
  actionSetInvestCoin,
} from '@src/store/pdexV3/staking/functions';
import {actionToggleModal} from '@src/store/modal/functions';

export const useWithInvest = () => {
  const pools = useSelector(stakingSelectors.stakingPoolSelector);
  const {tokenID: tokenId} = useSelector(
    stakingSelectors.stakingInvestSelector,
  );

  const onInit = () =>
    batch(() => {
      actionSetNFTTokenData();
      actionGetBalances([tokenId, PRVIDSTR]);
    });

  const debounceInit = useCallback(debounce(onInit, 300), [tokenId]);

  const onSelectToken = tokenId =>
    batch(() => {
      actionSetInvestCoin({tokenID: tokenId});
      actionToggleModal();
    });

  const renderModelCell = data => (
    <OneRowCoin
      token={data.token}
      valueText={data.userBalanceStr}
      data={data.tokenId}
      disabled={!data.userBalance}
      onPress={onSelectToken}
    />
  );
  const onSymbolPress = () => {
    actionToggleModal({
      data: (
        <ModalBottomSheet
          title="Select coins"
          headerView={<HeaderRow array={['eName', 'Amount']} />}
          contentView={
            <View style={{marginTop: 24}}>{pools.map(renderModelCell)}</View>
          }
        />
      ),
      visible: true,
      shouldCloseModalWhenTapOverlay: true,
    });
  };

  useEffect(() => {
    if (!tokenId) return;
    debounceInit();
  }, [tokenId]);

  return {onSymbolPress};
};
