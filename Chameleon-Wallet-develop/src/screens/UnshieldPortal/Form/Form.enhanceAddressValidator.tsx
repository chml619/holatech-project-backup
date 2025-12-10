/* eslint-disable import/no-cycle */
import React, { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { formValueSelector } from 'redux-form';
import { validator } from '@src/components/core/reduxForm';
import { CONSTANT_COMMONS } from '@src/constants';
import accountService from '@src/services/wallet/accountService';
import { formName } from './Form.utils';
import { selectedPrivacySelector } from '@src/store/selectedPrivacy/selectors';

export const useWithAddressValidator = () => {
  const selector = formValueSelector(formName);
  const selectedPrivacy = useSelector(selectedPrivacySelector.selectedPrivacy);
  const {
    externalSymbol,
    isMainCrypto,
  } = selectedPrivacy;

  const toAddress = useSelector((state) => selector(state, 'toAddress'));
  const isIncognitoAddress =
    accountService.checkPaymentAddress(toAddress) || isMainCrypto;
  const isExternalAddress =
    !isIncognitoAddress && selectedPrivacy?.isWithdrawable;

  const getExternalAddressValidator = useCallback(() => {
    if (externalSymbol === CONSTANT_COMMONS.CRYPTO_SYMBOL.BTC) {
      return validator.combinedBTCAddress;
    }
    return validator.combinedUnknownAddress;
  }, [externalSymbol]);

  const getAddressValidator = useCallback(() => {
    if (isExternalAddress) {
      return getExternalAddressValidator();
    }
    return validator.combinedIncognitoAddress;
  }, [isExternalAddress, getExternalAddressValidator]);

  const getWarningAddress = useCallback(() => {
    if (isExternalAddress) {
      return 'You are exiting Chameleon and going public.';
    }
  }, [isExternalAddress]);

  const validateAddress = getAddressValidator();

  const warningAddress = getWarningAddress();

  return {
    validateAddress,
    warningAddress,
    isIncognitoAddress,
    isExternalAddress,
  }
};
