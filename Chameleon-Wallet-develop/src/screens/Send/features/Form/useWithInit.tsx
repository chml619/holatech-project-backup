/* eslint-disable import/no-cycle */
import React from 'react';

import { LoadingContainer } from '@src/components/core';
import { useDispatch, useSelector } from 'react-redux';
import { formValueSelector, reset } from 'redux-form';
import { formName } from './Form.enhance';
import { selectedPrivacy } from '@src/store/selectedPrivacy/selectors';
import { actionFetchedMaxFeePrv, actionFetchedMaxFeePToken, actionInit, actionInitEstimateFee } from '@src/store/estimateFee/functions';
import { getDefaultAccountWalletSelector, isGettingBalance } from '@src/store/shared/selectors';
import { usePrevious } from '@src/hooks/usePrevious';
import { defaultAccountBalanceSelector } from '@src/store/account/selectors';
import { estimateFeeSelector } from '@src/store/estimateFee/selectors';

export const useWithInit = () => {
  const dispatch = useDispatch();
  const [init, setInit] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | undefined>(undefined);

  const _selectedPrivacy = useSelector(selectedPrivacy);
  const accountBalance = useSelector(
    defaultAccountBalanceSelector,
  );
  const oldSelectedPrivacy = usePrevious(_selectedPrivacy);
  const oldAccountBalance = usePrevious(accountBalance);
  const estimateFee = useSelector(estimateFeeSelector);
  const selector = formValueSelector(formName);
  const amount = useSelector((state) => selector(state, 'amount'));
  const gettingBalance = useSelector(isGettingBalance);
  const _isGettingBalance = gettingBalance.includes(_selectedPrivacy?.tokenId);
  const [isPortalToken, setIsPortalToken] = React.useState(false);
  const [isChecking, setIsChecking] = React.useState(false);
  const accountWallet = useSelector(getDefaultAccountWalletSelector);
  const initData = async () => {
    try {
      setInit(true);
      await dispatch(reset(formName));
      await actionInit()
      await actionInitEstimateFee()
      await actionFetchedMaxFeePrv(accountBalance)
      await actionFetchedMaxFeePToken(_selectedPrivacy)
    } catch (error) {
      console.debug(error);
    } finally {
      setInit(false);
    }
  };
  const updateData = async () => {
    try {
      if (accountBalance !== oldAccountBalance) {
        await dispatch(actionFetchedMaxFeePrv(accountBalance));
      }
      if (_selectedPrivacy?.amount !== oldSelectedPrivacy?.amount) {
        await dispatch(actionFetchedMaxFeePToken(_selectedPrivacy));
      }
    } catch (error) {
      console.debug(error);
    }
  };
  const checkPortalToken = async () => {
    try {
      setIsChecking(true);
      const _isPortalToken = await accountWallet.handleCheckIsPortalToken({ tokenID: selectedPrivacy.tokenId });
      setIsPortalToken(_isPortalToken);
    } catch (e) {
      console.log(`Checking for portal token failed ${e && e.message}`);
    } finally {
      setIsChecking(false);
    }
  };

  React.useEffect(() => {
    updateData();
  }, [_selectedPrivacy?.tokenId, accountBalance, amount, _isGettingBalance]);

  React.useEffect(() => {
    initData();
  }, [_selectedPrivacy?.tokenId]);

  React.useEffect(() => {
    checkPortalToken();
  }, []);

  //TODO: check this
  // if (!_selectedPrivacy || !estimateFee.init || init || _isGettingBalance || isChecking) {
  //   return <LoadingContainer />;
  // }

  return { isPortalToken, errorMessage, setErrorMessage }

};
