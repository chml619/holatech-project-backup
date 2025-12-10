import React from 'react';
import {useDispatch} from 'react-redux';
import {ExHandler} from '@services/exception';
import SuccessModal from './Staking.successModal';
import {useError} from '@src/hooks/useError';
import {actionFetchCoins} from '@src/store/pdexV3/staking/functions';
import {useNavigation} from '@react-navigation/native';

interface IReturnType {
  onStaking: (params: any) => Promise<void>;
  onUnStaking: (params: any) => Promise<void>;
  onWithdrawReward: (params: any) => Promise<void>;
  _error: any;
  setError: (error: string) => void;
  loadingTx: boolean;
}

export const useWithTransaction = (): IReturnType => {
  const dispatch = useDispatch();
  const [error, setError] = React.useState('');
  const _error = useError(error);
  const [loadingTx, setLoadingTx] = React.useState(false);
  const navigation = useNavigation();
  const refreshStakingCoins = () => {
    actionFetchCoins();
  };

  const showSuccess = ({title, subContent, buttonText, btnPress}) => {
    setTimeout(() => {
      dispatch(
        actionToggleModal({
          data: (
            <SuccessModal
              title={title}
              subContent={subContent}
              buttonText={buttonText}
              onButtonPress={btnPress}
            />
          ),
          visible: true,
        }),
      );
    }, 500);
  };

  const onStaking = async ({
    fee,
    tokenID,
    tokenAmount,
    nftID,
    stakingAmountStr,
  }) => {
    if (loadingTx) return;
    try {
      setLoadingTx(true);
      const pDexV3Inst = await dispatch(actionGetPDexV3Inst());
      await pDexV3Inst.stakeCreateRequestTx({fee, tokenID, tokenAmount, nftID});
      showSuccess({
        title: `You staked\n${stakingAmountStr}`,
        subContent: 'Thanks for helping people trade with freedom.',
        buttonText: 'Stake more',
        btnPress: () => refreshStakingCoins(),
      });
    } catch (error) {
      setError(new ExHandler(error).getMessage(error?.message));
    } finally {
      setLoadingTx(false);
    }
  };
  const onUnStaking = async withdrawCoins => {
    if (loadingTx) return;
    try {
      setLoadingTx(true);
      const pDexV3Inst = await dispatch(actionGetPDexV3Inst());
      for (const item of withdrawCoins) {
        await pDexV3Inst.stakeWithdrawRequestTx({...item});
      }
      showSuccess({
        title: 'Withdraw successfully',
        subContent: 'Please wait for your balance to update.',
        buttonText: 'Back to dashboard',
        btnPress: () => {
          refreshStakingCoins();
          navigation.goBack();
        },
      });
    } catch (error) {
      setError(new ExHandler(error).getMessage(error?.message));
    } finally {
      setLoadingTx(false);
    }
  };
  const onWithdrawReward = async rewardCoins => {
    if (loadingTx) return;
    try {
      setLoadingTx(true);
      const pDexV3Inst = await dispatch(actionGetPDexV3Inst());
      for (const item of rewardCoins) {
        await pDexV3Inst.stakeWithdrawRewardRequestTx({...item});
      }
      showSuccess({
        title: 'Withdrawal reward\nsuccessfully',
        subContent: 'Please wait for your balance to update.',
        buttonText: 'Back to dashboard',
        btnPress: () => refreshStakingCoins(),
      });
    } catch (error) {
      setError(new ExHandler(error).getMessage(error?.message));
    } finally {
      setLoadingTx(false);
    }
  };

  return {
    onStaking,
    onUnStaking,
    onWithdrawReward,
    _error,
    setError,
    loadingTx,
  };

  //if using loadingTx, make sure to use it in the component
  // <LoadingTx visible={loadingTx} />

};
