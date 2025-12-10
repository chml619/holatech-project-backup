import { createSlice } from '@reduxjs/toolkit';
import { StoreService } from '..';
import { CONSTANT_COMMONS } from '@src/constants';
import { toHumanAmount, toNumber } from '@src/utils/common';
import { convertUtils } from '@src/utils/convert';
import { floor, isEmpty } from 'lodash';
import formatUtil from '@src/utils/format';
import { hasMultiLevelUsersFee, MAX_FEE_PER_TX } from './utils';


const _initFeeType = [
  {
    tokenId: CONSTANT_COMMONS.PRV.id,
    symbol: CONSTANT_COMMONS.PRV.symbol,
  }
];

const initialState = {
  isFetching: false,
  isFetched: false,

  minFeePrv: null,
  minFeePrvText: null,
  minFeePToken: null,
  minFeePTokenText: '',

  feePrv: null,
  feePrvText: '',
  feePToken: null,
  feePTokenText: '',

  maxFeePrv: null,        /** PRV Account Balance */
  maxFeePrvText: null,
  maxFeePToken: null,     /** PToken Account Balance */
  maxFeePTokenText: '',

  feeBurnPToken: null,
  feeBurnPTokenText: '',

  amount: null,
  amountText: '',

  minAmount: null,          /** Min unshield amount */
  minAmountText: '',

  userFeePrv: null,
  userFeePToken: null,

  totalFeePrv: null,        /** Min unshield amount */
  totalFeePrvText: '',
  totalFeePToken: null,     /** Min unshield amount */
  totalFeePTokenText: '',

  totalFees: 0,

  init: false,
  screen: '',
  types: [..._initFeeType],
  actived: CONSTANT_COMMONS.PRV.id,
  rate: 1,
  isAddressValidated: true,
  isValidETHAddress: true,
  userFees: {
    isFetching: false,
    isFetched: false,
    data: null,
    hasMultiLevel: false,
    isMemoRequired: false,
  },
  isValidating: false,
  fast2x: false,

  isFetchingVaultNetworks: false,
  vaultNetworks: [], // tokenID list
};

