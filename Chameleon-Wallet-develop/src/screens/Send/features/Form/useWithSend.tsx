/* eslint-disable no-unreachable */
/* eslint-disable import/no-cycle */
import React from 'react';
import {
  ACCOUNT_CONSTANT,
  PrivacyVersion,
} from 'incognito-chain-web-js/build/wallet';
import { useSelector, useDispatch } from 'react-redux';
import { floor } from 'lodash';
import format from '@src/utils/format';
import { reset } from 'redux-form';
import { MESSAGES, CONSTANT_KEYS } from '@src/constants';
import accountService from '@services/wallet/accountService';
import { selectedPrivacy } from '@src/store/selectedPrivacy/selectors';
import { feeDataSelector } from '@src/store/estimateFee/selectors';
import { walletSelector } from '@src/store/wallet/selectors';
import { defaultAccountSelector } from '@src/store/account/selectors';
import { convertUtils } from '@src/utils/convert';
import { toNumber } from '@src/utils/common';
import { navigateToReceipt } from '@src/router/NavigationServices';
import ToastService from '@src/services/ToastService';
import { formName } from './Form.utils';

export const useWithSend = (props) => {
  const { setErrorMessage } = props;
  const _selectedPrivacy = useSelector(selectedPrivacy);
  const dispatch = useDispatch();
  const feeData = useSelector(feeDataSelector);
  const wallet = useSelector(walletSelector);
  const account = useSelector(defaultAccountSelector);

  const handleSendMainCrypto = async (payload) => {
    const { toAddress, message, originalFee, originalAmount } = payload;
    try {
      const res = await accountService.createAndSendNativeToken({
        wallet,
        account,
        fee: originalFee,
        info: message,
        prvPayments: [
          {
            PaymentAddress: toAddress,
            Amount: String(originalAmount),
            Message: message,
          },
        ],
        txType: ACCOUNT_CONSTANT.TX_TYPE.SEND,
        version: PrivacyVersion.ver2,
      });
      return res;
    } catch (e) {
      throw e;
    }
  };

  const handleSendToken = async (payload) => {
    try {
      const { toAddress, message, originalFee, originalAmount } = payload;
      const res = await accountService.createAndSendPrivacyToken({
        wallet,
        account,
        fee: originalFee,
        info: message,
        tokenPayments: [
          {
            PaymentAddress: toAddress,
            Amount: String(originalAmount),
            Message: message,
          },
        ],
        txType: ACCOUNT_CONSTANT.TX_TYPE.SEND,
        tokenID: _selectedPrivacy?.tokenId,
        version: PrivacyVersion.ver2,
      });
      return res;
    } catch (e) {
      throw e;
    }
  };

  const handleSendAnonymously = async (values) => {
    let params;
    try {
      const { toAddress, amount } = values;
      const { fee, feeUnit, feePDecimals } = feeData;
      const amountToNumber = toNumber(amount, true);
      const originalAmount = convertUtils.toOriginalAmount(
        amountToNumber,
        _selectedPrivacy?.pDecimals,
        false,
      );
      const _originalAmount = floor(originalAmount);
      const originalFee = floor(fee);
      const _fee = format.amountFull(originalFee, feePDecimals);
      const payload = {
        ...feeData,
        ...values,
        originalFee,
        originalAmount: _originalAmount,
      };
      let res;
      if (_selectedPrivacy?.isToken) {
        res = await handleSendToken(payload);
      }
      if (_selectedPrivacy?.isMainCrypto) {
        res = await handleSendMainCrypto(payload);
      }
      if (res) {
        params = {
          ...res,
          originalAmount: _originalAmount,
          fee: _fee,
          feeUnit,
          title: 'Sent.',
          toAddress,
          pDecimals: _selectedPrivacy?.pDecimals,
          tokenSymbol:
            _selectedPrivacy?.externalSymbol ||
            _selectedPrivacy?.symbol ||
            res?.tokenSymbol,
          keySaveAddressBook: CONSTANT_KEYS.REDUX_STATE_RECEIVERS_IN_NETWORK,
        };
        setTimeout(() => {
          navigateToReceipt({ params });
        }, 1000);
        await dispatch(reset(formName));
      }
    } catch (e) {
      // console.log('EEEE ', { e });
      if (e.message === MESSAGES.NOT_ENOUGH_NETWORK_FEE) {
        ToastService.showError(e.message)
      } else {
        // new ExHandler(
        //   e,
        //   'Something went wrong. Just tap the Send button again.',
        // ).showErrorToast(true);

        if (typeof e === 'string') {
          setErrorMessage(e);
        }
        if (typeof e === 'object') {
          const jsonObj = JSON.stringify(e);
          const info = e.code || e.name;
          const message = e.detail || e.message;
          const errorMessage = `[${info}]: ${message}`;
          // console.log(jsonObj);
          if (jsonObj.includes('-3001') || jsonObj.includes('UTXO')) {
            setErrorMessage(MESSAGES.MAXIMUM_UTXO_ERROR);
          } else {
            setErrorMessage(errorMessage);
          }
        }

      }
    }
  };

  return {...props, handleSendAnonymously}
};
