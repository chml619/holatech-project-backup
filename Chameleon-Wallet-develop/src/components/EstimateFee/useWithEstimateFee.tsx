import { useFocusEffect } from '@react-navigation/native';
import { ExHandler } from '@src/services/exception';
import { actionFetchFee, actionFetchingFee } from '@src/store/estimateFee/functions';
import { estimateFeeSelector } from '@src/store/estimateFee/selectors';
import { convertUtils } from '@src/utils/convert';
import debounce from 'lodash/debounce';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { reset } from 'redux-form';

interface UseWithEstimateFeeProps {
  amount: number;
  address: string;
  memo?: string;
  isExternalAddress: boolean;
  isIncognitoAddress: boolean;
  isPortalToken?: boolean;
  selectedPrivacy?: any;
  childSelectedPrivacy?: any;
}

const useWithEstimateFee = (props: UseWithEstimateFeeProps) => {
  const {
    amount,
    address,
    memo = '',
    isExternalAddress,
    isIncognitoAddress,
    isPortalToken,
    selectedPrivacy,
    childSelectedPrivacy,
  } = props;
  const dispatch = useDispatch();
  const { init } = useSelector(estimateFeeSelector);

  const validateData = () => {
    const originalAmount = convertUtils.toOriginalAmount(
      amount,
      selectedPrivacy?.pDecimals,
    );
    const _originalAmount = Number(originalAmount);

    if (
      !init ||
      !amount ||
      !address ||
      !selectedPrivacy?.tokenId ||
      !childSelectedPrivacy ||
      _originalAmount === 0
    ) {
      return false;
    }
    return true;
  };

  const handleChangeForm = async (
    address,
    amount,
    memo,
    isExternalAddress,
    isIncognitoAddress,
    selectedPrivacy,
    childSelectedPrivacy,
  ) => {
    try {
      let screen = 'Send';
      if (childSelectedPrivacy?.networkId !== 'INCOGNITO') {
        screen = 'UnShield';
      } else {
        screen = 'Send';
      }
      if (isPortalToken && screen === 'UnShield') {
        return;
      }

      await dispatch(
        actionFetchFee({
          amount,
          address,
          screen,
          memo,
        }),
      );
    } catch (error) {
      new ExHandler(error).showErrorToast();
    }
  };

  const _handleChangeForm = React.useRef(debounce(handleChangeForm, 1500));
  React.useEffect(() => {
    if (validateData()) {
      dispatch(actionFetchingFee());
      _handleChangeForm.current(
        address,
        amount,
        memo,
        isExternalAddress,
        isIncognitoAddress,
        selectedPrivacy,
        childSelectedPrivacy,
      );
    }
  }, [
    address,
    amount,
    memo,
    isExternalAddress,
    isIncognitoAddress,
    selectedPrivacy,
    childSelectedPrivacy,
  ]);

  useFocusEffect(
    React.useCallback(() => {
      dispatch(reset('changeFee'));
    }, []),
  );

  return props;
};

export default useWithEstimateFee;
