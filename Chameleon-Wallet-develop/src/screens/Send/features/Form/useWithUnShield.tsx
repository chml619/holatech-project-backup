import accountService from '@services/wallet/accountService';
import { CONSTANT_COMMONS, CONSTANT_KEYS, MESSAGES, CONSTANT_CONFIGS } from '@src/constants';
import {
  updatePTokenFee,
  withdraw,
  submitUnShieldTx,
} from '@src/services/api/withdraw';
import format from '@src/utils/format';
import {
  ACCOUNT_CONSTANT,
  BurningFantomRequestMeta,
  BurningAvaxRequestMeta,
  BurningAuroraRequestMeta,
  BurningPBSCRequestMeta,
  BurningPLGRequestMeta,
  BurningPRVBEP20RequestMeta,
  BurningPRVERC20RequestMeta_V2,
  BurningRequestMeta,
  BurningNearRequestMeta,
  PrivacyVersion,
} from 'chameleon-chain-web-js/build/wallet';
import { floor, toString } from 'lodash';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { reset } from 'redux-form';
import { selectedPrivacy } from '@src/store/selectedPrivacy/selectors';
import { childSelectedPrivacy } from '@src/store/childSelectedPrivacy/selectors';
import { defaultAccountSelector, signPublicKeyEncodeSelector } from '@src/store/account/selectors';
import { walletSelector } from '@src/store/wallet/selectors';
import { delay } from '@src/utils';
import { actionAddStorageDataCentralized, actionAddStorageDataDecentralized, actionRemoveStorageDataCentralized, actionRemoveStorageDataDecentralized } from '@src/store/unShield/functions';
import ToastService from '@src/services/ToastService';
import { feeDataSelector } from '@src/store/estimateFee/selectors';
import { navigateToReceipt } from '@src/router/NavigationServices';
import { toNumber } from '@src/utils/common';
import { convertUtils } from '@src/utils/convert';
import { formName } from './Form.utils';

interface TokenInfo {
  isErc20Token?: boolean;
  isETH?: boolean;
  currencyType?: number;
  isBep2Token?: boolean;
  isBSC?: boolean;
  isPolygonErc20Token?: boolean;
  isMATIC?: boolean;
  isFantomErc20Token?: boolean;
  isFTM?: boolean;
  isAvaxErc20Token?: boolean;
  isAVAX?: boolean;
  isAuroraErc20Token?: boolean;
  isAURORA_ETH?: boolean;
  isNearToken?: boolean;
  isNEAR?: boolean;
}

export const getTxOutChainLinkByTokenInfo = (tokenInfo: TokenInfo): string => {
  if (
    tokenInfo?.isErc20Token ||
    tokenInfo?.isETH ||
    tokenInfo?.currencyType ===
    CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.ERC20
  ) {
    return `${CONSTANT_CONFIGS.ETHERSCAN_URL}/transaction/`;
  }
  if (
    tokenInfo?.isBep2Token ||
    tokenInfo?.isBSC ||
    tokenInfo?.currencyType ===
    CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.BSC_BEP20
  ) {
    return `${CONSTANT_CONFIGS.BSCSCAN_URL}/transaction/`;
  }
  if (tokenInfo?.isPolygonErc20Token || tokenInfo?.isMATIC) {
    return `${CONSTANT_CONFIGS.POLYGONSCAN_URL}/transaction/`;
  }
  if (tokenInfo?.isFantomErc20Token || tokenInfo?.isFTM) {
    return `${CONSTANT_CONFIGS.FANTOMSCAN_URL}/transaction/`;
  }
  if (tokenInfo?.isAvaxErc20Token || tokenInfo?.isAVAX) {
    return `${CONSTANT_CONFIGS.AVAXSCAN_URL}/transaction/`;
  }
  if (tokenInfo?.isAuroraErc20Token || tokenInfo?.isAURORA_ETH) {
    return `${CONSTANT_CONFIGS.AURORASCAN_URL}/transaction/`;
  }
  if (tokenInfo?.isNearToken || tokenInfo?.isNEAR) {
    return `${CONSTANT_CONFIGS.NEARSCAN_URL}/transaction/`;
  }
  return '';
};

