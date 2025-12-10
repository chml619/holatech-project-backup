import React, { useCallback } from 'react';
import { View } from 'react-native';
import { useSelector } from 'react-redux';
import SendForm from './Form';
import { styled } from './UnshieldPortal.styled';
import { selectedPrivacySelector } from '@src/store/selectedPrivacy/selectors';
import { navigateToWalletDetail } from '@src/router/NavigationServices';
import Header from '@src/components/Header/Header';

const UnshieldPortal = () => {
  const selectedPrivacy = useSelector(selectedPrivacySelector.selectedPrivacy);
  const onGoBack = useCallback(() => navigateToWalletDetail(), []);

  return (
    <View style={styled.container}>
      <Header
        titleStyled={styled.headerTitle}
        title={`Send ${selectedPrivacy?.externalSymbol ||
          selectedPrivacy?.symbol} ${selectedPrivacy?.networkName && selectedPrivacy?.networkName !== 'Unknown' ? '(' + selectedPrivacy?.networkName + ')' : ''}`}
        onGoBack={onGoBack}
      />
      <SendForm />
    </View>
  );
};

export default UnshieldPortal;
