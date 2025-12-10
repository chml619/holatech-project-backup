import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSelector } from 'react-redux';
import { navigateToWalletDetail } from '@src/router/NavigationServices';
import Header from '@src/components/Header/Header';
import { SendForm } from './features/Form';
import { selectedPrivacySelector } from '@src/store/selectedPrivacy/selectors';

const Send = () => {
  const selectedPrivacy: any = useSelector(selectedPrivacySelector.selectedPrivacy);
  const onGoBack = useCallback(() => navigateToWalletDetail(), []);

  return (
    <View style={styled.container}>
      <Header
        titleStyled={styled.headerTitle}
        title={`Send ${selectedPrivacy?.externalSymbol || selectedPrivacy?.symbol
          }`}
        onGoBack={onGoBack}
      />
      <SendForm />
    </View>
  );
};


export default Send;

const styled = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerTitle: {
    textTransform: 'none',
  },
});