interface UseWithUnShieldProps {
  setErrorMessage: (errorMessage: string) => void;
  isUnshieldPegPRV: boolean;
  isUnshieldPUnifiedToken: boolean;
}

export const useWithUnShield = (props: UseWithUnShieldProps) => {
  const { isUnshieldPegPRV, isUnshieldPUnifiedToken, setErrorMessage } = props;
  const {
    isETH,
    fee,
    isUsedPRVFee,
    rate,
    feePDecimals,
    feeUnit,
    userFees,
    userFee,
    fast2x,
    totalFeeText,
    isUnShield,
    isUseTokenFee,
    totalFees,
  } = useSelector(feeDataSelector);
  // const dev = useSelector(devSelector);
  const _selectedPrivacy = useSelector(selectedPrivacy);
  const _childSelectedPrivacy = useSelector(
    childSelectedPrivacy,
  );

  const signPublicKeyEncode = useSelector(
    signPublicKeyEncodeSelector,
  );
  const {
    tokenId,
    contractId,
    currencyType,
    isErc20Token,
    isBep20Token,
    isPolygonErc20Token,
    isFantomErc20Token,
    isAvaxErc20Token,
    isAuroraErc20Token,
    isNearToken,
    externalSymbol,
    paymentAddress: walletAddress,
    isDecentralized,
  } = _childSelectedPrivacy && _childSelectedPrivacy?.networkId !== 'CHAMELEON'
      ? _childSelectedPrivacy
      : _selectedPrivacy;
  const keySave = isDecentralized
    ? CONSTANT_KEYS.UNSHIELD_DATA_DECENTRALIZED
    : CONSTANT_KEYS.UNSHIELD_DATA_CENTRALIZED;
  const [state, setState] = React.useState({
    textLoadingTx: '',
  });
  const toggleDecentralized =
    isUnShield &&
    !!isDecentralized &&
    // !!dev[CONSTANT_KEYS.DEV_TEST_MODE_DECENTRALIZED] && //TODO: WIP
    (!!global.isDEV || __DEV__);
  const toggleCentralized =
    isUnShield &&
    !isDecentralized &&
    // !!dev[CONSTANT_KEYS.DEV_TEST_MODE_CENTRALIZED] && //TODO: WIP
    (!!global.isDEV || __DEV__);
  const { textLoadingTx } = state;
  const { data: userFeesData } = userFees;
  const info = toString(userFeesData?.ID) || '';
  const dispatch = useDispatch();
  const account = useSelector(defaultAccountSelector);
  const wallet = useSelector(walletSelector);
  const handleBurningToken = async (payload = {}, txHashHandler: any, txHandler: any) => {
    try {
      const {
        originalAmount,
        feeForBurn,
        paymentAddress,
        isBSC,
        isPolygon,
        isFantom,
        isAvax,
        isAurora,
        isNear,
      } = payload as any;
      const { FeeAddress: masterAddress } = userFeesData;

      // set default BurningRequestMeta
      let burningRequestMeta = BurningRequestMeta;

      if (isBSC) burningRequestMeta = BurningPBSCRequestMeta;
      if (isPolygon) burningRequestMeta = BurningPLGRequestMeta;
      if (isFantom) burningRequestMeta = BurningFantomRequestMeta;
      if (isAvax) burningRequestMeta = BurningAvaxRequestMeta;
      if (isAurora) burningRequestMeta = BurningAuroraRequestMeta;
      if (isNear) burningRequestMeta = BurningNearRequestMeta;

      /**--> Get payment info <--*/
      const paymentInfo = [
        {
          paymentAddress: masterAddress,
          amount: userFee,
        },
      ];
      let prvPayments = [];
      let tokenPayments = [];
      if (isUseTokenFee) {
        tokenPayments = paymentInfo;
      } else {
        prvPayments = paymentInfo;
      }
      /**---------------------------*/

      const res = await accountService.createBurningRequest({
        wallet,
        account,
        fee: feeForBurn,
        tokenId,
        burnAmount: String(originalAmount),
        prvPayments,
        tokenPayments,
        info,
        remoteAddress: paymentAddress,
        txHashHandler,
        txHandler,
        burningType: burningRequestMeta,
        version: PrivacyVersion.ver2,
      });
      if (res.txId) {
        return { ...res, burningTxId: res?.txId };
      } else {
        throw new Error('Burned token, but doesnt have txID, please check it');
      }
    } catch (e) {
      throw e;
    }
  };

  const handleBurningPegPRV = async (
    payload = {},
    txHashHandler,
    txHandler,
  ) => {
    try {
      const { originalAmount, feeForBurn, paymentAddress, isBSC } = payload;
      const { FeeAddress: masterAddress } = userFeesData;
      const res = await accountService.createBurningPegPRVRequest({
        wallet,
        account,
        fee: feeForBurn,
        tokenId,
        burnAmount: originalAmount,
        prvPayments: [
          {
            paymentAddress: masterAddress,
            amount: String(userFee),
          },
        ],
        info,
        remoteAddress: paymentAddress,
        txHashHandler,
        txHandler,
        burningType: isBSC
          ? BurningPRVBEP20RequestMeta
          : BurningPRVERC20RequestMeta_V2,
        version: PrivacyVersion.ver2,
      });
      if (res.txId) {
        return { ...res, burningTxId: res?.txId };
      } else {
        throw new Error('Burned token, but doesnt have txID, please check it ');
      }
    } catch (e) {
      throw e;
    }
  };

  const handleBurningUnifiedToken = async (
    payload = {},
    txHashHandler,
    txHandler,
  ) => {
    try {
      const { feeForBurn, paymentAddress } = payload;
      const { FeeAddress: masterAddress } = userFeesData;

      const burningAmount = userFeesData?.EstimateReceivedAmount?.BurntAmount;
      const expectedAmount =
        userFeesData?.EstimateReceivedAmount?.ExpectedAmount;

      if (!userFeesData?.EstimateReceivedAmount || !burningAmount) {
        throw new Error('Please try again');
      }

      const burningInfos = [
        {
          incTokenID: _childSelectedPrivacy?.tokenId,
          burningAmount: burningAmount,
          expectedAmount: expectedAmount,
          remoteAddress: paymentAddress,
        },
      ];

      /**--> Get payment info <--*/
      const paymentInfo = [
        {
          paymentAddress: masterAddress,
          amount: userFee,
        },
      ];
      let tokenPayments = [];
      let prvPayments = [];
      if (isUseTokenFee) {
        tokenPayments = paymentInfo;
      } else {
        prvPayments = paymentInfo;
      }
      /**---------------------------*/

      const res = await accountService.createBurningRequestForUnifiedToken({
        wallet,
        account,
        fee: feeForBurn,
        tokenId: _selectedPrivacy?.tokenId,
        prvPayments,
        tokenPayments,
        info,
        txHashHandler,
        burningInfos,
        version: PrivacyVersion.ver2,
        txHandler,
      });
      if (res.txId) {
        return { ...res, burningTxId: res?.txId };
      } else {
        throw new Error('Burned token, but doesnt have txID, please check it');
      }
    } catch (e) {
      throw e;
    }
  };

  const handleDecentralizedWithdraw = async (payload) => {
    try {
      const { amount, originalAmount, paymentAddress, isNear } = payload;
      const amountToNumber = toNumber(amount, true);
      const requestedAmount = format.toFixed(
        amountToNumber,
        _selectedPrivacy?.pDecimals,
      );
      let data = {
        requestedAmount,
        originalAmount,
        paymentAddress,
        walletAddress,
        tokenContractID:
          isETH ||
            currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.BSC_BNB
            ? ''
            : contractId,
        tokenId,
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
        userFeesData,
        fast2x,
        totalFees
      };

      if (isNear) {
        if (!userFeesData?.ID) throw new Error('Missing id withdraw session');
      } else if (!userFeesData?.FeeAddressShardID) {
        throw new Error('Missing FeeAddressShardID');
      }

      let _tx;
      const txHashHandler = async ({ txId }) => {
        _tx = { ...data, burningTxId: txId };
        if (isNear) {
          // (Old Unshield flow)
          actionAddStorageDataDecentralized({
            keySave,
            tx: _tx,
          });
        }
      };

      const txHandler = async (dataCallback) => {
        // (New Unshield flow)
        const { rawTx = '', txId = '' } = dataCallback;
        const OTA = await accountService.getOTAReceive({
          wallet,
          account,
          senderShardID: userFeesData?.FeeAddressShardID || 0,
        });
        // console.log('[txHandler] OTA =>  ', OTA);
        await submitUnShieldTx({ rawTx, txId, feeRefundOTA: OTA });

        let dataSaveLocal = {
          requestedAmount: data.requestedAmount,
          originalAmount: data.originalAmount,
          paymentAddress: data.paymentAddress,
          tokenContractID: data.tokenContractID,
          tokenId: data.tokenId,
          burningTxId: data.burningTxId,
          isUsedPRVFee: data.isUsedPRVFee,
          userFeesData: data.userFeesData,
          totalFees: data.totalFees,
          txHash: txId,
          outChainLink: getTxOutChainLinkByTokenInfo(_childSelectedPrivacy)
        };
        // console.log('DATA Tx Burn Save Local: ', dataSaveLocal);
        //Save Tx data to Local Storage
        const tx = { ...dataSaveLocal };
        await accountService.saveTxUnShieldEVMStorage({ wallet, account, tx });
      };

      let tx;
      if (isUnshieldPegPRV) {
        tx = await handleBurningPegPRV(payload, txHashHandler, txHandler);
      } else if (isUnshieldPUnifiedToken) {
        tx = await handleBurningUnifiedToken(payload, txHashHandler, txHandler);
      } else {
        if (isNear) {
          tx = await handleBurningToken(payload, txHashHandler);
        } else {
          tx = await handleBurningToken(payload, txHashHandler, txHandler);
        }
      }

      if (toggleDecentralized) {
        setState({
          ...state,
          textLoadingTx: 'Tx burn saved. You have 15 seconds',
        });
        await delay(15);
      } else {


        //Token Near is Decentralized but not belong to EVM yet!!!
        if (isNear) {

          // (Old Unshield flow)
          await withdraw({ ..._tx, signPublicKeyEncode });
        }

        actionRemoveStorageDataDecentralized({
          keySave,
          burningTxId: _tx.burningTxId,
        });
      }
      return tx;
    } catch (e) {
      throw e;
    }
  };

  const handleCentralizedWithdraw = async (payload) => {
    try {
      const { isUsedPRVFee, originalFee } = payload;
      const { Address: tempAddress } = userFeesData;
      let txUpdatePTokenFee;
      const txHashHandler = async ({ txId }) => {
        txUpdatePTokenFee = {
          fee: originalFee,
          paymentAddress: tempAddress,
          userFeesData,
          isUsedPRVFee,
          fast2x,
          txId,
        };
        actionAddStorageDataCentralized({
          keySave,
          tx: txUpdatePTokenFee,
        }
        );
      };
      const tx = await handleSendToken(
        { ...payload, tempAddress },
        txHashHandler,
      );
      if (tx) {
        if (toggleCentralized) {
          await setState({
            ...state,
            textLoadingTx: 'Tx saved. You have 15 seconds',
          });
          await delay(15);
        } else {
          await updatePTokenFee({ ...txUpdatePTokenFee, signPublicKeyEncode });
          actionRemoveStorageDataCentralized({
            keySave,
            txId: txUpdatePTokenFee?.txId,
          })
        }
      }
      return tx;
    } catch (e) {
      throw e;
    }
  };

  const handleSendToken = async (payload = {}, txHashHandler) => {
    try {
      const { tempAddress, originalAmount, originalFee } = payload;
      if (!tempAddress) {
        throw Error('Can not create a temp address');
      }
      const { FeeAddress: masterAddress } = userFeesData;

      /**--> Get payment info <--*/
      const paymentInfo = [
        {
          PaymentAddress: masterAddress,
          Amount: String(userFee),
        },
      ];

      let prvPayments = [
        {
          PaymentAddress: tempAddress,
          Amount: String(originalFee),
        },
      ];

      let tokenPayments = [
        {
          PaymentAddress: tempAddress,
          Amount: String(originalAmount),
        },
      ];

      if (isUseTokenFee) {
        tokenPayments = [...tokenPayments, ...paymentInfo];
      } else {
        prvPayments = [...prvPayments, ...paymentInfo];
      }
      /**---------------------------*/
      const res = await accountService.createAndSendPrivacyToken({
        wallet,
        account,
        fee: originalFee,
        tokenPayments,
        prvPayments,
        txType: ACCOUNT_CONSTANT.TX_TYPE.SEND,
        tokenID: _selectedPrivacy?.tokenId,
        txHashHandler,
        version: PrivacyVersion.ver2,
      });

      if (res.txId) {
        return res;
      } else {
        throw new Error('Sent tx, but doesn\'t have txID, please check it');
      }
    } catch (error) {
      throw error;
    }
  };

  const handleUnShieldCrypto = async (values) => {
    try {
      const { amount, toAddress, memo } = values;
      const amountToNumber = toNumber(amount, true);
      const originalAmount = convertUtils.toOriginalAmount(
        amountToNumber,
        _selectedPrivacy?.pDecimals,
        false,
      );
      const _originalAmount = floor(originalAmount);
      const originalFee = floor(fee / rate);
      const _fee = format.amountFull(originalFee * rate, feePDecimals);
      const feeForBurn = originalFee;
      const payload = {
        amount,
        originalAmount: _originalAmount,
        paymentAddress: toAddress,
        isUsedPRVFee,
        originalFee,
        memo,
        feeForBurn,
        feeForBurnText: _fee,
        fee: _fee,
        isBSC:
          isBep20Token ||
          currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.BSC_BNB,
        isPolygon:
          isPolygonErc20Token ||
          currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.MATIC,
        isFantom:
          isFantomErc20Token ||
          currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.FTM,
        isAvax:
          isAvaxErc20Token ||
          currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.AVAX,
        isAurora:
          isAuroraErc20Token ||
          currencyType ===
          CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.AURORA_ETH,
        isNear:
          isNearToken ||
          currencyType === CONSTANT_COMMONS.PRIVATE_TOKEN_CURRENCY_TYPE.NEAR,
      };
      let res;
      if (isDecentralized) {
        res = await handleDecentralizedWithdraw(payload);
      } else {
        res = await handleCentralizedWithdraw(payload);
      }
      if (res) {
        const params = {
          ...res,
          originalAmount: _originalAmount,
          fee: totalFeeText,
          feeUnit,
          title: 'Sent.',
          toAddress,
          pDecimals: _selectedPrivacy?.pDecimals,
          tokenSymbol: externalSymbol || res?.tokenSymbol,
          keySaveAddressBook: CONSTANT_KEYS.REDUX_STATE_RECEIVERS_OUT_NETWORK,
        };
        setTimeout(() => {
          navigateToReceipt({ params })
        }, 1000);
        await dispatch(reset(formName));
      }
    } catch (e) {
      // console.log('EEEE ', { e });
      if (e.message === MESSAGES.NOT_ENOUGH_NETWORK_FEE) {
        ToastService.showError(`${e?.message as string}`)
      } else {

        if (typeof e === 'string') {
          setErrorMessage(e);
        }
        if (typeof e === 'object') {
          const jsonObj = JSON.stringify(e);
          const info = e.code || e.name;
          const message = e.detail || e.message;
          const errorMessage = `[${info}]: ${message}`;
          // console.log(jsonObj);
          if (jsonObj.includes('-3001') || jsonObj.includes('UTXO')) {
            setErrorMessage(MESSAGES.MAXIMUM_UTXO_ERROR);
          } else {
            setErrorMessage(errorMessage);
          }
        }
      }
    }
  };

  return {
    ...props,
    handleUnShieldCrypto,
    textLoadingTx,
  }
};
