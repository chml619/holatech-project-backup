import { convertUtils } from "@src/utils/convert";
import { estimateFeeAddFeeType, estimateFeeChangeFee, estimateFeeChangeFeeType, estimateFeeFetchedFee, estimateFeeFetchedMaxFeePrv, estimateFeeFetchedMaxFeePToken, estimateFeeFetchedMinPTokenFee, estimateFeeFetchedPTokenFee, estimateFeeFetchedUserFees, estimateFeeFetchedValidAddr, estimateFeeFetchedValidVaultNetworks, estimateFeeFetchFailFee, estimateFeeFetchFailUserFees, estimateFeeFetchFailValidVaultNetworks, estimateFeeFetchingFee, estimateFeeFetchingUserFees, estimateFeeFetchingValidVaultNetworks, estimateFeeInit, estimateFeeInitFetched, estimateFeeRemoveFeeType, estimateFeeResetFormSupportSendInChain, estimateFeeToggleFastFee } from ".";
import { defaultAccountSelector, signPublicKeyEncodeSelector } from "../account/selectors";
import { childSelectedPrivacy as childSelectedPrivacySelector } from "../childSelectedPrivacy/selectors";
import getStore from "../getStore";
import { getPrivacyPRVInfo, selectedPrivacy as selectedPrivacySelector } from "../selectedPrivacy/selectors";
import { getMaxAmount, getTotalFee, MAX_FEE_PER_TX } from "./utils";
import { estimateFeeSelector, feeDataSelector } from "./selectors";
import { floor, trim } from "lodash";
import formatUtil from "@src/utils/format";
import { toHumanAmount } from "@src/utils/common";
import { CONSTANT_COMMONS } from "@src/constants";
import { apiCheckValidAddress } from "@src/components/EstimateFee/EstimateFee.services";
import { estimateFeeDecentralized, estimateUserFees, genCentralizedWithdrawAddress, getAvailableUnshieldNetworks } from "@src/services/api/withdraw";
import { EstimateFeeEVMUnShieldResult } from "@src/components/EstimateFee/EstimateFee.type";
import { PRVIDSTR } from 'chameleon-chain-web-js/build/wallet';
import { formValueSelector } from "redux-form";
import { clearChildSelectedPrivacy } from "../childSelectedPrivacy";


export const actionInitEstimateFee =
  async (config = {}) => {
    const state = getStore().getState();
    const selectedPrivacy = selectedPrivacySelector(state);
    const account = defaultAccountSelector(state);
    const wallet = state?.wallet;

    if (!wallet || !account || !selectedPrivacy) {
      return;
    }
    const { screen = 'Send' } = config;
    let rate = 1;
    if (screen === 'UnShield' && selectedPrivacy?.isCentralized) {
      rate = 2;
    }
    actionInitFetched({
      screen,
      rate,
      isAddressValidated: true,
      isValidETHAddress: true,
    })
  };

export const actionFetchedMaxFeePrv = (payload) => estimateFeeFetchedMaxFeePrv(payload)

export const actionFetchedMaxFeePToken = (payload) => estimateFeeFetchedMaxFeePToken(payload)

export const actionInit = () => estimateFeeInit();

export const actionInitFetched = (payload) => estimateFeeInitFetched(payload)

export const actionFetchingFee = () => estimateFeeFetchingFee();

export const actionFetchedFee = (payload) => estimateFeeFetchedFee(payload)

export const actionFetchFailFee = () => estimateFeeFetchFailFee();

export const actionFetchFee =
  async ({ amount, address, screen, memo }) => {
    const state = getStore().getState();
    const parentSelectedPrivacy =
      selectedPrivacySelector(state);
    const childSelectedPrivacy =
      childSelectedPrivacySelector(state);
    const selectedPrivacy =
      childSelectedPrivacy && childSelectedPrivacy?.networkId !== 'INCOGNITO'
        ? childSelectedPrivacy
        : parentSelectedPrivacy;
    let feeEst = MAX_FEE_PER_TX;
    let feePTokenEst = null;
    let minFeePTokenEst = null;
    const originalAmount = convertUtils.toOriginalAmount(
      amount,
      parentSelectedPrivacy?.pDecimals,
    );
    const _originalAmount = Number(originalAmount);
    try {
      const { init } = estimateFeeSelector(state);
      if (
        !init ||
        !amount ||
        !address ||
        !selectedPrivacy?.tokenId ||
        !childSelectedPrivacy ||
        _originalAmount === 0
      ) {
        return;
      }
      await actionFetchingFee();
      await actionInitEstimateFee({ screen }));
      if (selectedPrivacy && screen === 'UnShield') {
        const isAddressValidated = await actionValAddr(address, childSelectedPrivacy),
        if (isAddressValidated) {
          await actionFetchUserFees({
            address,
            amount,
            memo,
            childSelectedPrivacy,
          }
          );
        }
      } else {
        actionResetFormSupportSendInChain()
      }
    } catch (error) {
      throw error;
    } finally {
      if (feeEst) {
        await actionHandleFeeEst({ feeEst });
      }
      if (feePTokenEst) {
        await actionHandleFeePTokenEst({ feePTokenEst });
      }
      if (minFeePTokenEst) {
        await actionHandleMinFeeEst({ minFeePTokenEst });
      }
    }
  };

