import React from 'react';
import { useSelector } from 'react-redux';
import debounce from 'lodash/debounce';
import { validator } from '@src/components/core/reduxForm';
import { detectToken } from '@src/utils/misc';
import { amountValidatorForPRV } from './Form.utils';
import { feeDataSelector } from '@src/store/estimateFee/selectors';
import { getPrivacyPRVInfo, selectedPrivacy } from '@src/store/selectedPrivacy/selectors';
import { childSelectedPrivacy } from '@src/store/childSelectedPrivacy/selectors';
import { toNumber } from '@src/utils/common';

const useWithAmountValidator = () => {
  const feeData = useSelector(feeDataSelector);
  const _selectedPrivacy = useSelector(selectedPrivacy);
  const _childSelectedPrivacy = useSelector(childSelectedPrivacy);
  const privacyPRVInfo = useSelector(getPrivacyPRVInfo);
  const { fee, feeUnitByTokenId, minAmount, maxAmount } = feeData;
  const initialState = {
    maxAmountValidator: undefined,
    minAmountValidator: undefined,
  };
  const [state, setState] = React.useState({ ...initialState });
  const { maxAmountValidator, minAmountValidator } = state;

  const setFormValidator = debounce(async () => {
    const { maxAmountText, minAmountText } = feeData;
    const _maxAmount = toNumber(maxAmountText, true);
    const _minAmount = toNumber(minAmountText, true);
    let currentState = { ...state };
    if (Number.isFinite(_maxAmount)) {
      currentState = {
        ...state,
        maxAmountValidator: validator.maxValue(_maxAmount, {
          message:
            _maxAmount > 0
              ? `Max amount you can withdraw is ${maxAmountText} ${_selectedPrivacy?.externalSymbol || _selectedPrivacy?.symbol
              }`
              : 'Insufficient balance.',
        }),
      };
      await setState(currentState);
    }
    if (Number.isFinite(_minAmount)) {
      await setState({
        ...currentState,
        minAmountValidator: validator.minValue(_minAmount, {
          message: `Amount must be greater than ${minAmountText} ${_selectedPrivacy?.externalSymbol || _selectedPrivacy?.symbol
            }`,
        }),
      });
    }
  }, 200);

  const getAmountValidator = () => {
    const val = [];
    if (minAmountValidator) val.push(minAmountValidator);
    if (maxAmountValidator) val.push(maxAmountValidator);
    if (
      _selectedPrivacy?.isIncognitoToken ||
      detectToken.ispNEO(_selectedPrivacy?.tokenId)
    ) {
      val.push(...validator.combinedNanoAmount);
    }
    val.push(...validator.combinedAmount);
    const values = Array.isArray(val) ? [...val] : [val];
    return values;
  };

  React.useEffect(() => {
    setFormValidator();
  }, [_selectedPrivacy?.tokenId, _childSelectedPrivacy?.tokenId, fee, feeUnitByTokenId, maxAmount, minAmount]);

  React.useEffect(() => {
    setFormValidator();
  }, [_selectedPrivacy?.tokenId, _childSelectedPrivacy?.tokenId, fee, feeUnitByTokenId, maxAmount, minAmount]);


  let _maxAmountValidatorForPRVSellInput = React.useCallback(
    (inputValue) =>
      amountValidatorForPRV({ inputValue, selectedPrivacy: _selectedPrivacy, childSelectedPrivacy: _childSelectedPrivacy, feeUnitByTokenId, privacyPRVInfo, feeData }),
    [
      _selectedPrivacy?.tokenId,
      _childSelectedPrivacy?.tokenId,
      feeUnitByTokenId,
      maxAmount,
      minAmount,
      privacyPRVInfo,
      feeData
    ],
  );

  const getPRVValidator = () => {
    return [...validator.combinedAmount, _maxAmountValidatorForPRVSellInput];
  };

  const validateAmount = _selectedPrivacy?.isMainCrypto ? getPRVValidator() : getAmountValidator();

  return {
    validateAmount,
    minAmountValidator,
    maxAmountValidator,
  }
}
export default useWithAmountValidator;