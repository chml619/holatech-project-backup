import {ClearFillIcon} from '@components/Icons/icon.clear';
import accountServices from '@src/services/wallet/accountService';
import {defaultAccountSelector} from '@src/store/account/selectors';
import {actionLoadFollowBalance} from '@src/store/followList/functions';
import {walletSelector} from '@src/store/wallet/selectors';
import React, {useCallback} from 'react';
import ErrorBoundary from 'react-native-error-boundary';
import {useSelector} from 'react-redux';
import {SectionItem as Section} from '../Section';
import RemoveStorageDialog from '../RemoveStorage/RemoveStorageDialog';

const RemoveBalanceCached = () => {
  const [visible, setVisible] = React.useState(false);
  const [clear, setClearing] = React.useState(false);
  const defaultAccount = useSelector(defaultAccountSelector);
  const wallet = useSelector(walletSelector);

  const onRemoveItem = useCallback(async () => {
    try {
      setClearing(true);
      await accountServices.removeCacheBalance(defaultAccount, wallet);
      await actionLoadFollowBalance();
    } catch (error) {
      console.debug('ERROR', error);
    } finally {
      setClearing(false);
    }
  }, [defaultAccount, wallet]);
  const onPressRemove = useCallback(() => setVisible(true), []);

  const _onPressAccept = useCallback(async () => {
    await onRemoveItem();
    setVisible(false);
  }, [onRemoveItem]);

  return (
    <ErrorBoundary>
      <RemoveStorageDialog
        visible={visible}
        onPressCancel={() => setVisible(false)}
        onPressAccept={_onPressAccept}
        title="Clear balance"
        subTitle="This will delete balance cached. Are you sure you want to continue?"
        acceptStr={clear ? 'Clear...' : 'OK'}
      />
      <Section
        data={{
          title: 'Clear cached balance',
          desc: 'Remove locally stored balance',
          handlePress: onPressRemove,
          icon: <ClearFillIcon />,
        }}
      />
    </ErrorBoundary>
  );
};

export default React.memo(RemoveBalanceCached);
