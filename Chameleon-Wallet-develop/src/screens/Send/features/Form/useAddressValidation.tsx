/* eslint-disable import/no-cycle */
import { validator } from '@src/components/core/reduxForm';
import { CONSTANT_COMMONS } from '@src/constants';
import accountService from '@src/services/wallet/accountService';
import React from 'react';
import { useSelector } from 'react-redux';
import { formValueSelector } from 'redux-form';
import { selectedPrivacy } from '@src/store/selectedPrivacy/selectors';
import { childSelectedPrivacy } from '@src/store/childSelectedPrivacy/selectors';
import { feeDataSelector } from '@src/store/estimateFee/selectors';
import { formName } from './Form.utils';

export const useAddressValidation = () => {
  const selector = formValueSelector(formName);
  const _selectedPrivacy = useSelector(selectedPrivacy);
  const _childSelectedPrivacy = useSelector(
    childSelectedPrivacy,
  );
  const {
    externalSymbol,
    isErc20Token,
    isBep20Token,
    isPolygonErc20Token,
    isFantomErc20Token,
    isAvaxErc20Token,
    isAuroraErc20Token,
    isNearToken,
    currencyType,
    isDecentralized,
  } =
    _childSelectedPrivacy && _childSelectedPrivacy?.networkId !== 'INCOGNITO'
      ? _childSelectedPrivacy
      : _selectedPrivacy;
  const toAddress = useSelector((state) => selector(state, 'toAddress'));
  const isIncognitoAddress =
    accountService.checkPaymentAddress(toAddress);
  const isExternalAddress =
    (!!toAddress && !isIncognitoAddress) && _selectedPrivacy?.isWithdrawable;
  const isUnshieldPegPRV = _selectedPrivacy?.isMainCrypto && isExternalAddress;
  const isUnshieldPUnifiedToken = _selectedPrivacy.isPUnifiedToken && isExternalAddress;

   const currencyTypeName = useSelector((state) =>
     selector(state, 'currencyType'),
   );

  const { isAddressValidated } = useSelector(feeDataSelector);

  const isERC20 = React.useMemo(() => {
    return isErc20Token ||
      currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.ETH;
  }, [isErc20Token, currencyType]);

  const isBEP20 = React.useMemo(() => {
    return isBep20Token ||
      currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.BSC_BNB;
  }, [isBep20Token, currencyType]);

  const isPolygon = React.useMemo(() => {
    return isPolygonErc20Token ||
      currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.MATIC;
  }, [isPolygonErc20Token, currencyType]);

  const isFantom = React.useMemo(() => {
    return isFantomErc20Token ||
      currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.FTM;
  }, [isFantomErc20Token, currencyType]);

  const isAvax = React.useMemo(() => {
    return (
      isAvaxErc20Token ||
      currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.AVAX
    );
  }, [isAvaxErc20Token, currencyType]);

  const isAurora = React.useMemo(() => {
    return (
      isAuroraErc20Token ||
      currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.AURORA_ETH
    );
  }, [isAuroraErc20Token, currencyType]);

  const isNear = React.useMemo(() => {
    return (
      isNearToken ||
      currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.NEAR
    );
  }, [isNearToken, currencyType]);

  const getExternalAddressValidator = () => {
    if (!isAddressValidated) {
      return [validator.invalidAddress(`Invalid ${externalSymbol} address`)];
    }

    if (isNear) return validator.combinedNearAddress;
    return validator.combinedUnknownAddress;
  };

  const getAddressValidator = () => {
    if (
      currencyTypeName == CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.INCOGNITO
    ) {
      return validator.combinedIncognitoExcludeV2Address;
    }
    return getExternalAddressValidator();
  };

  const getWarningAddress = () => {

    if (
      currencyTypeName == CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.INCOGNITO
    ) {
      if (accountService.checkOldPaymentAddress(toAddress) && toAddress === validator.BurningAddress2) {
        // return 'Require an Incognito address V2';
        return 'You are sending fund to burning address';
      }
    }

    if (
      isExternalAddress &&
      (isDecentralized ||
        _selectedPrivacy.isMainCrypto ||
        _selectedPrivacy.isPUnifiedToken)
    ) {
      return 'To avoid loss of funds, please make sure your destination address can receive funds from smart contracts. If you\'re not sure, a personal address is always recommended.';
    }
    if (isExternalAddress && isERC20) {
      return 'You are exiting Chameleon and going to Ethereum network.';
    }
    if (isExternalAddress && isBEP20) {
      return 'You are exiting Chameleon and going to BSC network.';
    }
    if (isExternalAddress && isPolygon) {
      return 'You are exiting Chameleon and going to Polygon network.';
    }
    if (isExternalAddress && isFantom) {
      return 'You are exiting Chameleon and going to Fantom network.';
    }
    if (isExternalAddress && isAvax) {
      return 'You are exiting Chameleon and going to Avax network.';
    }
    if (isExternalAddress && isAurora) {
      return 'You are exiting Chameleon and going to Aurora network.';
    }
    if (isExternalAddress && isNear) {
      return 'You are exiting Chameleon and going to Near network.';
    }
    if (isExternalAddress) {
      return 'You are exiting Chameleon and going public.';
    }
  };

  const validateAddress = getAddressValidator();

  const warningAddress = getWarningAddress();

  return {
    validateAddress,
    warningAddress,
    isERC20,
    isIncognitoAddress,
    isExternalAddress,
    isUnshieldPegPRV,
    isUnshieldPUnifiedToken,  
  };
};
