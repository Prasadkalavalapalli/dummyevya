import React, {useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {h, w} from '../constants/dimensions';
import {adjust} from '../helpers/common-functions';
import {medium} from '../utils/fonts';
import {pallette} from '../utils/pallette';

interface TopTabsProps {
  tabs: string[];
  onTabChange?: (index: number) => void;
}

const TopTabs: React.FC<TopTabsProps> = ({tabs, onTabChange}) => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabPress = (index: number) => {
  setActiveTab(index);
  if (onTabChange) {
    onTabChange(tabs[index]); // send tab name instead of index
  }
};


  return (
    <View style={styles.tabContainer}>
      {tabs.map((tab, index) => (
        <TouchableOpacity
          key={index}
          style={styles.tabWrapper}
          onPress={() => handleTabPress(index)}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === index && styles.activeTabText,
            ]}
          >
            {tab}
          </Text>
          {activeTab === index && <View style={styles.activeIndicator} />}
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: pallette.grey,
  },
  tabWrapper: {
    flex: 1, // evenly distribute space
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: h * 0.012,
  },
  tabText: {
    fontSize: adjust(16),
    fontFamily: medium,
    color: pallette.grey,
  },
  activeTabText: {
    color: pallette.primary,
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 0,
    height: 2,
    width: '100%',
    backgroundColor: pallette.primary,
  },
});

export default TopTabs;