import {createSlice} from '@reduxjs/toolkit';
import {StoreService} from '@src/store';
import {ACCOUNT_CONSTANT, PRVIDSTR} from 'chameleon-chain-web-js/build/wallet';

const historiesState = {
  histories: {
    isFetching: false,
    isFetched: false,
    tokenID: undefined,
    nftID: undefined,
    data: {},
  },
};

const stakingState = {
  isFetching: false,
  coins: [],
  fee: ACCOUNT_CONSTANT.MAX_FEE_PER_TX,
  feeToken: PRVIDSTR,
};

const stakingPool = {
  isFetchingPool: false,
  pools: [],
};

const initialState = {
  ...stakingState,
  ...stakingPool,
  ...historiesState,
  invest: {
    tokenID: undefined,
  },
  withdrawInvest: {
    tokenID: undefined,
  },
  withdrawReward: {
    tokenID: undefined,
  },
};

export const stakingSlice = createSlice({
  name: 'staking', // This is the name of the slice, we will later use this name to access the slice from the store
  initialState: initialState, // This is the initial state of the slice
  reducers: {
    // All the reducers go here
    fetching: (state, action) => {
      const {isFetching} = action.payload;
      return {
        ...state,
        isFetching,
      };
    },
    updateData: (state, action) => {
      return {
        ...state,
        coins: action.payload,
      };
    },
    setInvestCoin: (state, action) => {
      const {tokenID} = action.payload;
      return {
        ...state,
        invest: {
          tokenID,
        },
      };
    },
    setWidthrawInvestCoin: (state, action) => {
      const {tokenID} = action.payload;
      return {
        ...state,
        withdrawInvest: {
          tokenID,
        },
      };
    },
    setWidthrawRewardCoin: (state, action) => {
      const {tokenID} = action.payload;
      return {
        ...state,
        withdrawReward: {
          tokenID,
        },
      };
    },
    freeStaking: state => {
      return {
        ...state,
        ...stakingState,
        ...historiesState,
      };
    },
    fetchingHistories: state => {
      return {
        ...state,
        histories: {
          ...state.histories,
          isFetching: true,
          isFetched: false,
        },
      };
    },
    fetchedHistories: state => {
      return {
        ...state,
        histories: {
          ...state.histories,
          isFetching: false,
          isFetched: true,
        },
      };
    },
    setHistoriesKey: (state, action) => {
      const {tokenID, nftID} = action.payload;
      return {
        ...state,
        histories: {
          ...state.histories,
          tokenID,
          nftID,
        },
      };
    },
    updateHistories: (state, action) => {
      const {histories, key} = action.payload;
      return {
        ...state,
        histories: {
          ...state.histories,
          data: {
            ...state.histories.data,
            [key]: histories,
          },
        },
      };
    },
    updateFetchingPool: (state, action) => {
      const {isFetching} = action.payload;
      return {
        ...state,
        isFetchingPool: isFetching,
      };
    },
    setPool: (state, action) => {
      const {pools} = action.payload;
      return {
        ...state,
        pools,
      };
    },
  },
});

export const fetchingStakingPdexV3 = ({isFetching}) => {
  return StoreService?.current?.dispatch(
    stakingSlice.actions.fetching({isFetching}),
  );
};

export const updateDataStakingPdexV3 = coins => {
  return StoreService?.current?.dispatch(
    stakingSlice.actions.updateData(coins),
  );
};

export const setInvestCoinStakingPdexV3 = tokenID => {
  return StoreService?.current?.dispatch(
    stakingSlice.actions.setInvestCoin({tokenID}),
  );
};
export const setWidthrawInvestCoinStakingPdexV3 = tokenID => {
  return StoreService?.current?.dispatch(
    stakingSlice.actions.setWidthrawInvestCoin({tokenID}),
  );
};

export const setWidthrawRewardCoinStakingPdexV3 = tokenID => {
  return StoreService?.current?.dispatch(
    stakingSlice.actions.setWidthrawRewardCoin({tokenID}),
  );
};
export const freeStakingPdexV3 = () => {
  return StoreService?.current?.dispatch(stakingSlice.actions.freeStaking());
};

export const fetchingHistoriesStakingPdexV3 = () => {
  return StoreService?.current?.dispatch(
    stakingSlice.actions.fetchingHistories(),
  );
};
export const fetchedHistoriesStakingPdexV3 = () => {
  return StoreService?.current?.dispatch(
    stakingSlice.actions.fetchedHistories(),
  );
};

export const setHistoriesKeyStakingPdexV3 = ({tokenID, nftID}) => {
  return StoreService?.current?.dispatch(
    stakingSlice.actions.setHistoriesKey({tokenID, nftID}),
  );
};

export const updateHistoriesStakingPdexV3 = ({histories, key}) => {
  return StoreService?.current?.dispatch(
    stakingSlice.actions.updateHistories({histories, key}),
  );
};

export const updateFetchingPoolStakingPdexV3 = isFetching => {
  return StoreService?.current?.dispatch(
    stakingSlice.actions.updateFetchingPool(isFetching),
  );
};

export const setPoolStakingPdexV3 = (pools: {pools: any[]}) => {
  return StoreService?.current?.dispatch(stakingSlice.actions.setPool(pools));
};
