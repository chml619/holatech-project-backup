import {ArrowRightGreyIcon} from '@components/Icons';
import {Text, TouchableOpacity, View} from '@src/components/core';
import {Text5} from '@src/components/core/Text';
import {Row} from '@src/components/Row';
import React from 'react';
import {sectionStyle} from './Section.styled';
import {useTheme} from 'styled-components/native';

export const SectionItem = ({
  data: {
    title,
    desc,
    handlePress,
    styleItem = null,
    icon: CMPIcon,
    nonPaddingTop = null,
  },
  lastItem = false,
}: {
  data: {
    title: string;
    desc: string;
    handlePress: () => void;
    styleItem?: any;
    icon: React.ReactElement;
    nonPaddingTop?: any;
  };
  lastItem?: boolean;
}) => {
  const theme = useTheme();
  return (
    <TouchableOpacity
      style={[
        sectionStyle.container,
        lastItem && sectionStyle.lastItem,
        styleItem,
        nonPaddingTop && sectionStyle.nonPaddingTop,
        {borderBottomColor: theme.border4},
        {justifyContent: 'flex-start', alignItems: 'flex-start'}
      ]}
      onPress={handlePress}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
          }}>
          {!!CMPIcon && <View style={[sectionStyle.wrapIcon]}>{CMPIcon}</View>}
          <View
            style={{
              marginLeft: 16,
            }}>
            {!!title && <Text style={[sectionStyle.label]}>{title}</Text>}
            {desc && <Text5 style={[sectionStyle.desc]}>{desc}</Text5>}
          </View>
        </View>
        <ArrowRightGreyIcon style={{width: 6, height: 10}} />
      </View>
    </TouchableOpacity>
  );
};

const Section = (props: {
  label?: string;
  items?: any[];
  customItems?: any;
  headerRight?: any;
  labelStyle?: any;
  headerIcon?: React.ReactElement;
}) => {
  const {
    label = '',
    items,
    customItems,
    headerRight,
    labelStyle,
    headerIcon: HeaderIcon,
  } = props;
  const colors = useTheme();
  return (
    <View style={[sectionStyle.container, {borderBottomColor: colors.border4}]}>
      <Row style={sectionStyle.header}>
        <Row centerVertical style={{gap: 16}}>
          {!!HeaderIcon && (
            <View style={sectionStyle.wrapIcon}>{HeaderIcon}</View>
          )}
          <View>
            <Text style={[sectionStyle.label, labelStyle]}>{label}</Text>
            {customItems ? (
              customItems
            ) : (
              <View>
                {items &&
                  items.map((item: any, index: number) => (
                    <SectionItem
                      key={`${item.title || item.desc}`}
                      data={item}
                      lastItem={index === items.length - 1}
                    />
                  ))}
              </View>
            )}
          </View>
        </Row>
        {headerRight}
      </Row>
    </View>
  );
};
export default Section;
