import { RatioIcon } from '@components/Icons';
import { Text, Text4 } from '@src/components/core/Text';
import { View, View2 } from '@src/components/core/View';
import React, { useState } from 'react';
import { useTheme } from 'styled-components/native';
import { styled } from './styled';
import Header from '@src/components/Header/Header';
import { ScrollViewBorder } from '@src/components/core/ScrollView';
import { TouchableOpacity } from '@src/components/core';
import RoundCornerButton from '@src/components/core/RoundCornerButton';

interface UnshieldPortalConditionProps {
  onConfirm: () => void;
  onGoBack: () => void;
}

export const UnshieldPortalCondition = (props: UnshieldPortalConditionProps) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { onConfirm, onGoBack } = props;
  const colors = useTheme();
  const OPTIONS = [
    {
      id: 'to_user_wallet',
      label: 'I will unshield to my own andress (e.g. Trust wallet), which is not time-sensitive.',
      warning: ''
    },
    {
      id: 'to_exchange',
      label: 'I will unshield to another platform (e.g. exchange, lending service). I accept that any refunds will not be routed back to me, due to the random elements of the shielding and unshielding process. I also accept that funds may be lost if the receiving address is time-sensitive.',
      warning: ''
    }
  ];
  return (
    <View2 fullFlex>
      <Header title="Unshielding options" onGoBack={onGoBack} />
      <ScrollViewBorder style={styled.scrollview}>
        <Text style={[styled.text, { marginBottom: 22 }]}>
        Please read the conditions and select an option.
        </Text>
        {
          OPTIONS.map(option => (
            <>
              <TouchableOpacity
                style={[styled.selectedButton, {borderColor: colors.border1}]}
                key={option.id}
                onPress={() => setSelectedId(option.id)}
              >
                <View style={styled.contentView}>
                  <RatioIcon style={styled.icon} selected={option.id === selectedId} />
                  <Text4 style={[styled.text]}>{option.label}</Text4>
                </View>
              </TouchableOpacity>
              {
                selectedId === option.id && !!option.warning && (
                  <View style={styled.warning}>
                    <Text style={styled.warningText}>{option.warning}</Text>
                  </View>
                )
              }
            </>
          ))
        }
        <RoundCornerButton
          style={styled.button}
          title="Continue"
          disabled={!selectedId}
          onPress={onConfirm}
        />
      </ScrollViewBorder>
    </View2>
  );
};
