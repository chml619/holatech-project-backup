import Loading2 from '@src/components/core/ActivityIndicator/Loading2';
import { COLORS } from '@src/styles';
import React, { useCallback, useEffect } from 'react';
import { FlatList, TextStyle, ViewStyle } from 'react-native';
import KeepAwake from '@sayem314/react-native-keep-awake';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useDispatch, useSelector } from 'react-redux';
import { ConvertProcessItem } from './ConvertProcessItem';
import { listTokenConvertSelector } from '@src/store/convertToUnifiedToken/selectors';
import { Text, View } from '@src/components/core';
import { actionFollowUnifiedTokens, convertToUnifiedToken } from '@src/store/convertToUnifiedToken/operations';
import { useNavigation } from '@react-navigation/native';
import Header from '@src/components/Header/Header';
import Button from '@src/components/core/Button';

const ProcessConvertToUnifiedToken: React.FC = () => {

  const navigation = useNavigation();
  const listTokenConvert = useSelector(listTokenConvertSelector);

  const isConvertProcessing =
    listTokenConvert?.filter(
      (token) =>
        token?.convertStatus === 'PROCESSING' ||
        token?.convertStatus === 'PENDING' ||
        !token?.convertStatus,
    )?.length > 0;

  const isConverted =
    listTokenConvert?.filter(
      (token) =>
        token?.convertStatus === 'SUCCESSFULLY' ||
        token?.convertStatus === 'FAILED',
    )?.length === listTokenConvert?.length;

  const keyExtractor = useCallback((item) => item?.id?.toString(), []);

  const renderItem = useCallback(
    ({ item }) => <ConvertProcessItem pTokenData={item} />,
    [],
  );

  const renderItemSeparatorComponent = useCallback(
    () => <View style={itemSpace} />,
    [],
  );

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(convertToUnifiedToken());
    dispatch(actionFollowUnifiedTokens());
  }, []);

  const renderWarningBox = () => {
    return (
      <View style={warningBoxContainer}>
        <Loading2 />
        <Text style={textBoxWarningStyle}>
          Please do not navigate away till this process completes
        </Text>
      </View>
    );
  };

  const renderSuccessBox = () => {
    return (
      <View style={successBoxContainer}>
        <View style={successBoxIconContainer}>
          <MaterialCommunityIcons
            size={16}
            name="check-bold"
            color={COLORS.green}
          />
        </View>
        <Text style={textBoxSuccessStyle}>The convert process completed.</Text>
      </View>
    );
  };

  const onGoBack = () => {
    navigation.popToTop();
  };

  return (
    <>
      <Header title="Unify coins" hideBackButton />
      <View borderTop fullFlex>
        {isConverted && renderSuccessBox()}
        {isConvertProcessing && renderWarningBox()}
        <FlatList
          data={listTokenConvert}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ItemSeparatorComponent={renderItemSeparatorComponent}
          contentContainerStyle={flatListContentContainerStyle}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          updateCellsBatchingPeriod={100}
          windowSize={10}
        />
      </View>
      {isConverted && (
        <View style={bottomButtonContainerStyle}>
          <Button
            title="Go back to wallet"
            onPress={onGoBack}
            titleStyle={buttonTitleStyle}
            buttonStyle={buttonStyle}
            disabledTitleStyle={buttonTitleStyle}
          />
        </View>
      )}
      <KeepAwake />
    </>
  );
};

export default ProcessConvertToUnifiedToken

const itemSpace: ViewStyle = {
  width: '100%',
  height: 16,
};

const flatListContentContainerStyle: ViewStyle = {
  flexGrow: 1,
  paddingHorizontal: 16,
  paddingVertical: 24,
};

const warningBoxContainer: ViewStyle = {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: COLORS.lightOrange,
  borderRadius: 6,
  padding: 16,
  marginHorizontal: 16,
  marginTop: 16,
};

const successBoxIconContainer: ViewStyle = {
  width: 24,
  height: 24,
  borderRadius: 12,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: COLORS.white,
};

const successBoxContainer: ViewStyle = {
  ...warningBoxContainer,
  backgroundColor: COLORS.green,
};

const bottomButtonContainerStyle: ViewStyle = {
  paddingHorizontal: 16,
  paddingBottom: 16,
};
const buttonStyle: ViewStyle = {
  width: '100%',
  height: 50,
  borderRadius: 8,
};

const textBoxWarningStyle: TextStyle = {
  fontSize: 14,
  fontWeight: '500',
  marginHorizontal: 16,
  color: COLORS.black,
};

const textBoxSuccessStyle: TextStyle = {
  ...textBoxWarningStyle,
  color: COLORS.white,
};

const buttonTitleStyle: TextStyle = {
  color: COLORS.white,
};
