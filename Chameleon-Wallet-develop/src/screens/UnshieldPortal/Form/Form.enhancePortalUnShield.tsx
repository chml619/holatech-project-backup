/* eslint-disable no-unreachable */
/* eslint-disable import/no-cycle */
import React from 'react';

import { MESSAGES, CONSTANT_KEYS, CONSTANT_COMMONS } from '@src/constants';
import { ExHandler } from '@src/services/exception';
import { useSelector, useDispatch } from 'react-redux';
import { floor } from 'lodash';
import format from '@src/utils/format';
import { reset } from 'redux-form';
import accountService from '@services/wallet/accountService';
import {
  PortalV4UnshieldRequestMeta,
  PrivacyVersion,
} from 'chameleon-chain-web-js/build/wallet';
import { formName } from './Form.utils';
import { selectedPrivacySelector } from '@src/store/selectedPrivacy/selectors';
import { toNumber } from '@src/utils/common';
import { convertUtils } from '@src/utils/convert';
import { navigateToReceipt } from '@src/router/NavigationServices';
import ToastService from '@src/services/ToastService';
import { delay } from '@src/utils';
import { defaultAccountSelector } from '@src/store/account/selectors';
import { walletSelector } from '@src/store/wallet/selectors';

export const useWithPortalUnshield = (props) => {
  const { portalData } = props;
  const { incNetworkFee } = portalData;
  // const dev = useSelector(devSelector);
  const selectedPrivacy = useSelector(selectedPrivacySelector.selectedPrivacy);
  
  const {
    tokenId,
    externalSymbol,
    pDecimals,
  } = selectedPrivacy;
  const [state, setState] = React.useState({
    textLoadingTx: '',
  });

  //TODO: Fix this
  // const togglePortal =
  //   !!dev[CONSTANT_KEYS.DEV_TEST_MODE_PORTAL] &&
  //   (!!global.isDEV || __DEV__);
  const togglePortal = true;
  const info = '';
  const dispatch = useDispatch();
  const account = useSelector(defaultAccountSelector);
  const wallet = useSelector(walletSelector);

  const handleCreateUnshieldTx = async (payload: any, txHashHandler: any) => {
    try {
      const {
        originalUnshieldAmount,
        toAddress,
        originalNetworkFee,
      } = payload;

      const params = {
        wallet,
        account,
        fee: originalNetworkFee,
        tokenId,
        unshieldAmount: originalUnshieldAmount,
        prvPayments: [],
        info,
        remoteAddress: toAddress,
        txHashHandler,
        burningType: PortalV4UnshieldRequestMeta,
        version: PrivacyVersion.ver2,
      };

      console.log('Param handleCreateUnshieldTx: ', params);

      const res = await accountService.createPortalUnshieldRequest({
        wallet,
        account,
        fee: originalNetworkFee,
        tokenId,
        unshieldAmount: originalUnshieldAmount,
        prvPayments: [],
        info,
        remoteAddress: toAddress,
        txHashHandler,
        burningType: PortalV4UnshieldRequestMeta,
        version: PrivacyVersion.ver2,
      });
      if (res.txId) {
        return { ...res, burningTxId: res?.txId };
      } else {
        throw new Error('Burned token, but doesnt have txID, please check it');
      }
    } catch (e) {
      throw e;
    }
  };

  const handleUnshield = async (payload) => {
    try {
      const txHashHandler = null;
      const tx = await handleCreateUnshieldTx(payload, txHashHandler);
      if (togglePortal) {
        await setState({
          ...state,
          textLoadingTx: 'Tx burn saved. You have 15 seconds',
        });
        await delay(15);
      }
      return tx;
    } catch (e) {
      throw e;
    }
  };

  const handleUnshieldPortal = async (values: any) => {
    try {
      const { amount, toAddress } = values;
      const amountToNumber = toNumber(amount, true);
      const originalUnshieldAmount = floor(convertUtils.toOriginalAmount(
        amountToNumber,
        pDecimals,
        false,
      ));
      const networkFee = format.amountFull(incNetworkFee, CONSTANT_COMMONS.DECIMALS['PRV']);
    
      const payload = {
        amount,
        originalUnshieldAmount,
        toAddress: toAddress,
        isUsedPRVFee: true,
        originalNetworkFee: incNetworkFee,
      };
      const res = await handleUnshield(payload);

      if (res) {
        const params = {
          ...res,
          originalAmount: originalUnshieldAmount,
          fee: networkFee,
          feeUnit: CONSTANT_COMMONS.CRYPTO_SYMBOL.PRV,
          title: 'Unshield.',
          toAddress,
          pDecimals: pDecimals,
          tokenSymbol: externalSymbol || res?.tokenSymbol,
          keySaveAddressBook: CONSTANT_KEYS.REDUX_STATE_RECEIVERS_OUT_NETWORK,
        };
        navigateToReceipt({params})
        await dispatch(reset(formName));
      }
    } catch (e) {
      if (e.message === MESSAGES.NOT_ENOUGH_NETWORK_FEE) {
        ToastService.showError(e?.message || 'Something went wrong. Please try again.');
      } else {
        new ExHandler(
          e,
          'Something went wrong. Please try again.',
        ).showErrorToast(true);
      }
    }
  };

  return {
    handleUnshieldPortal,
  }
};