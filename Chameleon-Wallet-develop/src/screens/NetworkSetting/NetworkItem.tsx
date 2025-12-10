/* eslint-disable import/no-cycle */
import {Text, TouchableOpacity, View} from '@src/components/core';
import {View4} from '@src/components/core/View';
import {Text4} from '@src/components/core/Text';
import React from 'react';
import isEqual from 'lodash/isEqual';
import {networkItemStyle} from './NetworkSetting.styled';
import {NetworkItemProps} from './types';
import {COLORS} from '@src/styles';
import useBoolean from '@src/hooks/useBoolean';
import {sleep} from '@src/utils';
import RNRestart from 'react-native-restart';
import {ActivityIndicator} from 'react-native-paper';

const NetworkItem = ({active, network, onActive}: NetworkItemProps) => {
  const [clickTime, setClickTime] = React.useState(0);
  const [loading, showLoading, hideLoading] = useBoolean();

  const _onActive = async () => {
    const currClickTime = clickTime + 1;
    setClickTime(currClickTime);
    if (currClickTime === 7) {
      (global as any).isDEV = true;
    } else if (
      (__DEV__ || !!(global as any).isDEV) &&
      !isEqual(network?.id, 'local')
    ) {
      showLoading();
      onActive && await onActive();
      hideLoading();
      sleep(1).then(() => {
        RNRestart.Restart();
      });
    }
  };

  return (
    <TouchableOpacity onPress={_onActive} disabled={loading}>
      <View
        style={[
          networkItemStyle.container,
          active && networkItemStyle.activeItem,
        ]}>
        {loading ? (
          <ActivityIndicator />
        ) : (
          <View4
            style={[
              networkItemStyle.circle,
              active && {backgroundColor: COLORS.primary},
            ]}
          />
        )}
        <View style={networkItemStyle.textInfoContainer}>
          <Text
            style={[
              networkItemStyle.networkName,
              active && {color: COLORS.primary},
            ]}
            numberOfLines={1}
            ellipsizeMode="tail">
            {network?.name}
          </Text>
          <Text4
            style={[
              networkItemStyle.networkAddr,
              active && {color: COLORS.primary},
            ]}
            numberOfLines={1}
            ellipsizeMode="tail">
            {network?.address}
          </Text4>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default NetworkItem;
