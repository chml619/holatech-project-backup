import { createSelector } from 'reselect';
import BigNumber from 'bignumber.js';
import { formValueSelector } from 'redux-form';
import { getPrivacyPRVInfo, selectedPrivacy, validatePRVBalanceSelector } from '../selectedPrivacy/selectors';
import { childSelectedPrivacy } from '../childSelectedPrivacy/selectors';
import { getFeeData } from './utils';
import { toNumber } from '@src/utils/common';
import { convertUtils } from '@src/utils/convert';

export const estimateFeeSelector = createSelector(
  (state) => state.estimateFee,
  (estimateFee) => estimateFee,
);

export const feeDataSelector = createSelector(
  estimateFeeSelector,
  selectedPrivacy,
  childSelectedPrivacy,
  getPrivacyPRVInfo,
  (estimateFee, selectedPrivacy, childSelectedPrivacy, prvBalanceInfo) =>
    getFeeData(estimateFee, selectedPrivacy, childSelectedPrivacy, prvBalanceInfo),
);

export const networksSelector = createSelector(
  selectedPrivacy,
  (selectedPrivacy) => {
    if (selectedPrivacy?.isMainCrypto) {
      return selectedPrivacy?.listChildToken;
    } else if (selectedPrivacy?.isPUnifiedToken) {
      return selectedPrivacy?.listUnifiedToken;
    } else {
      return [selectedPrivacy];
    }
  },
);

export const validatePRVNetworkFee = createSelector(
  feeDataSelector,
  getPrivacyPRVInfo,
  (feeData, prvBalanceInfo) => {
    const { isUsedPRVFee, totalFee, feePrv } = feeData;
    const { isEnoughNetworkFeeDefault, prvBalanceOriginal } = prvBalanceInfo;
    if (new BigNumber(feePrv).gt(new BigNumber(prvBalanceOriginal)))
      return false;
    if (isUsedPRVFee) {
      if (new BigNumber(totalFee).gt(new BigNumber(prvBalanceOriginal)))
        return false;
    }
    return true;
  },
);

export const validateTotalPRVBurningSelector = createSelector(
  state => state.form,
  selectedPrivacy,
  feeDataSelector,
  getPrivacyPRVInfo,
  validatePRVBalanceSelector,
  (state, selectedPrivacy, feeData, prvBalanceInfo, validatePRVBalanceFn) => {
    if (!state) return;
    try {
      const selector = formValueSelector('formSend', (state) => state);
      const amountStr = selector(state, 'amount');
      const amountToNumber = toNumber(amountStr, true);
      const amountToNumberOrignial = convertUtils.toOriginalAmount(
        amountToNumber,
        selectedPrivacy?.pDecimals,
        false,
      );

      let totalPRVBurning = 0;

      const { tokenId: currentTokenId } = selectedPrivacy;
      const { fee, feePrv, isUsedPRVFee } = feeData;
      const { PRV_ID, feePerTx } = prvBalanceInfo;

      // Send or Unshield for PRV
      if (currentTokenId === PRV_ID) {
        totalPRVBurning = amountToNumberOrignial;
      } else {
        //Other tokens
        totalPRVBurning = 0;
      }

      if (isUsedPRVFee) {
        totalPRVBurning = totalPRVBurning + feePrv;
      } else {
        totalPRVBurning = totalPRVBurning + fee;
      }

      //totalPRVBurning after calculte = 0 => asign default 
      if (!totalPRVBurning || totalPRVBurning === 0) {
        totalPRVBurning = feePerTx;

      }
      return validatePRVBalanceFn(totalPRVBurning);
    } catch (error) {
      console.log('[EstimateFee] ERROR: ', error);
    }
  },
);


export const vaultNetworksSelector = createSelector(
  estimateFeeSelector,
  (feeData) => {
    const { isFetchingVaultNetworks, vaultNetworks } = feeData;
    return {
      isFetchingVaultNetworks,
      vaultNetworks
    };
  },
);


