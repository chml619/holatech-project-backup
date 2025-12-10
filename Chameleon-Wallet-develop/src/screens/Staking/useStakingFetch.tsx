import {
  actionChangeAccount,
  actionFetchCoins,
  actionFetchStakingPools,
} from '@src/store/pdexV3/staking/functions';
import { batch } from 'react-redux';

interface UseStakingFetch {
  handleFetchCoins: () => void;
  onFreeData: () => void;
  handleFetchStakingPools: () => void;
  handleFetchData: () => void;
}

const useStakingFetch = (): UseStakingFetch => {
  const handleFetchData = () => {
    batch(() => {
      actionChangeAccount();
      actionFetchCoins();
      actionFetchStakingPools();
    });
  };
  return {
    handleFetchCoins: actionFetchCoins,
    onFreeData: actionChangeAccount,
    handleFetchStakingPools: actionFetchStakingPools,
    handleFetchData,
  };
};

export default useStakingFetch;