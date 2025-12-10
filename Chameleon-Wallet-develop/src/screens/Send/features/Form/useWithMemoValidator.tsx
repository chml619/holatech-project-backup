import { useSelector } from 'react-redux';
import { validator } from '@src/components/core/reduxForm';
import { feeDataSelector } from '@src/store/estimateFee/selectors';

const useWithMemoValidator = () => {
  const { userFees } = useSelector(feeDataSelector);
  const { isMemoRequired } = userFees;
  const getMemoValidator = () => {
    if (isMemoRequired) {
      return [validator.required()];
    }
    return [];
  };
  const validateMemo = getMemoValidator();

  return {
    validateMemo,
  }
};

export default useWithMemoValidator;