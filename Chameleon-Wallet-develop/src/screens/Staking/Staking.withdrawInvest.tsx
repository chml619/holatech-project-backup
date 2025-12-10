import React from 'react';
import {ScrollView, View} from 'react-native';
import {styled as mainStyle} from '../PDexV3.styled';
import {
  createForm,
  RFTradeInputAmount as TradeInputAmount,
  validator,
} from '@components/core/reduxForm';
import {coinStyles as coinStyled} from './Staking.styled';
import {useDispatch, useSelector} from 'react-redux';
import {Text} from '@components/core';
import {change, Field} from 'redux-form';
import {BtnPrimary} from '@components/core/Button';
import isEmpty from 'lodash/isEmpty';
import NetworkFee from '@src/components/NetworkFee';
import {useWithTransaction} from './useWithTransaction';
import stakingSelectors from '@src/store/pdexV3/staking/selectors';
import {
  formConfigsWithdrawInvest,
  STAKING_MESSAGES,
} from '@src/store/pdexV3/staking/constants';
import Header from '@src/components/Header/Header';
import LoadingTx from '@src/components/LoadingTx';
import useStakingInput from './useStakingInput';

const initialFormValues = {
  input: '',
};

const Form = createForm(formConfigsWithdrawInvest.formName, {
  initialValues: initialFormValues,
  destroyOnUnmount: true,
  enableReinitialize: true,
});

const Input = React.memo(() => {
  const {onWithdrawMaxInvest} = useStakingInput();

  const dispatch = useDispatch();
  const inputValidate = useSelector(stakingSelectors.withdrawInvestValidate);
  const {withdrawInvest, token} = useSelector(
    stakingSelectors.withdrawInvestCoinSelector,
  );

  const onChangeText = text =>
    dispatch(
      change(
        formConfigsWithdrawInvest.formName,
        formConfigsWithdrawInvest.input,
        text,
      ),
    );
  const onChangeWithdrawMax = () =>
    withdrawInvest && onWithdrawMaxInvest(withdrawInvest.maxWithdrawAmountStr);
  return (
    <>
      <Field
        component={TradeInputAmount}
        name={formConfigsWithdrawInvest.input}
        visibleHeader
        validate={[...validator.combinedAmount, inputValidate]}
        onChange={onChangeText}
        editableInput
        onPressInfinityIcon={onChangeWithdrawMax}
        wrapInputStyle={coinStyled.wrapInput}
        inputStyle={coinStyled.input}
        symbolStyle={coinStyled.symbol}
        infiniteStyle={coinStyled.infinite}
        symbol={token?.symbol}
        srcIcon={token.iconUrl}
        canSelectSymbol={false}
        hasInfinityIcon
      />
    </>
  );
});

const CustomInput = Input;

const StakingWithdrawInvest = React.memo(() => {
  const {onUnStaking, _error: error, loadingTx} = useWithTransaction();
  const disabled = useSelector(stakingSelectors.withdrawInvestDisable);
  const withdrawCoins = useSelector(stakingSelectors.withdrawCoinsSelector);
  const onSubmit = () => {
    if (isEmpty(withdrawCoins)) return;
    typeof onUnStaking === 'function' && onUnStaking(withdrawCoins);
  };
  return (
    <View style={mainStyle.container}>
      <Header title={STAKING_MESSAGES.withdraw} />
      <View style={coinStyled.coinContainer}>
        <ScrollView>
          <>
            <Form>{() => <CustomInput />}</Form>
            {!!error && <Text style={coinStyled.error}>{error}</Text>}
            <BtnPrimary
              title={STAKING_MESSAGES.withdraw}
              wrapperStyle={coinStyled.button}
              disabled={disabled || error}
              onPress={onSubmit}
            />
            <NetworkFee />
          </>
        </ScrollView>
      </View>
      {loadingTx && <LoadingTx />}
    </View>
  );
});

export default StakingWithdrawInvest;
