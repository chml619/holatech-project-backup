import {
  createForm,
  RFTradeInputAmount as TradeInputAmount,
  validator,
} from '@components/core/reduxForm';
import Header from '@components/Header/Header';
import { Text } from '@src/components/core';
import RoundCornerButton from '@src/components/core/RoundCornerButton';
import RowSpaceText from '@src/components/core/RowSpaceText';
import LoadingTx from '@src/components/LoadingTx';
import NetworkFee from '@src/components/NetworkFee';
import { useSelector } from '@src/store/getStore';
import { actionToggleModal } from '@src/store/modal/functions';
import {
  formConfigsInvest,
  STAKING_MESSAGES,
} from '@src/store/pdexV3/staking/constants';
import stakingSelectors from '@src/store/pdexV3/staking/selectors';
import React from 'react';
import { ScrollView, View } from 'react-native';
import { useDispatch } from 'react-redux';
import { change, Field, focus, getFormSyncErrors } from 'redux-form';
import { NFTTokenModal } from '../NFTToken';
import { styled as mainStyle } from '../PDexV3.styled';
import withInput from './useStakingInput';
import { useWithInvest } from './useWithInvest';
import { coinStyles as coinStyled } from './Staking.styled';
import { useWithTransaction } from './useWithTransaction';
import useStakingFetch from './useStakingFetch';
import useStakingInput from './useStakingInput';

const initialFormValues = {
  input: '',
};

const Form = createForm(formConfigsInvest.formName, {
  initialValues: initialFormValues,
  destroyOnUnmount: true,
  enableReinitialize: true,
});

interface Props {
  onSymbolPress: () => void;
}

const Input = React.memo(({onSymbolPress}: Props) => {
  const dispatch = useDispatch();
  const {onInvestMax} = useStakingInput();

  const {maxDepositText, token} = useSelector(
    stakingSelectors.investInputAmount,
  );
  const inputValidate = useSelector(stakingSelectors.investInputValidate);
  const onChangeText = (text: string) =>
    dispatch(change(formConfigsInvest.formName, formConfigsInvest.input, text));
  const onChangeMaxInvest = () => onInvestMax(maxDepositText);
  return (
    <Field
      component={TradeInputAmount}
      name={formConfigsInvest.input}
      symbol={token?.symbol}
      srcIcon={token.iconUrl}
      visibleHeader
      validate={[...validator.combinedAmount, inputValidate]}
      editableInput
      onChange={onChangeText}
      onPressSymbol={onSymbolPress}
      hasInfinityIcon
      onPressInfinityIcon={onChangeMaxInvest}
    />
  );
});

const CustomInput = Input

const StakingMoreInput = React.memo(() => {
  const {onStaking, _error: error, loadingTx} = useWithTransaction();
  const {onSymbolPress} = useWithInvest();
  useStakingFetch();

  const pool = useSelector(stakingSelectors.investPoolSelector);
  const dispatch = useDispatch();
  const {feeAmount} = useSelector(stakingSelectors.stakingFeeSelector);
  const {nftStaking} = useSelector(stakingSelectors.investStakingCoinSelector);
  const {inputValue, tokenId, inputSymbolStr} = useSelector(
    stakingSelectors.investInputAmount,
  );
  const {disabled, title: btnTitle} = useSelector(
    stakingSelectors.investButton,
  );
  const formErrors = useSelector(state =>
    getFormSyncErrors(formConfigsInvest.formName)(state),
  );
  const onSubmit = () => {
    const fields = [formConfigsInvest.input];
    for (let index = 0; index < fields.length; index++) {
      const field = fields[index];
      if (formErrors[field]) {
        return dispatch(focus(formConfigsInvest.formName, field));
      }
    }
    if (!nftStaking) {
      return dispatch(
        actionToggleModal({
          visible: true,
          shouldCloseModalWhenTapOverlay: true,
          data: <NFTTokenModal />,
        }),
      );
    }
    if (
      disabled ||
      !!error ||
      !feeAmount ||
      !tokenId ||
      !inputValue ||
      !nftStaking
    )
      return;
    const params = {
      fee: feeAmount,
      tokenID: tokenId,
      tokenAmount: String(inputValue),
      nftID: nftStaking,
      stakingAmountStr: inputSymbolStr,
    };
    typeof onStaking === 'function' && onStaking(params);
  };
  const renderContent = () => {
    if (!pool) return;
    return (
      <Form>
        {() => (
          <>
            <CustomInput onSymbolPress={onSymbolPress} />
            {!!error && <Text style={coinStyled.error}>{error}</Text>}
            <RoundCornerButton
              title={btnTitle}
              style={coinStyled.button}
              onPress={onSubmit}
            />
            <NetworkFee />
            <View style={mainStyle.extra}>
              <RowSpaceText
                label={`${pool.symbol} Balance`}
                value={pool.userBalanceDisplay}
              />
            </View>
          </>
        )}
      </Form>
    );
  };
  return (
    <>
      <View style={mainStyle.container}>
        <Header title={STAKING_MESSAGES.staking} />
        <View style={coinStyled.coinContainer}>
          <ScrollView>{renderContent()}</ScrollView>
        </View>
      </View>
      {loadingTx && <LoadingTx />}
    </>
  );
});

export default StakingMoreInput;
