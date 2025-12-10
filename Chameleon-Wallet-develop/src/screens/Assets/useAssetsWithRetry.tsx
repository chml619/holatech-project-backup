import React, { useCallback } from 'react';
import { useSelector, useDispatch, batch } from 'react-redux';
import { ExHandler } from '@services/exception';
import { CONSTANT_KEYS } from '@src/constants';
import { withdraw, updatePTokenFee } from '@services/api/withdraw';
import { debounce } from 'lodash';
import { signPublicKeyEncodeSelector } from '@src/store/account/selectors';
import { unShieldStorageDataSelector } from '@src/store/unShield/selectors';
import {
  actionRemoveStorageDataCentralized,
  actionRemoveStorageDataDecentralized,
} from '@src/store/unShield/functions';
import { useFocusEffect } from '@react-navigation/native';

const useAssetsWithRetry = () => {
  const unshieldStorage = useSelector(unShieldStorageDataSelector);
  const signPublicKeyEncode = useSelector(signPublicKeyEncodeSelector);

  const handleRemoveStorageTxsUnshield = useCallback(({ txID, keySave }: { txID: string, keySave: string }) => {
    try {
      let fn, payload;
      if (keySave === CONSTANT_KEYS.UNSHIELD_DATA_DECENTRALIZED) {
        payload = {
          keySave: CONSTANT_KEYS.UNSHIELD_DATA_DECENTRALIZED,
          burningTxId: txID,
        };
        fn = actionRemoveStorageDataDecentralized;
      } else {
        fn = actionRemoveStorageDataCentralized;
        payload = {
          keySave: CONSTANT_KEYS.UNSHIELD_DATA_CENTRALIZED,
          txId: txID,
        };
      }
      if (typeof fn === 'function' && payload) {
        fn(payload as any)
      }
    } catch (error) {
      console.log('handleRemoveStorageTxsUnshield error: ', error);
    }
  }, [unshieldStorage, signPublicKeyEncode]);

  const retryLastTxsUnshieldDecentralized = useCallback(async () => {
    try {
      const keyUnshieldDecentralized =
        CONSTANT_KEYS.UNSHIELD_DATA_DECENTRALIZED;
      const txs = unshieldStorage[keyUnshieldDecentralized]?.txs || [];
      txs &&
        txs.map(async (tx: any) => {
          if (tx) {
            withdraw({ ...tx, signPublicKeyEncode })
              .then(() => {
                handleRemoveStorageTxsUnshield({
                  txID: tx?.burningTxId,
                  keySave: keyUnshieldDecentralized,
                });
              })
              .catch(error => {
                if (
                  error &&
                  error?.code &&
                  error?.code === 'API_ERROR(-1034)'
                ) {
                  // tx submited => no need call to much
                  handleRemoveStorageTxsUnshield({
                    txID: tx?.burningTxId,
                    keySave: keyUnshieldDecentralized,
                  });
                }
              });
          }
        });
    } catch (e) {
      console.log('error', e);
    }
  }, [unshieldStorage, signPublicKeyEncode]);

  const retryLastTxsUnshieldCentralized = useCallback(async () => {
    try {
      const keyUnshieldCentralized = CONSTANT_KEYS.UNSHIELD_DATA_CENTRALIZED;
      const txs = unshieldStorage[keyUnshieldCentralized]?.txs || [];
      txs &&
        txs.map(async (tx: any) => {
          if (tx) {
            updatePTokenFee({ ...tx, signPublicKeyEncode })
              .then(() => {
                handleRemoveStorageTxsUnshield({
                  txID: tx?.txId,
                  keySave: keyUnshieldCentralized,
                });
              })
              .catch(error => {
                if (
                  error &&
                  error?.code &&
                  error?.code === 'API_ERROR(-1034)'
                ) {
                  // tx submited => no need call to much
                  handleRemoveStorageTxsUnshield({
                    txID: tx?.txId,
                    keySave: keyUnshieldCentralized,
                  });
                }
              });
          }
        });
    } catch (e) {
      console.log('error', e);
    }
  }, [unshieldStorage, signPublicKeyEncode]);

  const onRefresh = useCallback(async () => {
    try {
      batch(() => {
        retryLastTxsUnshieldDecentralized();
        retryLastTxsUnshieldCentralized();
      });
    } catch (error) {
      new ExHandler(error).showErrorToast();
    }
  }, [retryLastTxsUnshieldDecentralized, retryLastTxsUnshieldCentralized]);

  const debounceOnRefresh = debounce(onRefresh, 300);

  useFocusEffect(
    useCallback(() => {
      debounceOnRefresh();
    }, [signPublicKeyEncode, unshieldStorage, debounceOnRefresh]),
  );

  return {
    onRetrySubmitWithdraw: onRefresh,
  }


};

export default useAssetsWithRetry;