export const estimateFeeSlice = createSlice({
  name: 'estimateFee',
  initialState,
  reducers: {
    init: () => {
      return {
        ...initialState,
      };
    },
    initFetched: (state, action) => {
      return {
        ...state,
        ...action.payload,
        init: true,
      };
    },
    fetchedMinPTokenFee: (state, action) => {
      return {
        ...state,
        ...action.payload,
      };
    },
    fetchingFee: (state) => {
      return {
        ...state,
        isFetching: true,
      };
    },
    fetchedFee: (state, action) => {
      return {
        ...state,
        isFetching: false,
        isFetched: true,
        ...action.payload,
      };
    },
    fetchFailFee: (state) => {
      return {
        ...state,
        isFetched: false,
        isFetching: false,
        feePrv: MAX_FEE_PER_TX,
      };
    },
    addFeeType: (state, action) => {
      const { tokenId } = action.payload;
      const isExisted = state.types.some((item) => item?.tokenId === tokenId);
      if (tokenId === CONSTANT_COMMONS.PRV.id || isExisted) {
        return state;
      }
      return {
        ...state,
        types: [...initialState.types, action.payload],
      };
    },
    removeFeeType: (state, action) => {
      const { tokenId } = action.payload;
      if (tokenId === CONSTANT_COMMONS.PRV.id) {
        return state;
      }
      return {
        ...state,
        types: [...state?.types.filter((item) => item?.tokenId !== tokenId)],
      };
    },
    changeFeeType: (state, action) => {
      return {
        ...state,
        actived: action.payload,
      };
    },
    fetchedPTokenFee: (state, action) => {
      return {
        ...state,
        ...action.payload,
      };
    },
    changeFee: (state, action) => {
      const { value, isUseTokenFee, feePDecimals } = action.payload;
      const field = isUseTokenFee ? 'feePTokenText' : 'feePrvText';
      const fieldOriginal = isUseTokenFee ? 'feePToken' : 'feePrv';
      const valueToNumber = toNumber(value, true);
      const valueOriginal = convertUtils.toOriginalAmount(
        valueToNumber,
        feePDecimals,
        false,
      );
      const _valueOriginal = floor(valueOriginal);
      return {
        ...state,
        [field]: value,
        [fieldOriginal]: _valueOriginal,
      };
    },
    fetchedMaxFeePrv: (state, action) => {
      const accountBalance = action.payload;
      const maxFeePrv = accountBalance;
      const maxFeePrvText = formatUtil.toFixed(
        toHumanAmount(maxFeePrv, CONSTANT_COMMONS.PRV.pDecimals),
        CONSTANT_COMMONS.PRV.pDecimals,
      );
      return {
        ...state,
        maxFeePrv,
        maxFeePrvText,
      };
    },
    fetchedMaxFeePToken: (state, action) => {
      const { amount, pDecimals } = action.payload;
      const amountText = formatUtil.toFixed(
        toHumanAmount(amount, pDecimals),
        pDecimals,
      );
      return {
        ...state,
        amount,
        amountText,
        maxFeePToken: amount,
        maxFeePTokenText: amountText,
      };
    },
    fetchedValidAddr: (state, action) => {
      const { isAddressValidated, isValidETHAddress } = action.payload;
      return {
        ...state,
        isAddressValidated,
        isValidETHAddress,
      };
    },
    fetchedUserFees: (state, action) => {
      const { userFeesData, feeTypes, actived } = action.payload;
      if (isEmpty(userFeesData)) {
        return {
          ...state,
          userFees: {
            ...state.userFees,
            isFetching: false,
          },
        };
      }
      const hasMultiLevel = hasMultiLevelUsersFee(userFeesData);
      return {
        ...state,
        actived,
        types: feeTypes,
        userFees: {
          ...state.userFees,
          isFetched: true,
          isFetching: false,
          data: { ...userFeesData },
          hasMultiLevel,
          isMemoRequired: false,
        },
      };
    },
    fetchingUserFees: (state) => {
      return {
        ...state,
        userFees: {
          ...state.userFees,
          isFetching: true,
        },
      };
    },
    fetchFailUserFees: (state, action) => {
      const prevIsMemoRequired = state?.userFees?.isMemoRequired;
      return {
        ...state,
        userFees: {
          ...state.userFees,
          isFetching: false,
          isFetched: false,
          isMemoRequired: action?.payload || prevIsMemoRequired,
        },
      };
    },
    toggleFastFee: (state, action) => {
      const { fast2x, totalFee, totalFeeText, userFee, isUsedPRVFee } =
        action.payload;
      const totalFeeField = isUsedPRVFee ? 'totalFeePrv' : 'totalFeePToken';
      const totalFeeTextField = isUsedPRVFee
        ? 'totalFeePrvText'
        : 'totalFeePTokenText';
      const userFeeField = isUsedPRVFee ? 'userFeePrv' : 'userFeePToken';
      return {
        ...state,
        fast2x,
        [totalFeeField]: totalFee,
        [totalFeeTextField]: totalFeeText,
        [userFeeField]: userFee,
      };
    },
    resetFormSupportSendInChain: (state) => {
      return {
        ...state,
        types: [..._initFeeType],
        actived: CONSTANT_COMMONS.PRV.id,
      };
    },
    fetchingValidVaultNetworks: (state) => {
      return {
        ...state,
        isFetchingVaultNetworks: true,
      };
    },
    fetchFailValidVaultNetworks: (state) => {
      return {
        ...state,
        isFetchingVaultNetworks: false,
        vaultNetworks: [],
      };
    },
    fetchedValidVaultNetworks: (state, action) => {
      const { tokenIDs } = action.payload;
      return {
        ...state,
        isFetchingVaultNetworks: false,
        vaultNetworks: tokenIDs,
      };
    },
  }
});

export const estimateFeeInit = () => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.init());
};

export const estimateFeeInitFetched = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.initFetched(payload));
};

export const estimateFeeFetchedMinPTokenFee = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.fetchedMinPTokenFee(payload));
};

export const estimateFeeFetchingFee = () => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.fetchingFee());
};

export const estimateFeeFetchedFee = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.fetchedFee(payload));
};

export const estimateFeeFetchFailFee = () => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.fetchFailFee());
};

export const estimateFeeAddFeeType = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.addFeeType(payload));
};

export const estimateFeeRemoveFeeType = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.removeFeeType(payload));
};

export const estimateFeeChangeFeeType = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.changeFeeType(payload));
};

export const estimateFeeFetchedPTokenFee = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.fetchedPTokenFee(payload));
};

export const estimateFeeChangeFee = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.changeFee(payload));
};

export const estimateFeeFetchedMaxFeePrv = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.fetchedMaxFeePrv(payload));
};

export const estimateFeeFetchedMaxFeePToken = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.fetchedMaxFeePToken(payload));
};

export const estimateFeeFetchedValidAddr = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.fetchedValidAddr(payload));
};

export const estimateFeeFetchedUserFees = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.fetchedUserFees(payload));
};

export const estimateFeeFetchingUserFees = () => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.fetchingUserFees());
};

export const estimateFeeFetchFailUserFees = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.fetchFailUserFees(payload));
};

export const estimateFeeToggleFastFee = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.toggleFastFee(payload));
};

export const estimateFeeResetFormSupportSendInChain = () => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.resetFormSupportSendInChain());
};

export const estimateFeeFetchingValidVaultNetworks = () => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.fetchingValidVaultNetworks());
};

export const estimateFeeFetchFailValidVaultNetworks = () => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.fetchFailValidVaultNetworks());
};

export const estimateFeeFetchedValidVaultNetworks = (payload: any) => {
  StoreService?.current?.dispatch(estimateFeeSlice.actions.fetchedValidVaultNetworks(payload));
};