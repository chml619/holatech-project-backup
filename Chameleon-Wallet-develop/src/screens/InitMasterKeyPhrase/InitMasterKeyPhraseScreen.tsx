import { LoadingContainer, Text, Text3, TouchableOpacity, View } from '@components/core';
import { generateNewMnemonic } from '@services/wallet/mnemonicService';
import Header from '@src/components/Header/Header';
import QrCodeGenerate from '@src/components/QrCodeGenerate';
import WrapContainer from '@src/components/WrapContainer';
import { CssView } from '@src/components/core/CssView';
import { goBack, navigateToInitVerifyPassphrase, navigateToVerifyPassphrase } from '@src/router/NavigationServices';
import ClipboardService from '@src/services/ClipboardService';
import { COLORS, FONTS, THEME } from '@src/styles';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useTheme } from 'styled-components/native';
import Button from '../InitMasterKey/components/Button';

const styles = StyleSheet.create({
  desc: {
    ...THEME.text.mediumText,
    lineHeight: 24,
  },
  qrCodeContainer: {
    marginTop: 24,
    alignItems: 'center',
    width: 157,
    alignSelf: 'center',
  },
  qrCode: {
    borderWidth: 1,
    borderColor: COLORS.black2,
    backgroundColor: COLORS.black2,
    width: 110,
    alignItems: 'center',
    borderRadius: 5,
  },
  qrCodeContent: {
    margin: 5,
    borderRadius: 5,
    backgroundColor: '#FFF',
  },
  qrCodeText: {
    fontSize: 16,
    marginBottom: 8,
    marginTop: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrCodeCopyButton: {
    borderColor: '#22B958',
    borderWidth: 2,
    padding: 10,
    borderRadius: 9999,
    marginTop: 12,
    width: '100%',
  },
  qrCodeCopyText: {
    color: '#22B958',
    textAlign: 'center',
    fontWeight: '600',
  },
  words: {
    marginTop: 24,
    flexWrap: 'wrap',
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  word: {
    borderRadius: 8,
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
    textAlign: 'center',
    marginBottom: 10,
    marginHorizontal: 5,
    fontFamily: FONTS.NAME.medium,
    backgroundColor: COLORS.white,
  },
  index: {
    // color: COLORS.newGrey,
  },
});

const InitMasterKeyPhraseScreen = ({ route }: { route: any }) => {
  const data = route.params?.data;
  const [mnemonic, setMnemonic] = useState('');
  const theme = useTheme();

  const handleNext = useCallback(() => {
    if (data.isInit) {
      navigateToInitVerifyPassphrase({ data });
    } else {
      navigateToVerifyPassphrase({ data });
    }
  }, [data]);

  const handleCopy = useCallback(() => {
    ClipboardService.set(data.mnemonic, { copiedMessage: 'Phrase was copied.' });

    if (data.isBackUp) {
      return goBack();
    }
  }, [data]);

  const handleBack = useCallback(() => {
    goBack();
  }, []);


  useEffect(() => {
    if (data && data.isBackUp) {
      setMnemonic(data.mnemonic);
    } else {
      data.mnemonic = generateNewMnemonic();
      setMnemonic(data.mnemonic);
    }
  }, [data]);

  if (!mnemonic) {
    return <LoadingContainer />;
  }

  return (
    <WrapContainer>
      <Header title="Master key phrase" onGoBack={data.isInit ? handleBack : undefined} />
      <View style={{ flex: 1, paddingHorizontal: 16 }}>
        <CssView flex={1}>
          <Text style={styles.desc}>
            Save these words in the correct order. Never share this phrase with anyone else.
          </Text>
          <View style={styles.words}>
            {mnemonic.split(' ').map((word, index) => (
              <Text
                key={`${word}-${index}`}
                style={[styles.word, { borderColor: theme.border3 }]}
              >
                <Text3 style={[styles.word, styles.index]}>{index + 1} </Text3>{word}
              </Text>
            ))}
          </View>
          <View style={styles.qrCodeContainer}>
            <TouchableOpacity onPress={handleCopy}>
              <QrCodeGenerate value={mnemonic} size={157} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.qrCodeCopyButton}
              onPress={handleCopy}>
              <Text style={styles.qrCodeCopyText}>
                Copy
              </Text>
            </TouchableOpacity>
          </View>
        </CssView>
        {!data.isBackUp && (
          <Button
            label="I've saved my phrase"
            onPress={handleNext}
          />
        )}
      </View>
    </WrapContainer>
  );
};

export default InitMasterKeyPhraseScreen;
