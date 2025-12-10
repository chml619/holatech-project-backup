import {
  formConfigsInvest,
  formConfigsWithdrawInvest,
  formConfigsWithdrawReward,
} from '@src/store/pdexV3/staking/constants';
import {useDispatch} from 'react-redux';
import {change} from 'redux-form';

const useStakingInput = () => {
  const dispatch = useDispatch();
  const onInvestMax = text =>
    dispatch(change(formConfigsInvest.formName, formConfigsInvest.input, text));
  const onWithdrawMaxInvest = text =>
    dispatch(
      change(
        formConfigsWithdrawInvest.formName,
        formConfigsWithdrawInvest.input,
        text,
      ),
    );
  const onWithdrawMaxReward = text =>
    dispatch(
      change(
        formConfigsWithdrawReward.formName,
        formConfigsWithdrawReward.input,
        text,
      ),
    );

  return {
    onInvestMax,
    onWithdrawMaxInvest,
    onWithdrawMaxReward,
  };
};

export default useStakingInput;
