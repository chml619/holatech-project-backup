import { Text3, TouchableOpacity } from '@components/core';
import { SecurityIcon } from '@components/Icons';
import { useFocusEffect } from '@react-navigation/native';
import { CONSTANT_KEYS } from '@src/constants';
import { navigateToAddPin, navigateToBackupKeys } from '@src/router/NavigationServices';
import { storage } from '@src/services/storage';
import { useSelector } from '@src/store/getStore';
import React, { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import Section, { sectionStyle } from '../Section';
import { Switch } from 'react-native-paper';
import { COLORS } from '@src/styles';

const PINSection = () => {
  const [isBackedUpAccount, setBackupAccount] = useState(false);
  const pin = useSelector(state => state.pin.pin);

  // Check backup status when component comes into focus
  const checkBackupStatus = useCallback(async () => {
    try {
      const isBackedUp = await storage.getItem(CONSTANT_KEYS.IS_BACKEDUP_ACCOUNT);
      // Safe parsing with fallback
      const backupStatus = isBackedUp ? JSON.parse(isBackedUp as string) : false;
      setBackupAccount(!!backupStatus);
    } catch (error) {
      setBackupAccount(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      checkBackupStatus();
    }, [checkBackupStatus])
  );

  const showLockAlert = useCallback(() => {
    Alert.alert(
      'Backup your account first',
      'Please back up your accounts before using pass code',
      [
        {
          text: 'Later',
          style: 'cancel',
        },
        {
          text: 'Back up now',
          onPress: () => navigateToBackupKeys(),
        },
      ],
      { cancelable: false },
    );
  }, []);

  const togglePin = useCallback(() => {
    if (pin) {
      navigateToAddPin({ action: 'remove' });
    } else {
      navigateToAddPin({ action: 'create' });
    }
  }, [pin]);

  const handlePressToggle = useCallback(() => {
    return isBackedUpAccount ? togglePin() : showLockAlert();
  }, [isBackedUpAccount, togglePin, showLockAlert]);

  const handleSwitchChange = useCallback((_: boolean) => {
    handlePressToggle();
  }, [handlePressToggle]);

  return (
    <Section
      label="Security"
      headerIcon={<SecurityIcon />}
      customItems={[
        <TouchableOpacity
          key="PIN"
          onPress={handlePressToggle}
          style={[sectionStyle.subItem]}
        >
          <Text3 style={sectionStyle.desc}>Passcode lock</Text3>
        </TouchableOpacity>,
      ]}
      headerRight={<Switch onValueChange={handleSwitchChange} value={!!pin} color={COLORS.primary} />}
    />
  );
};

export default PINSection;
