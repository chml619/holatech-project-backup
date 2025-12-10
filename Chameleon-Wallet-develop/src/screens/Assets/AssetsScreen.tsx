import BottomBar from '@src/components/core/BottomBar';
import Modal from '@src/components/Modal';
import useWithLazy from '@src/hooks/useWithLazy';
import { navigateToConvertToUnifiedToken } from '@src/router/NavigationServices';
import { switchAccountSelector } from '@src/store/account/selectors';
import { checkConvertSelector } from '@src/store/convertToUnifiedToken/selectors';
import { useSelector } from '@src/store/getStore';
import React, { memo, useCallback } from 'react';
import FollowList from '../Wallet/FollowList/FollowList';
import { ScreenContainer } from '@src/components/ScreenContainer';

const AssetsScreen = () => {
  useWithLazy({ shouldLazy: true });
  const isConvert = useSelector(checkConvertSelector);
  const switchingAccount = useSelector(switchAccountSelector);

  const navigateConvert = useCallback(() => {
    navigateToConvertToUnifiedToken()
  }, []);

  return (
    <ScreenContainer>
      <FollowList />
      <Modal />
      {isConvert && !switchingAccount && (
        <BottomBar
          onPress={navigateConvert}
          text="You can maximize swap flexibility by unifying your privacy coins."
          autoscroll
        />
      )}
    </ScreenContainer>
  );
};

export default memo(AssetsScreen);
