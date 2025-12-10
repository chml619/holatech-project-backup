/* eslint-disable react/react-in-jsx-scope */
import { isEmpty } from 'lodash';
import format from '@src/utils/format';
import BigNumber from 'bignumber.js';
import { toHumanAmount, toNumber } from '@src/utils/common';
import { convertUtils } from '@src/utils/convert';

export const removeAllSpace = (str: string) => {
  if (isEmpty(str)) return str;
  return str.replace(/\s/g,'');
};

export const standardizedAddress = (address: string) => {
  if (!address) {
    return '';
  }
  let indexParams = address?.indexOf('?');
  let newAddress = address;
  if (indexParams !== -1) {
    newAddress = address.substring(0, indexParams);
  }
  return removeAllSpace(newAddress);
};

export const amountValidatorForPRV = (data: any) => {
  const {inputValue, privacyPRVInfo} = data;

  if (!inputValue) return undefined;

  const { prvBalanceOriginal, feePerTx, symbol, decimals } = privacyPRVInfo;

  const valueNumber = toNumber(inputValue, true);
  const inputNumber = convertUtils.toOriginalAmount(valueNumber, decimals);

  const inputValueNumberBN = new BigNumber(inputNumber);
  const prvBalanceOriginalBN = new BigNumber(prvBalanceOriginal);
  // const prvBalanceOriginalBN = new BigNumber(prvBalanceOriginal);

  // Balance <= 0.1 PRV (Because Network Fee 0.1 PRV)
  if (prvBalanceOriginalBN.isLessThanOrEqualTo(0)) {
    return `Your ${symbol} balance is insufficient.`;
  } 

  // Balance <= 0.1 PRV (Because Network Fee 0.1 PRV) => withdraw = 0
  else if (prvBalanceOriginalBN.isLessThanOrEqualTo(feePerTx)) {
    return `Max amount you can withdraw is ${0} ${symbol}`;
  } 
  
  // Input > Balance [OR] Input + NetworkFee > Balance
  else if (inputValueNumberBN.gt(prvBalanceOriginalBN) || inputValueNumberBN.plus(feePerTx).gt(prvBalanceOriginalBN)) {
    const maxValueWithdraw = prvBalanceOriginalBN.minus(feePerTx);
    let maxValueWithdrawNumber = toHumanAmount(
      maxValueWithdraw,
      decimals,
    );
    const maxValueWithdrawText = format.toFixed(
      maxValueWithdrawNumber,
      decimals,
    );
    return `Max amount you can withdraw is ${maxValueWithdrawText} ${symbol}`;
  }

  return undefined;
};

export const formName = 'formSend';
