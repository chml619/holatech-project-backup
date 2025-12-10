/* eslint-disable import/no-cycle */
import React, { useCallback } from 'react';
import { formName as formEstimateFee } from '@components/EstimateFee/EstimateFee.input';
import { useDispatch } from 'react-redux';
import { isValid, formValueSelector, change, focus } from 'redux-form';
import useDebounceSelector from '@src/shared/hooks/debounceSelector';
import { formName, removeAllSpace, standardizedAddress } from './Form.utils';
import { useKeyboard } from '@react-native-community/hooks';
import { useNavigation } from '@react-navigation/native';
import { feeDataSelector } from '@src/store/estimateFee/selectors';
import ClipboardService from '@src/services/ClipboardService';
import { navigateToAddressBook } from '@src/router/NavigationServices';
import { actionFetchFeeByMax } from '@src/store/estimateFee/functions';
import { useWithSwitchPortal } from './useWithSwitchPortal';
import { useWithInit } from './useWithInit';
import useWithAmountValidator from './useWithAmountValidator';
import { useAddressValidation } from './useAddressValidation';
import useWithMemoValidator from './useWithMemoValidator';
import { useWithSend } from './useWithSend';
import { useWithUnShield } from './useWithUnShield';


export const useWithSendForm = () => {
    const { isPortalToken, errorMessage, setErrorMessage } = useWithInit();

    const { validateAmount,
        minAmountValidator,
        maxAmountValidator,
    } = useWithAmountValidator();

    const { validateAddress,
        warningAddress,
        isERC20,
        isIncognitoAddress,
        isExternalAddress,
        isUnshieldPegPRV,
        isUnshieldPUnifiedToken, } = useAddressValidation();

    const { validateMemo } = useWithMemoValidator();

    const { handleSendAnonymously } = useWithSend({ setErrorMessage });

    const { handleUnShieldCrypto, textLoadingTx } = useWithUnShield({ setErrorMessage, isUnshieldPegPRV, isUnshieldPUnifiedToken });



    const [isSending, setIsSending] = React.useState(false);
    const isFormEstimateFeeValid = useDebounceSelector((state) =>
        isValid(formEstimateFee)(state),
    );
    const navigation = useNavigation();
    const {
        fee,
        isFetching: estimatingFee,
        isSend,
        isUnShield,
        isAddressValidated,
        isValidETHAddress,
        userFees,
    } = useDebounceSelector(feeDataSelector);
    const dispatch = useDispatch();
    const selector = formValueSelector(formName);
    const isFormValid = useDebounceSelector((state) => isValid(formName)(state));
    const amount = useDebounceSelector((state) => selector(state, 'amount'));
    const toAddress = useDebounceSelector((state) => selector(state, 'toAddress'));
    const memo = useDebounceSelector((state) => selector(state, 'memo'));
    const currencyType = useDebounceSelector((state) => selector(state, 'currencyType'));
    const [isKeyboardVisible] = useKeyboard();

    const handleStandardizedAddress = useCallback(async (value) => {
        let _value = value || '';
        try {
            const copiedValue = await ClipboardService.get();
            if (copiedValue !== '') {
                const isPasted = value.includes(copiedValue);
                if (isPasted) {
                    _value = standardizedAddress(value);
                }
            }
        } catch (e) {
            console.debug('error', e);
        }
        return removeAllSpace(_value);
    }, []);

    const onChangeField = async (value, field) => {
        let _value = value;
        if (field === 'toAddress') {
            _value = await handleStandardizedAddress(value);
        }

        dispatch(change(formName, field, String(_value)));
        dispatch(focus(formName, field));
    };

    const onPressMax = async () => {
        try {
            const maxAmountText = await actionFetchFeeByMax();
            if (maxAmountText) {
                onChangeField(maxAmountText, 'amount');
            }
        } catch (error) {
            console.debug(error);
        }
    };

    const shouldDisabledSubmit = () => {
        if (
            !isFormValid ||
            !fee ||
            !isFormEstimateFeeValid ||
            estimatingFee ||
            !!isKeyboardVisible ||
            !isAddressValidated ||
            !isValidETHAddress
        ) {
            return true;
        }
        if (isUnShield) {
            if (!userFees?.isFetched) {
                return true;
            }
        }
        return false;
    };

    const onShowAddressBook = async () => {
        try {
            navigateToAddressBook({
                onSelectedItem,
                filterBySelectedPrivacy: true,
            });
        } catch (error) {
            console.debug(error);
        }
    };

    const onSelectedItem = (info) => {
        onChangeField(info?.address, 'toAddress');
        // navigation.pop();
        // TODO: check this
        navigation.goBack();
    };

    const disabledForm = shouldDisabledSubmit();

    const handleSend = async (payload) => {
        try {
            if (disabledForm) {
                return;
            }
            await setIsSending(true);
            await setErrorMessage(undefined);

            if (isSend) {
                await handleSendAnonymously(payload);
            }
            if (isUnShield) {
                await handleUnShieldCrypto(payload);
            }
        } catch (error) {
            console.debug(error);
        }
        await setIsSending(false);
    };

    React.useEffect(() => {
        return () => {
            setIsSending(false);
        };
    }, []);

    useWithSwitchPortal({ isExternalAddress, toAddress, amount, isPortalToken });

    return {
        isExternalAddress,
        isPortalToken,
        onChangeField,
        onPressMax,
        isFormValid,
        amount,
        toAddress,
        onShowAddressBook,
        disabledForm,
        handleSend,
        isSending,
        memo,
        currencyType,
        validateAmount,
        validateAddress,
        warningAddress,
        isIncognitoAddress,
        textLoadingTx,
        validateMemo,
        navigation,
        errorMessage,
        minAmountValidator,
        maxAmountValidator,
    }

};

export default useWithSendForm;

// export default compose(
//     enhanceInit, // 
//     enhanceAmountValidation,// 
//     enhanceAddressValidation,//
//     enhanceMemoValidation,//
//     enhanceSend, //
//     enhanceUnshield,//
//     enhance,
//     enhanceSwitchPortal,
// );