export const actionHandleMinFeeEst =
  async ({ minFeePTokenEst }) => {
    const state = getStore().getState();
    const parentSelectedPrivacy =
      selectedPrivacySelector(state);
    const childSelectedPrivacy =
      childSelectedPrivacySelector(state);
    const selectedPrivacy =
      childSelectedPrivacy && childSelectedPrivacy?.networkId !== 'INCOGNITO'
        ? childSelectedPrivacy
        : parentSelectedPrivacy;
    const estimateFee = estimateFeeSelector(state);
    const { rate } = estimateFee;
    const { userFees, isUnShield } = feeDataSelector(state);
    const isFreeFeePToken = !userFees?.data?.TokenFees;
    const isFreeFeePrivacy = !userFees?.data?.PrivacyFees;
    const isFreeFee = isFreeFeePToken && isFreeFeePrivacy;
    const minFeePToken = floor(minFeePTokenEst * rate);
    const minFeePTokenText = formatUtil.toFixed(
      toHumanAmount(minFeePToken, parentSelectedPrivacy?.pDecimals),
      parentSelectedPrivacy?.pDecimals,
    );
    let task = [
      actionFetchedMinPTokenFee({
        minFeePToken,
        minFeePTokenText,
      }),
      actionAddFeeType({
        tokenId: selectedPrivacy?.tokenId,
        symbol: selectedPrivacy?.externalSymbol || selectedPrivacy?.symbol,
      })
    ];
    await new Promise.all(task);
    if (isUnShield && !!userFees?.isFetched) {
      if (isFreeFee) {
        return;
      }
      if (isFreeFeePToken) {
        return await actionRemoveFeeType({ tokenId: selectedPrivacy?.tokenId });
      }
    }
  };

export const actionHandleFeeEst =
  async ({ feeEst }) => {
    const store = getStore();
    let feePrv, feePrvText, totalFeePrv, totalFeePrvText, userFeePrv;
    let totalFeePToken, totalFeePTokenText, userFeePToken;
    let totalFees;
    const state = getStore().getState();
    const {
      rate,
      fast2x,
      userFees,
      isUsedPRVFee,
      isUnShield,
      feePDecimals,
      hasMultiLevel,
    } = feeDataSelector(state);
    const { isFetched } = userFees;
    try {
      feePrv = floor(feeEst * rate);
      feePrvText = formatUtil.toFixed(
        toHumanAmount(feePrv, CONSTANT_COMMONS.PRV.pDecimals),
        CONSTANT_COMMONS.PRV.pDecimals,
      );
      totalFeePrv = feePrv;
      totalFeePrvText = feePrvText;
      if (isUnShield && isFetched) {
        const { totalFee, totalFeeText, userFee } = getTotalFee({
          fast2x,
          userFeesData: userFees?.data,
          feeEst: feePrv,
          rate,
          pDecimals: feePDecimals,
          isUsedPRVFee,
          hasMultiLevel,
          isUnShield,
        });
        totalFees = totalFee;
        if (isUsedPRVFee) {
          totalFeePrv = totalFee;
          totalFeePrvText = totalFeeText;
          userFeePrv = userFee;
        } else {
          totalFeePToken = totalFee;
          totalFeePTokenText = totalFeeText;
          userFeePToken = userFee;
        }
      }
    } catch (error) {
      throw error;
    } finally {
      await actionFetchedFee({
        feePrv,
        feePrvText,
        minFeePrv: feePrv,
        minFeePrvText: feePrvText,
        totalFeePrv,
        totalFeePrvText,
        userFeePrv,
        totalFeePToken,
        totalFeePTokenText,
        userFeePToken,
        totalFees,
      });
      await new Promise.all([
        await store.dispatch(
          change(
            formName,
            'fee',
            isUsedPRVFee ? totalFeePrvText : totalFeePTokenText,
          ),
        ),
        await store.dispatch(focus(formName, 'fee')),
      ]);
    }
  };

