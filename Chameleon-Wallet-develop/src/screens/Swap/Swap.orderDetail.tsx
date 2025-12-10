import BtnCopy from '@src/components/Button/BtnCopy';
import { RefreshControl } from '@src/components/core';
import { ScrollViewBorder } from '@src/components/core/ScrollView';
import { View2 } from '@src/components/core/View';
import Header from '@src/components/Header/Header';
import { Row } from '@src/components/Row';
import { CONSTANT_CONFIGS } from '@src/constants';
import ClipboardService from '@src/services/ClipboardService';
import { ExHandler } from '@src/services/exception';
import LinkingService from '@src/services/linking';
import { actionFetchDataOrderDetail } from '@src/store/pdexV3/swap/functions';
import { orderDetailSelector } from '@src/store/pdexV3/swap/selectors';
import { EXCHANGE_SUPPORTED } from 'chameleon-chain-web-js/build/wallet';
import React from 'react';
import { StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import TradeOrderDetail, {
  styled as orderDetailStyled,
  OrderDetailValue,
} from '../TradePDexV3/Trade.orderDetail';

const styled = StyleSheet.create({
  container: { flex: 1 },
  scrollview: { flex: 1, paddingTop: 32 },
});

const SwapOrderDetail = () => {
  const { fetching: refreshing, order } = useSelector(orderDetailSelector);
  const onRefresh = async () => {
    actionFetchDataOrderDetail()
  };

  const getTradingTimeEstimation = () => {
    let tradingTimeEstimation;
    if (order?.exchange === EXCHANGE_SUPPORTED.incognito) {
      tradingTimeEstimation = '3 mins';
    }
    if (order?.exchange === EXCHANGE_SUPPORTED.pancake) {
      tradingTimeEstimation = '5 mins';
    }
    if (
      order?.exchange === EXCHANGE_SUPPORTED.uni ||
      order?.exchange === EXCHANGE_SUPPORTED.curve
    ) {
      tradingTimeEstimation = '10 mins';
    }
    return tradingTimeEstimation;
  };

  const factories = React.useMemo(() => {
    if (!order) {
      return [];
    }
    let ft = [];
    ft = ft.concat([
      {
        label: 'Request Tx',
        value: `${order?.requestBurnTxInc}`,
        copiable: true,
        openUrl: true,
        handleOpenUrl: () =>
          LinkingService.openUrlInSide(
            `${CONSTANT_CONFIGS.EXPLORER_CONSTANT_CHAIN_URL}/tx/${order?.requestBurnTxInc}`,
          ),
      },
      {
        label: 'PApp Tx',
        value: `${order?.pAppTxID}`,
        copiable: true,
        openUrl: true,
        handleOpenUrl: () =>
          LinkingService.openUrlInSide(
            `${CONSTANT_CONFIGS.EXPLORER_CONSTANT_CHAIN_URL}/tx/${order?.pAppTxID}`,
          ),
      },
      {
        label: 'PDex Tx',
        value: `${order?.pDexTxID}`,
        copiable: true,
        openUrl: true,
        handleOpenUrl: () =>
          LinkingService.openUrlInSide(
            `${CONSTANT_CONFIGS.EXPLORER_CONSTANT_CHAIN_URL}/tx/${order?.pDexTxID}`,
          ),
      },
      {
        label: 'Time',
        value: order?.timeStr,
      },
      {
        label: 'Sell',
        value: `${order?.sellStr} (${order?.sellTokenNetwork})`,
      },
      {
        label: 'Buy',
        value: `${order?.buyStr} (${order?.buyTokenNetwork})`,
      },
      {
        label: 'Status',
        value: order?.statusStr,
        valueStyle: { color: order.statusColor }
      },
      {
        label: 'Rate',
        value: order?.rateStr,
      },
      {
        label: 'Refund Tx',
        value: `${order?.refundTxID}`,
        copiable: true,
        openUrl: true,
        handleOpenUrl: () =>
          LinkingService.openUrlInSide(
            `${CONSTANT_CONFIGS.EXPLORER_CONSTANT_CHAIN_URL}/tx/${order?.refundTxID}`,
          ),
      },
      {
        label: 'Refund Amount',
        value: `${order?.refundAmountStr}`,
      },
      {
        label: 'Response Tx',
        value: `${order?.responseTx}`,
        copiable: true,
        openUrl: true,
        handleOpenUrl: () =>
          LinkingService.openUrlInSide(
            `${CONSTANT_CONFIGS.EXPLORER_CONSTANT_CHAIN_URL}/tx/${order?.responseTx}`,
          ),
      },
    ]);
    if (order?.respondTxs?.length > 0) {
      ft.push({
        label: 'Response Tx',
        customValue: (
          <Row
            style={{
              ...orderDetailStyled.rowValue,
              marginLeft: 0,
              flexDirection: 'column',
            }}
          >
            {order?.respondTxs.map((responseTx) => (
              <OrderDetailValue
                copiable
                openUrl
                handleOpenUrl={() =>
                  LinkingService.openUrlInSide(
                    `${CONSTANT_CONFIGS.EXPLORER_CONSTANT_CHAIN_URL}/tx/${responseTx}`,
                  )
                }
                value={`#${responseTx}`}
              />
            ))}
          </Row>
        ),
        hookStyled: {
          alignItems: 'flex-start',
        },
        value: order?.respondTxs.map((responseTx) => `\n${responseTx}`).join(),
      });
    }
    ft = ft.concat([
      {
        label: 'Exchange',
        value: order?.exchange,
      },
      {
        label: 'Outchain Tx',
        value: order?.outchainTx,
        customValue: (
          <Row
            style={{
              ...orderDetailStyled.rowValue,
              marginLeft: 0,
              flexDirection: 'column',
            }}
          >
            <OrderDetailValue
              copiable
              openUrl
              handleOpenUrl={() =>
                LinkingService.openUrlInSide(
                  `${order.exchangeScan}/tx/${order?.outchainTx}`,
                )
              }
              value={`#${order?.outchainTx}`}
            />
          </Row>
        )
      },
      // {
      //   label: 'Outchain Status',
      //   value: order?.outchainTxStatusStr,
      // },
      {
        label: 'Exchange Status',
        value: order?.swapExchangeStatusStr,
      },
      {
        label: 'Redeposit Tx',
        value: order?.redepositTxInc,
        customValue: (
          <Row
            style={{
              ...orderDetailStyled.rowValue,
              marginLeft: 0,
              flexDirection: 'column',
            }}
          >
            <OrderDetailValue
              copiable
              openUrl
              handleOpenUrl={() =>
                LinkingService.openUrlInSide(
                  `${CONSTANT_CONFIGS.EXPLORER_CONSTANT_CHAIN_URL}/tx/${order?.redepositTxInc}`,
                )
              }
              value={`#${order?.redepositTxInc}`}
            />
          </Row>
        )
      },
      {
        label: 'Redeposit Status',
        value: order?.redepositStatusStr,
      },
    ]);
    if (order?.status === 'Pending') {
      ft.push({
        label: 'Estimation time',
        value: getTradingTimeEstimation(),
      });
    }
    return ft.filter(
      (ftItem) => !!ftItem && (!!ftItem?.value || !!ftItem?.customValue),
    );
  }, [order]);
  const handleCopy = () => {
    try {
      const data = factories
        .map(({ label, value }) => `${label}: ${value}`)
        .join('\n');
      ClipboardService.set(data, { copiedMessage: 'Copied', errorMessage: '' });
    } catch (error) {
      new ExHandler(error).showErrorToast();
    }
  };
  
  React.useEffect(() => {
    actionFetchDataOrderDetail()
  }, []);
  
  return (
    <View2 style={styled.container}>
      <Header
        title="Swap details"
        rightHeader={<BtnCopy onPress={handleCopy} isHeader />}
      />
      <ScrollViewBorder
        style={styled.scrollview}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {factories.length > 0 &&
          factories?.map((item) => (
            <TradeOrderDetail key={item?.label} {...item} />
        ))}
      </ScrollViewBorder>
    </View2>
  );
};

export default React.memo(SwapOrderDetail)
