import React, { useCallback } from 'react';
import { SectionItem as Section } from '../Section/Section';
import { ClearFillIcon } from '@components/Icons/icon.clear';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNRestart from 'react-native-restart';
import RemoveStorageDialog from './RemoveStorageDialog';
import DialogLoader from '@src/components/DialogLoader';

const REMOVE_CACHED_KEYS = [
  // Coins
  'TOTAL-COINS',
  'COINS_STORAGE',
  'UNSPENT-COINS',
  'SPENT_COINS_STORAGE',
  'SPENDING-COINS-STORAGE',

  // History
  'SET_KEY_IMAGES',
  'SET_PUBLIC_KEY',
  'TX_HISTORY',
  'SWAP-TOKENS-IDS',
  'HISTORY',
  'HISTORIES',

  // Order
  'WITHDRAW-ORDER',

  // Follow tokens
  'FOLLOWING-TOKENS',
  'FOLLOWED-DEFAULT-TOKENS',
  'persist:followWallet',
];

const RemoveStorage = () => {

  const [removing, setRemoving] = React.useState(false);
  const [visible, setVisible] = React.useState(false);

  const loadRemoveKeys = useCallback(async () => {
    const keys = await AsyncStorage.getAllKeys();
    const UTXOCacheds: never[] = [];
    const walletCacheds: never[] = [];
    const storageCacheds = [];
    for (const key of keys) {
      const isExist = REMOVE_CACHED_KEYS.some(unUseKey =>
        (key || '').toLowerCase().includes(unUseKey.toLowerCase()),
      );
      if (isExist) {
        storageCacheds.push(key);
      }
    }
    return { UTXOCacheds, walletCacheds, storageCacheds };
  }, []);

  const restartApp = useCallback(() => {
    setTimeout(() => {
      setRemoving(false);
      RNRestart.Restart();
    }, 1000);
  }, []);

  const handleRemoveStorage = useCallback(async () => {
    try {
      setVisible(false);
      setRemoving(true);
      const { UTXOCacheds, walletCacheds, storageCacheds } =
        await loadRemoveKeys();
      if (storageCacheds && storageCacheds.length > 0) {
        for (const key of storageCacheds) {
          await AsyncStorage.removeItem(key);
        }
      }
    } catch (e) {
    } finally {
      restartApp();
    }
  }, [loadRemoveKeys, restartApp]);

  const onPressRemove = useCallback(() => setVisible(true), []);

  return (
    <>
      <Section
        data={{
          title: 'Clear history',
          desc: 'Remove locally stored data',
          handlePress: onPressRemove,
          icon: <ClearFillIcon />,
        }}
      />
      <RemoveStorageDialog
        visible={visible}
        onPressCancel={() => setVisible(false)}
        onPressAccept={handleRemoveStorage}
      />
      <DialogLoader loading={removing} />
    </>
  );
};

export default React.memo(RemoveStorage);