export const actionHandleFeePTokenEst =
  async ({ feePTokenEst }) => {
    const store = getStore();
    let feePToken,
      feePTokenText,
      totalFeePToken,
      totalFeePTokenText,
      userFeePToken;
    const state = getStore().getState();
    const parentSelectedPrivacy =
      selectedPrivacySelector(state);
    const { rate, userFees, fast2x, isUseTokenFee, isUnShield, hasMultiLevel } =
      feeDataSelector(state);
    const { isFetched } = userFees;
    try {
      feePToken = floor(feePTokenEst * rate);
      feePTokenText = formatUtil.toFixed(
        toHumanAmount(feePToken, parentSelectedPrivacy?.pDecimals),
        parentSelectedPrivacy?.pDecimals,
      );
      totalFeePToken = feePToken;
      totalFeePTokenText = feePTokenText;
      if (isUnShield && isFetched) {
        const { totalFee, totalFeeText, userFee } = getTotalFee({
          fast2x,
          userFeesData: userFees?.data,
          feeEst: feePToken,
          rate,
          pDecimals: parentSelectedPrivacy?.pDecimals,
          isUsedPRVFee: false,
          hasMultiLevel,
        });
        totalFeePToken = totalFee;
        totalFeePTokenText = totalFeeText;
        userFeePToken = userFee;
      }
    } catch (error) {
      throw error;
    } finally {
      await actionFetchedPTokenFee({
        feePToken,
        feePTokenText,
        totalFeePToken,
        totalFeePTokenText,
        userFeePToken,
      }
      );
      if (isUseTokenFee) {
        await new Promise.all([
          await store.dispatch(change(formName, 'fee', totalFeePTokenText)),
          await store.dispatch(focus(formName, 'fee')),
        ]);
      }
    }
  };

export const actionRemoveFeeType = (payload) => estimateFeeRemoveFeeType(payload)

export const actionAddFeeType = (payload) => estimateFeeAddFeeType(payload)

export const actionChangeFeeType = (payload) => estimateFeeChangeFeeType(payload)

export const actionFetchedPTokenFee = (payload) => estimateFeeFetchedPTokenFee(payload)

export const actionFetchedMinPTokenFee = (payload) => estimateFeeFetchedMinPTokenFee(payload)

export const actionChangeFee = (payload) => estimateFeeChangeFee(payload)

export const actionFetchFeeByMax = async () => {
  const state = getStore().getState();
  const parentSelectedPrivacy = selectedPrivacySelector(state);
  const { isCurrentBalanceGreaterPerTx } = getPrivacyPRVInfo(state);

  const { isUseTokenFee, isFetched, totalFee, isFetching } =
    feeDataSelector(state);
  const { amount, isMainCrypto } = parentSelectedPrivacy;

  const feeEst = MAX_FEE_PER_TX;
  let feeBuffer = 0;
  if (isMainCrypto) {
    if (isCurrentBalanceGreaterPerTx) {
      // feeBuffer = minPRVNeeded + feeEst;
      feeBuffer = feeEst;
    }
  }

  let newAmount = 0;

  if (isMainCrypto) {
    newAmount = amount - feeBuffer;
  } else {
    newAmount = amount;
  }

  let _amount = Math.max(newAmount, 0);

  let maxAmount = floor(_amount, parentSelectedPrivacy.pDecimals);
  let maxAmountText = formatUtil.toFixed(
    toHumanAmount(maxAmount, parentSelectedPrivacy.pDecimals),
    parentSelectedPrivacy.pDecimals,
  );
  if (isFetching) {
    return;
  }
  try {
    if (isFetched) {
      const { maxAmountText: _maxAmountText } = getMaxAmount({
        selectedPrivacy: parentSelectedPrivacy,
        isUseTokenFee,
        totalFee,
      });
      maxAmountText = _maxAmountText;
    } else {
      await actionFetchingFee();
    }
  } catch (error) {
    console.log(error);
  } finally {
    if (!isFetched) {
      await actionHandleFeeEst({ feeEst });
    }
    // eslint-disable-next-line no-unsafe-finally
  }
  return maxAmountText;
};

export const actionFetchedValidAddr = (payload) => estimateFeeFetchedValidAddr(payload)

