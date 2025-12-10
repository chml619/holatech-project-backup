import { ConvertIcon } from '@components/Icons';
import { navigateToLiquidityVer1 } from '@src/router/NavigationServices';
import React, { useCallback } from 'react';
import ErrorBoundary from 'react-native-error-boundary';
import { SectionItem as Section } from '../Section';

const RemoveOldPool = () => {
  const onPressItem = useCallback(() => {
    navigateToLiquidityVer1();
  }, []);
  return (
    <ErrorBoundary>
      <Section
        data={{
          title: 'Withdraw liquidity',
          desc: 'Withdraw liquidity added before pDEX v3',
          handlePress: onPressItem,
          icon: <ConvertIcon />
        }}
      />
    </ErrorBoundary>
  );
};

export default React.memo(RemoveOldPool);
