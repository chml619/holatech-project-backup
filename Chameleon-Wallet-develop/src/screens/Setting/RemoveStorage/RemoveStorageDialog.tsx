import {Text, View} from '@components/core';
import {BtnPrimary, BtnSecondary} from '@components/core/Button/Button';
import {Text4} from '@components/core/Text';
import {COLORS, FONTS} from '@src/styles';
import React, {memo} from 'react';
import {StyleSheet} from 'react-native';
import {Modal, Portal} from 'react-native-paper';
import {useTheme} from 'styled-components/native';

const styles = StyleSheet.create({
  modalBackground: {
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    marginHorizontal: 16,
  },
  wrapContent: {
    width: '100%',
    borderRadius: 16,
    padding: 24,
    minHeight: 200,
    justifyContent: 'center',
  },
  title: {
    ...FONTS.TEXT.incognitoH5,
    textAlign: 'center',
  },
  subTitle: {
    ...FONTS.TEXT.incognitoP1,
    textAlign: 'center',
    marginVertical: 16,
  },
  buttonStyle: {
    height: 50,
    width: '48%',
  },
});

const CONTENT = {
  title: 'Clear history',
  subTitle:
    'This will delete transaction histories from display. Are you sure you want to continue?',
  cancel: 'Cancel',
  accept: 'OK',
};

interface RemoveStorageDialogProps {
  visible: boolean;
  onPressCancel: () => void;
  onPressAccept: () => void;
  title?: string;
  subTitle?: string;
  acceptStr?: string;
  canStr?: string;
  icon?: React.ReactNode;
}

const RemoveStorageDialog = (props: RemoveStorageDialogProps) => {
  const {
    visible,
    onPressCancel,
    onPressAccept,
    title = '',
    subTitle = '',
    acceptStr,
    canStr,
    icon,
  } = props;
  const colors = useTheme();
  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onPressCancel}
        contentContainerStyle={styles.modalBackground}>
        <View style={styles.wrapContent}>
          {icon && icon}
          <Text style={[styles.title, {color: colors.grey1}]}>
            {title || CONTENT.title}
          </Text>
          <Text4 style={[styles.subTitle]}>
            {subTitle || CONTENT.subTitle}
          </Text4>
          <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <BtnSecondary
              onPress={() => onPressAccept()}
              title={acceptStr || CONTENT.accept}
              wrapperStyle={[
                styles.buttonStyle,
                {backgroundColor: COLORS.red, borderColor: COLORS.red},
              ]}
              textStyle={{color: '#FFF'}}
            />
            <BtnPrimary
              onPress={() => onPressCancel()}
              title={canStr || CONTENT.cancel}
              wrapperStyle={styles.buttonStyle}
            />
          </View>
        </View>
      </Modal>
    </Portal>
  );
};

export default memo(RemoveStorageDialog);
