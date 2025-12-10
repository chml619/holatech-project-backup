import { naivgateToUnshieldPortal } from '@src/router/NavigationServices';
import React from 'react';
import walletValidator from 'wallet-address-validator';

export const useWithSwitchPortal = (props: {
  isExternalAddress: boolean;
  toAddress: string;
  amount: string;
  isPortalToken: boolean;
}) => {
  const { isExternalAddress, toAddress, amount, isPortalToken } = props;

  const switchToPortal = () => {
    naivgateToUnshieldPortal({ toAddress, amount });
  };

  React.useEffect(() => {
    const isValidAddress = toAddress && walletValidator.validate(toAddress, 'BTC', 'both');
    if (isExternalAddress && isPortalToken && isValidAddress) {
      switchToPortal();
    }
  }, [isExternalAddress, isPortalToken, toAddress, amount]);

  return props;

};
