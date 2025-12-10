import React, {useEffect} from 'react';
import {View} from 'react-native';
import {styled as mainStyle} from '../PDexV3.styled';
import {
  createForm,
  RFTradeInputAmount as TradeInputAmount,
} from '@components/core/reduxForm';
import {coinStyles as coinStyled} from './Staking.styled';
import {useDispatch, useSelector} from 'react-redux';
import {change, Field} from 'redux-form';
import {
  formConfigsWithdrawReward,
  STAKING_MESSAGES,
} from '@src/store/pdexV3/staking/constants';
import stakingSelectors, {
  stakingFeeSelector,
  withdrawRewardDisable,
  withdrawRewardInputAmount,
  withdrawRewardValidate,
} from '@src/store/pdexV3/staking/selectors';
import {LoadingContainer, Text} from '@src/components/core';
import {useError} from '@src/hooks/useError';
import useStakingInput from './useStakingInput';
import RoundCornerButton from '@src/components/core/RoundCornerButton';
import RowSpaceText from '@src/components/core/RowSpaceText';
import Header from '@src/components/Header/Header';

const initialFormValues = {
  input: '',
};

const Form = createForm(formConfigsWithdrawReward.formName, {
  initialValues: initialFormValues,
  destroyOnUnmount: true,
  enableReinitialize: true,
});

const Input = React.memo(() => {
  const {onWithdrawMaxReward} = useStakingInput();
  const dispatch = useDispatch();
  const inputValidate = useSelector(withdrawRewardValidate);
  const error = useError(inputValidate());
  const {maxDepositText} = useSelector(withdrawRewardInputAmount);
  const onChangeText = text =>
    dispatch(
      change(
        formConfigsWithdrawReward.formName,
        formConfigsWithdrawReward.input,
        text,
      ),
    );
  const onChangeWithdrawMax = () => onWithdrawMaxReward(maxDepositText);
  useEffect(() => {
    onChangeWithdrawMax();
  }, []);
  return (
    <>
      <Field
        component={TradeInputAmount}
        name={formConfigsWithdrawReward.input}
        onChange={onChangeText}
        editableInput={false}
        hasInfinityIcon={false}
        onPressInfinityIcon={onChangeWithdrawMax}
      />
      <Text style={coinStyled.error}>{error}</Text>
    </>
  );
});

const CustomInput = Input;

const StakingWithdrawReward = () => {
  const coin = useSelector(stakingSelectors.withdrawRewardCoinSelector);
  const fee = useSelector(stakingFeeSelector);
  const disabled = useSelector(withdrawRewardDisable);
  const renderContent = () => {
    if (!coin) return <LoadingContainer />;
    const {token, userBalanceSymbolStr} = coin;
    const {feeAmountSymbolStr, useFeeBalanceSymbolStr, feeToken} = fee;
    return (
      <Form>
        {() => (
          <>
            <CustomInput />
            <RoundCornerButton
              title={STAKING_MESSAGES.withdrawSymbol(token.symbol)}
              style={coinStyled.button}
              disabled={disabled}
            />
            {token.tokenId !== feeToken.tokenId && (
              <RowSpaceText label="Balance" value={userBalanceSymbolStr} />
            )}
            <RowSpaceText label="Balance" value={useFeeBalanceSymbolStr} />
            <RowSpaceText label="Fee" value={feeAmountSymbolStr} />
          </>
        )}
      </Form>
    );
  };
  return (
    <View style={mainStyle.container}>
      <Header title={STAKING_MESSAGES.withdraw} />
      <View style={coinStyled.coinContainer}>
        {renderContent()}
        <Text style={coinStyled.coinExtra}>
          Your rewards counter will restart from zero. Please wait a couple of
          minutes for your main balance to update.
        </Text>
      </View>
    </View>
  );
};

export default React.memo(StakingWithdrawReward);
