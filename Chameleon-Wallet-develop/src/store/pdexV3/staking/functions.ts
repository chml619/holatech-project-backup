import {ExHandler} from '@services/exception';
import {PRVIDSTR} from 'chameleon-chain-web-js/build/wallet';
import {batch} from 'react-redux';
import uniq from 'lodash/uniq';
import {
  fetchedHistoriesStakingPdexV3,
  fetchingHistoriesStakingPdexV3,
  fetchingStakingPdexV3,
  freeStakingPdexV3,
  setHistoriesKeyStakingPdexV3,
  setInvestCoinStakingPdexV3,
  setPoolStakingPdexV3,
  setWidthrawInvestCoinStakingPdexV3,
  setWidthrawRewardCoinStakingPdexV3,
  updateDataStakingPdexV3,
  updateFetchingPoolStakingPdexV3,
  updateHistoriesStakingPdexV3,
} from '.';
import {getBalance} from '@src/store/token/functions';
import getStore from '@src/store/getStore';
import stakingSelectors, {
  isFetchingPoolSelector,
  stakingHistoriesKeySelector,
  stakingHistoriesStatus,
} from './selectors';
import {actionSetNFTTokenData} from '@src/store/account/functions';
import {actionGetPDexV3Inst} from '../functions';

const actionFetching = ({isFetching}: {isFetching: boolean}) =>
  fetchingStakingPdexV3({
    isFetching,
  });

const actionUpdateData = payload => updateDataStakingPdexV3(payload);

export const actionGetBalances = (tokenIDs: string[]) => {
  try {
    if (!tokenIDs.includes(PRVIDSTR)) {
      tokenIDs.push(PRVIDSTR);
    }
    tokenIDs.forEach(tokenId => {
      getBalance(tokenId);
    });
  } catch (error) {
    new ExHandler(error).showErrorToast();
  }
};

export const actionFetchCoins = async () => {
  try {
    const state = getStore().getState();
    const isFetching = stakingSelectors.isFetchingCoinsSelector(state);
    if (isFetching) return;
    batch(() => {
      actionFetching({isFetching: true});
      actionSetNFTTokenData();
    });
    const pDexV3Inst = await actionGetPDexV3Inst();
    const data = (await pDexV3Inst.getStakingData()) || [];
    const tokenIDs = uniq((data || []).map(({tokenId}) => tokenId));
    batch(() => {
      actionGetBalances(tokenIDs);
      actionUpdateData(data);
    });
  } catch (error) {
    new ExHandler(error).showErrorToast();
  } finally {
    actionFetching({isFetching: false});
  }
};

export const actionSetInvestCoin = ({tokenID}) =>
  setInvestCoinStakingPdexV3({tokenID});

export const actionSetWithdrawInvestCoin = ({tokenID}) =>
  setWidthrawInvestCoinStakingPdexV3({tokenID});

export const actionSetWithdrawRewardCoin = ({tokenID}) =>
  setWidthrawRewardCoinStakingPdexV3({tokenID});

export const actionChangeAccount = () => freeStakingPdexV3();

const actionUpdateFetchingHistories = () => fetchingHistoriesStakingPdexV3();
const actionUpdateFetchedHistories = () => fetchedHistoriesStakingPdexV3();

const actionUpdateHistories = ({histories, key}) =>
  updateHistoriesStakingPdexV3({histories, key});

export const actionSetHistoriesKey = ({tokenID, nftID}) =>
  setHistoriesKeyStakingPdexV3({tokenID, nftID});

export const actionFetchHistories = async () => {
  const state = getStore().getState();
  const {isFetching, isLoadMore} = stakingHistoriesStatus(state);
  if (isFetching || isLoadMore) return;
  try {
    actionUpdateFetchingHistories();
    const {tokenID, nftID, key} = stakingHistoriesKeySelector(state);
    const pDexV3Inst = await actionGetPDexV3Inst();
    const histories =
      (await pDexV3Inst.getStakingHistories({tokenID, nftID})) || [];
    actionUpdateHistories({histories, key});
  } catch (error) {
    new ExHandler(error).showErrorToast();
  } finally {
    actionUpdateFetchedHistories();
  }
};

const actionUpdateFetchingPool = ({isFetching}) =>
  updateFetchingPoolStakingPdexV3({isFetching});

const actionSetStakingPools = ({pools}) => setPoolStakingPdexV3({pools});

export const actionFetchStakingPools = async () => {
  const state = getStore().getState();
  const isFetching = isFetchingPoolSelector(state);
  if (isFetching) return;
  try {
    batch(() => {
      actionUpdateFetchingPool({isFetching: true});
      actionSetNFTTokenData();
    });
    const pDexV3Inst = await actionGetPDexV3Inst();
    const pools = (await pDexV3Inst.getStakingPool()) || [];
    const tokenIds = pools.map(({tokenId}) => tokenId);
    batch(() => {
      actionSetStakingPools({pools});
      actionGetBalances([...tokenIds, PRVIDSTR]);
    });
  } catch (error) {
    new ExHandler(error).showErrorToast();
  } finally {
    actionUpdateFetchingPool({isFetching: false});
  }
};