export const actionValAddr =
  async (address = '', childSelectedPrivacy = null) => {
    let isAddressValidated = true;
    let isValidETHAddress = true;
    const state = getStore().getState();
    const selectedPrivacy =
      childSelectedPrivacy && childSelectedPrivacy?.networkId !== 'INCOGNITO'
        ? childSelectedPrivacy
        : selectedPrivacySelector(state);
    const { isUnShield } = feeDataSelector(state);
    if (
      !isUnShield ||
      (childSelectedPrivacy === null && selectedPrivacy?.isMainCrypto)
    ) {
      return;
    }
    try {
      const _address = trim(address);
      if (_address) {
        const validAddr = await apiCheckValidAddress(
          _address,
          selectedPrivacy?.currencyType,
        );
        isAddressValidated = !!validAddr?.data?.Result;
        // const isAddressERC20Valid = walletValidator.validate(
        //   _address,
        //   CONSTANT_COMMONS.CRYPTO_SYMBOL.ETH,
        //   'both',
        // );
        // const isERC20 =
        //   selectedPrivacy?.isErc20Token ||
        //   selectedPrivacy?.externalSymbol === CONSTANT_COMMONS.CRYPTO_SYMBOL.ETH;
        //check is smart contract address
        // if (isERC20 && isAddressERC20Valid && !!_address) {
        //   const validETHAddr = await apiCheckIfValidAddressETH(_address);
        //   isValidETHAddress = !!validETHAddr?.data?.Result;
        // }
      }
    } catch (error) {
      throw error;
    } finally {
      actionFetchedValidAddr({
        isAddressValidated,
        isValidETHAddress,
        childSelectedPrivacy,
      });
    }
    return isAddressValidated;
  };

export const actionFetchedUserFees = (payload) => estimateFeeFetchedUserFees(payload)

export const actionFetchingUserFees = () => estimateFeeFetchingUserFees()

export const actionFetchFailUserFees = (payload) => estimateFeeFetchFailUserFees(payload)

export const actionResetFormSupportSendInChain = () => estimateFeeResetFormSupportSendInChain()

