import {Text, TouchableOpacity} from '@components/core';
import {ArrowDown, EmptyBookIcon} from '@components/Icons';
import ModalBottomSheet from '@components/Modal/features/ModalBottomSheet';
import Header from '@src/components/Header/Header';
import {Row} from '@src/components/Row';
import {Icon} from '@src/components/Token/Token.shared';
import {navigateToStakingHistoryDetail} from '@src/router/NavigationServices';
import {actionToggleModal} from '@src/store/modal/functions';
import {STAKING_MESSAGES} from '@src/store/pdexV3/staking/constants';
import {actionFetchHistories} from '@src/store/pdexV3/staking/functions';
import stakingSelectors from '@src/store/pdexV3/staking/selectors';
import React, {memo} from 'react';
import {FlatList, View} from 'react-native';
import {useSelector} from 'react-redux';
import {styled as mainStyle} from '../PDexV3.styled';
import {HeaderRow, OneRowCoin} from './Staking.item';
import {
  historyStyle as historyStyled,
  itemStyle as itemStyled,
} from './Staking.styled';

const HistoryItem = React.memo(({item, head, onNavigation}) => {
  const renderModelCell = data => (
    <OneRowCoin token={data.token} valueText={data.amountStr} />
  );

  const onShowReward = () => {
    if (!item.showRewardList) return;
    actionToggleModal({
      data: (
        <ModalBottomSheet
          title="Rewards"
          headerView={<HeaderRow array={['Name', 'Amount']} />}
          contentView={
            <View style={{marginTop: 24}}>
              {item.rewards.map(renderModelCell)}
            </View>
          }
        />
      ),
      visible: true,
      shouldCloseModalWhenTapOverlay: true,
    });
  };

  const renderStatus = () => {
    let COMP = (
      <Row centerVertical style={itemStyled.subRow} spaceBetween>
        <Text style={itemStyled.subTitle}>{item.typeStr}</Text>
        <Text style={[itemStyled.subTitle, {color: item.statusColor}]}>
          {item.statusStr}
        </Text>
      </Row>
    );
    if (item.showRewardList) {
      COMP = (
        <Row centerVertical style={itemStyled.subRow} spaceBetween>
          <Text style={itemStyled.subTitle}>{item.typeStr}</Text>
          <TouchableOpacity onPress={onShowReward}>
            <Row centerVertical>
              <Text style={[itemStyled.subTitle, {color: item.statusColor}]}>
                {item.statusStr}
              </Text>
              <View style={{marginLeft: 10}}>
                <ArrowDown />
              </View>
            </Row>
          </TouchableOpacity>
        </Row>
      );
    }
    return COMP;
  };

  return (
    <TouchableOpacity
      key={item.id}
      style={[head && historyStyled.historyTitle]}
      onPress={() => onNavigation(item)}>
      <Row spaceBetween centerVertical>
        <Row centerVertical>
          <Icon iconUrl={item.token.iconUrl} style={itemStyled.image} />
          <Text style={[itemStyled.title, {marginLeft: 12}]}>
            {item.token.symbol}
          </Text>
        </Row>
        {!item.showRewardList && (
          <Text style={itemStyled.title}>{item.amountStr}</Text>
        )}
      </Row>
      {renderStatus()}
    </TouchableOpacity>
  );
});

const StakingHistories = () => {
  const histories = useSelector(
    stakingSelectors.stakingHistoriesMapperSelector,
  );
  const {isFetching} = useSelector(stakingSelectors.stakingHistoriesStatus);
  const navigateHistoryDetail = data => navigateToStakingHistoryDetail({data});
  const renderHistoryItem = data => (
    <HistoryItem
      item={data.item}
      head={data.index === 0}
      onNavigation={navigateHistoryDetail}
    />
  );
  const renderContent = () => {
    return (
      <FlatList
        data={histories}
        refreshing={isFetching}
        onRefresh={() => {
          if (typeof onFetchHistories === 'function') {
            onFetchHistories();
          }
        }}
        renderItem={renderHistoryItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{flexGrow: 1}}
        ListEmptyComponent={
          <EmptyBookIcon message="There have no staking histories" />
        }
      />
    );
  };

  const onFetchHistories = () => actionFetchHistories();

  React.useEffect(() => {
    onFetchHistories();
    actionFetchHistories();
  }, []);
  return (
    <View style={mainStyle.container}>
      <Header title={STAKING_MESSAGES.histories} />
      <View style={historyStyled.wrapper}>{renderContent()}</View>
    </View>
  );
};

export default memo(StakingHistories);
