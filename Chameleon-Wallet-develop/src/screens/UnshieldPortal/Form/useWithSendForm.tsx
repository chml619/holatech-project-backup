/* eslint-disable import/no-cycle */
import { useNavigation } from '@react-navigation/native';
import { CONSTANT_COMMONS } from '@src/constants';
import { navigateToAddressBook } from '@src/router/NavigationServices';
import { actionRefillPRVModalVisible } from '@src/store/refillPRV/functions';
import { getPrivacyPRVInfo, selectedPrivacySelector, validatePRVBalanceSelector } from '@src/store/selectedPrivacy/selectors';
import format from '@utils/format';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getFormSyncErrors, isValid } from 'redux-form';
import { useWithInit } from './Form.enhanceInit';
import { formName } from './Form.utils';
import { useWithAddressValidator } from './Form.enhanceAddressValidator';
import { useWithPortalUnshield } from './Form.enhancePortalUnShield';
import { useWithPortalValidator } from './Form.enhancePortalValidator';
import { ROUTE_NAMES } from '@src/router';

export const useWithSendForm = () => {
  const navigation = useNavigation();

  const { balancePRV,
    onChangeField,
    handleStandardizedAddress,
    amount,
    toAddress,
    portalData, }: any = useWithInit({ navigation });

  const { validateAddress,
    warningAddress,
    isIncognitoAddress,
    isExternalAddress } = useWithAddressValidator()

  const { handleUnshieldPortal } = useWithPortalUnshield({ portalData })

  const { validatePortalAmount,
    minAmountValidator,
    maxAmountValidator,
    validateUnshieldPortalCondition,
    validateBalancePRV } = useWithPortalValidator({ portalData, balancePRV })


  const [isSending, setIsSending] = React.useState(false);
  const selectedPrivacy = useSelector(selectedPrivacySelector.selectedPrivacy);
  const { isEnoughNetworkFeeDefault, feePerTx } = useSelector(getPrivacyPRVInfo);
  const {
    isEnoughtPRVNeededAfterBurn,
    isCurrentPRVBalanceExhausted,
  } = useSelector(validatePRVBalanceSelector)(feePerTx, false);
  const dispatch = useDispatch();
  const isFormValid = useSelector((state) => isValid(formName)(state));
  const syncErrors = useSelector((state) => getFormSyncErrors(formName)(state));
  const disabledForm = Object.keys(syncErrors).length !== 0 || !isFormValid;
  const { incNetworkFee } = portalData;
  const onPressMax = async () => {
    if (selectedPrivacy.amount) {
      onChangeField(format.amountFull(selectedPrivacy.amount, selectedPrivacy.pDecimals), 'amount');
    }
  };

  const onShowAddressBook = async () => {
    try {
      navigateToAddressBook({
        onSelectedItem,
        filterBySelectedPrivacy: true,
      })
    } catch (error) {
      console.debug(error);
    }
  };

  const onSelectedItem = (info) => {
    onChangeField(info?.address, 'toAddress');
    navigation.pop();
  };

  const handlePressUnshieldPortal = async (payload) => {
    try {
      if (disabledForm) {
        return;
      }
      if (!isEnoughtPRVNeededAfterBurn) {
        dispatch(actionRefillPRVModalVisible(true));
        return;
      }
      await setIsSending(true);
      await handleUnshieldPortal(payload);
    } catch (error) {
      console.debug(error);
    }
    await setIsSending(false);
  };


  React.useEffect(() => {
    return () => {
      setIsSending(false);
    };
  }, []);

  React.useEffect(() => {
    onChangeField(format.amountFull(incNetworkFee, CONSTANT_COMMONS.DECIMALS['PRV']), 'incognitoNetworkFee');
  }, [incNetworkFee]);

  const switchToSend = () => {
    navigation.replace(ROUTE_NAMES.Send, {
      toAddress, amount
    });
  };

  React.useEffect(() => {
    if (isIncognitoAddress) {
      switchToSend();
    }
  }, [isIncognitoAddress]);

  return {
    balancePRV,
    onChangeField,
    handleStandardizedAddress,
    amount,
    toAddress,
    portalData,
    onPressMax,
    isFormValid,
    onShowAddressBook,
    disabledForm,
    handlePressUnshieldPortal,
    isSending,
    validateAddress,
    warningAddress,
    isIncognitoAddress,
    isExternalAddress,
    validatePortalAmount,
    minAmountValidator,
    maxAmountValidator,
    validateUnshieldPortalCondition,
    validateBalancePRV
  }
};
