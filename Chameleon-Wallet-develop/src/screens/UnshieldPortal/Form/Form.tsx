import {
  CheckboxField,
  createForm,
  InputField,
  InputMaxValueField,
} from '@components/core/reduxForm';
import { Text, TextInput } from '@src/components/core';
import LoadingTx from '@src/components/LoadingTx';
import { CONSTANT_COMMONS } from '@src/constants';
import { SEND } from '@src/constants/elements';
import format from '@src/utils/format';
import { generateTestId } from '@src/utils/misc';
import React, { useState } from 'react';
import { View } from 'react-native';
import { useSelector } from 'react-redux';
import { Field } from 'redux-form';
import { selectedPrivacySelector } from '@src/store/selectedPrivacy/selectors';
import { useTheme } from 'styled-components/native';
import { UnshieldPortalCondition } from '../UnshieldPortalCondition';
import { useWithSendForm } from './useWithSendForm';
import ErrorMessageView from './Form.errorMessageView';
import { styledForm as styled } from './Form.styled';
import KeyboardAwareScrollView from '@src/components/core/KeyboardAwareScrollView';
import Button from '@src/components/core/Button';
import Modal from '@src/components/Modal';
import { formName } from './Form.utils';

const initialFormValues = {
  amount: '',
  toAddress: '',
  message: '',
};

const Form = createForm(formName, {
  initialValues: initialFormValues,
  destroyOnUnmount: true,
  enableReinitialize: true,
});

const RightLabel = React.memo(() => {
  const selectedPrivacy = useSelector(selectedPrivacySelector.selectedPrivacy);
  const amount = format.amount(
    selectedPrivacy?.amount,
    selectedPrivacy?.pDecimals,
    true,
  );
  return (
    <Text style={styled.amount} numberOfLines={1} ellipsizeMode="tail">
      {amount}
    </Text>
  );
});

interface SendFormProps {
  onChangeField: (value: any, field: string) => void;
  onPressMax: () => void;
  isFormValid: boolean;
  amount: string;
  toAddress: string;
  onShowAddressBook: () => void;
  disabledForm: boolean;
  validateAmount: any;
  validateAddress: any;
  isSending: boolean;
  warningAddress: string;
  isIncognitoAddress: boolean;
  isExternalAddress: boolean;
  textLoadingTx: string;
  validatePortalAmount: any;
  validateUnshieldPortalCondition: any;
  validateBalancePRV: any;
  handlePressUnshieldPortal: () => void;
  portalData: any;
  navigation: any;
}


const SendForm = () => {
  const [isShowUnshieldPortalCondition, setShowUnshieldPortalCondition] = useState(false);

  const { balancePRV,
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
    validateBalancePRV } = useWithSendForm();
  const selectedPrivacy = useSelector(selectedPrivacySelector.selectedPrivacy);
  const { externalSymbol, pDecimals, } = selectedPrivacy;

  const placeholderAddress = `Incognito${selectedPrivacy?.isMainCrypto || selectedPrivacy?.isIncognitoToken
    ? ' '
    : ` or ${selectedPrivacy?.rootNetworkName} `
    }address`;
  // const btnTitle = isNeedFaucet ? 'Faucet' : 'Unshield my crypto';
  const btnTitle = 'Unshield my crypto';
  const { avgUnshieldFee, receivedAmount } = portalData;

  const amountValidator = validatePortalAmount;

  // const submitHandler = isNeedFaucet ? navigateToFaucetWeb : handlePressUnshieldPortal;
  const submitHandler = handlePressUnshieldPortal;
  const colors = useTheme();

  return (
    <View style={styled.container}>
      <KeyboardAwareScrollView>
        <Form>
          {({ handleSubmit }) => (
            <>
              <Field
                onChange={(value: any) => onChangeField(value, 'amount')}
                component={InputMaxValueField}
                name="amount"
                placeholder="0.0"
                label="Amount"
                rightLabel={<RightLabel />}
                componentProps={{
                  keyboardType: 'decimal-pad',
                  onPressMax,
                  style: {
                    marginTop: 22,
                  },
                }}
                validate={amountValidator}
                {...generateTestId(SEND.AMOUNT_INPUT)}
              />
              <Field
                onChange={(value: any) => onChangeField(value, 'toAddress')}
                component={InputQRField}
                name="toAddress"
                label="To"
                placeholder={placeholderAddress}
                validate={validateAddress}
                warning={warningAddress}
                showNavAddrBook
                onOpenAddressBook={onShowAddressBook}
                shouldStandardized
                {...generateTestId(SEND.ADDRESS_INPUT)}
              />
              <Field
                component={InputField}
                name="incognitoNetworkFee"
                label="Incognito network"
                validate={validateBalancePRV}
                canEditable={false}
                prependView={(
                  <View style={[styled.spFeeItem]}>
                    <Text style={[styled.symbol]}>
                      {CONSTANT_COMMONS.CRYPTO_SYMBOL.PRV}
                    </Text>
                  </View>
                )}
              />
              <ErrorMessageView />
              <TextInput
                label="Bitcoin network (est.)"
                canEditable={false}
                defaultValue={format.amountFull(avgUnshieldFee, pDecimals) || '0'}
                prependView={(
                  <View style={[styled.spFeeItem]}>
                    <Text style={[styled.symbol]}>
                      {externalSymbol}
                    </Text>
                  </View>
                )}
              />
              <TextInput
                label="Received (est.)"
                canEditable={false}
                defaultValue={format.amountFull(receivedAmount, pDecimals) || '0'}
                prependView={(
                  <View style={[styled.spFeeItem]}>
                    <Text style={[styled.symbol]}>
                      {externalSymbol}
                    </Text>
                  </View>
                )}
              />
              <Field
                component={CheckboxField}
                name="unshieldCondition"
                title="I agree to the unshielding conditions."
                componentProps={{
                  containerStyle: { ...styled.unshieldPortalCheckbox, color: colors.text1 },
                  titleStyle: { ...styled.unshieldPortalCheckboxText, color: colors.text4 },
                }}
                validate={validateUnshieldPortalCondition}
                onPress={(currentStatus: any) => {
                  if (currentStatus === false) {
                    setShowUnshieldPortalCondition(true);
                  } else {
                    onChangeField(false, 'unshieldCondition');
                  }
                }}
              />
              <Modal visible={isShowUnshieldPortalCondition}>
                <UnshieldPortalCondition
                  onConfirm={() => {
                    onChangeField(true, 'unshieldCondition');
                    setShowUnshieldPortalCondition(false);
                  }}
                  onGoBack={() => {
                    setShowUnshieldPortalCondition(false);
                  }}
                />
              </Modal>
              <Button
                title={btnTitle}
                buttonStyle={[
                  styled.submitBtn,
                ]}
                disabled={disabledForm}
                onPress={handleSubmit(
                  submitHandler
                )}
                {...generateTestId(SEND.SUBMIT_BUTTON)}
              />
            </>
          )}
        </Form>
      </KeyboardAwareScrollView>
      {isSending && <LoadingTx text={'Loading'} />}

    </View>
  );
};

export default SendForm