export const actionFetchUserFees = async (payload) => {
  let userFeesData;
  const state = getStore().getState();
  const {
    address: paymentAddress,
    memo,
    amount: requestedAmount,
    childSelectedPrivacy,
  } = payload;
  const parentTokenSelectedPrivacy =
    selectedPrivacySelector(state);

  const selectedPrivacy =
    childSelectedPrivacy && childSelectedPrivacy?.networkId !== 'INCOGNITO'
      ? childSelectedPrivacy
      : parentTokenSelectedPrivacy;
  const signPublicKeyEncode =
    signPublicKeyEncodeSelector(state);
  const {
    tokenId,
    contractId,
    currencyType,
    isErc20Token,
    externalSymbol,
    paymentAddress: walletAddress,
    isDecentralized,
    isBep20Token,
    isPolygonErc20Token,
    isFantomErc20Token,
    isAvaxErc20Token,
    isAuroraErc20Token,
    isNearToken,
    symbol,
  } = selectedPrivacy;
  const { isETH, isUsedPRVFee, userFees, isUnShield } = feeDataSelector(state);
  const originalAmount = convertUtils.toOriginalAmount(
    requestedAmount,
    parentTokenSelectedPrivacy.pDecimals,
  );
  userFeesData = { ...userFees?.data };
  let _error;
  if (!isUnShield) {
    return;
  }
  try {
    actionFetchingUserFees();
    if (isDecentralized) {
      const data = {
        requestedAmount,
        originalAmount,
        paymentAddress,
        walletAddress,
        tokenContractID:
          isETH ||
            currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.BSC_BNB
            ? ''
            : contractId,
        // tokenId: childSelectedPrivacy?.tokenId,
        tokenId: parentTokenSelectedPrivacy?.isPUnifiedToken
          ? parentTokenSelectedPrivacy?.tokenId
          : childSelectedPrivacy?.tokenId,
        burningTxId: '',
        currencyType: currencyType,
        isErc20Token: isErc20Token,
        isBep20Token: isBep20Token,
        isPolygonErc20Token: isPolygonErc20Token,
        isFantomErc20Token: isFantomErc20Token,
        isAvaxErc20Token: isAvaxErc20Token,
        isAuroraErc20Token: isAuroraErc20Token,
        isNearToken: isNearToken,
        externalSymbol: externalSymbol,
        isUsedPRVFee,
        signPublicKeyEncode,
        unifiedTokenId: parentTokenSelectedPrivacy?.isPUnifiedToken
          ? parentTokenSelectedPrivacy?.tokenId
          : '',
      };
      if (
        isNearToken ||
        currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.NEAR
      ) {
        userFeesData = await estimateUserFees(data);

        console.log(
          '[actionFetchUserFees][NEAR CASE] userFeesData ',
          userFeesData,
        );
      } else {
        // let userFeesData = await estimateUserFees(data);

        let userFeeDataNew: EstimateFeeEVMUnShieldResult =
          await estimateFeeDecentralized(data);

        // Map new data structure to old data structure
        userFeesData = {
          // ID: userFeeDataNew.ID || 12345,
          FeeAddress: userFeeDataNew.feeAddress || '',
          EstimateReceivedAmount: {
            ExpectedAmount: userFeeDataNew.expectedReceive || 0,
            Fee: userFeeDataNew.protocolFee || 0,
            BurntAmount: userFeeDataNew.burntAmount || 0,
          },
          FeeAddressShardID: userFeeDataNew.feeAddressShardID || 0,
        };

        // Add fields for userFeesData Object
        if (userFeeDataNew.tokenid !== PRVIDSTR) {
          userFeesData.TokenFees = {
            Level1: userFeeDataNew.feeAmount || 0,
          };
        } else {
          userFeesData.PrivacyFees = {
            Level1: userFeeDataNew.feeAmount || 0,
          };
        }
        // console.log('[actionFetchUserFees] userFeesData ', userFeesData);
      }
    } else {
      const payload = {
        originalAmount,
        requestedAmount,
        paymentAddress,
        walletAddress,
        tokenId: tokenId,
        currencyType: currencyType,
        memo,
        signPublicKeyEncode,
      };
      const _userFeesData = await genCentralizedWithdrawAddress(payload);
      userFeesData = {
        ..._userFeesData,
      };
    }
  } catch (error) {
    _error = error;
    throw error;
  } finally {
    if (_error && _error?.code === 'API_ERROR(-1027)') {
      await actionFetchFailUserFees(true);
      return;
    }
    if (!userFeesData.FeeAddress || _error) {
      await actionFetchFailUserFees();
      throw new Error('Please try again.');
    }
    let actived = PRVIDSTR;
    let feeTypes = [{ tokenId: PRVIDSTR, symbol: 'PRV' }];
    if (userFeesData.TokenFees) {
      feeTypes = [{ tokenId, symbol }];
      actived = tokenId;
    }
    await actionFetchedUserFees({
      userFeesData,
      feeTypes,
      actived,
    });
  }
};

export const actionToggleFastFee = (payload) => estimateFeeToggleFastFee(payload)



export const actionFetchingVaultNetwork = () => estimateFeeFetchingValidVaultNetworks()

export const actionFetchedVaultNetwork = (payload) => estimateFeeFetchedValidVaultNetworks(payload)

export const actionFailedVaultNetwork = () => estimateFeeFetchFailValidVaultNetworks()

export const actionFetchVaultNetworks =
  async (amount) => {
    try {
      const store = getStore();
      actionFetchingVaultNetwork();
      const state = getStore().getState();
      const selectedPrivacy = selectedPrivacySelector(state);

      const currencyType = formValueSelector('formSend')(state, 'currencyType');
      const originalAmount = convertUtils.toOriginalAmount(
        amount,
        selectedPrivacy?.pDecimals,
      );

      if (!amount || !Number(amount)) {
        actionFetchedVaultNetwork({
          tokenIDs: []
        });
        return;
      }

      const tokenID = selectedPrivacy?.tokenId;

      const tokenIDs = await getAvailableUnshieldNetworks({
        amount: originalAmount,
        unshieldTokenId: tokenID,
      });

      const tokenIDsList = [...tokenIDs, tokenID];

      actionFetchedVaultNetwork({
        tokenIDs: tokenIDsList
      });

      if (currencyType !== undefined) {
        const currentNetworkTokenID = selectedPrivacy.currencyType === currencyType ?
          selectedPrivacy.tokenId :
          (selectedPrivacy?.listUnifiedToken || [])
            .find(token => token.currencyType === currencyType).tokenId;
        const isValid = tokenIDsList.some(tokenID => tokenID === currentNetworkTokenID);
        if (!isValid) {
          store.dispatch(change('formSend', 'currencyType', undefined));
          clearChildSelectedPrivacy()
        }
      }
    } catch (error) {
      actionFailedVaultNetwork();
    }
  };