import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { pallette } from '../../utils/pallette';
import { h, w } from '../../constants/dimensions';
import { adjust } from '../../helpers/common-functions';
import { regular, semibold } from '../../utils/fonts';
import { useDispatch } from 'react-redux';
import { fetchStations, updateFilters } from '../../redux/stationsSlice';
import { useLocation } from '../../contexts/LocationContext';
import { Alert } from "react-native";

interface FilterTabsProps {
  onFiltersApplied?: (filters: any) => void;
  searchQuery?: string;
}

const FilterTabs = ({ onFiltersApplied, searchQuery }: FilterTabsProps) => {
  const dispatch = useDispatch();
  const { currentLocation } = useLocation();

  const [activeTab, setActiveTab] = useState<string>('');
  const [showFilterBox, setShowFilterBox] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  // Individual filter states
  const [connectorType, setConnectorType] = useState<string | null>(null);
  const [power, setPower] = useState<string | null>(null);
  const [radius, setRadius] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [evya, setEvya] = useState<string | null>(null);

  const tabs = ['AC', 'DC', 'DC Fast'];

  useEffect(() => {
    applyFilters();
  }, [activeTab]);

  const toggleCategory = (category: string) => {
    setExpandedCategory(expandedCategory === category ? null : category);
  };

 const applyFilters = () => {
  const radiusMap: Record<string, number> = {
    "5 kms": 5000,
    "10 kms": 10000,
    "30 kms": 30000,
  };

  const evyaMap: Record<string, boolean> = {
    "Yes": true,
    "No": false,
  };

  // Build filters based on current state values
  const filters = {
    chargerType: activeTab || null,
    connectorType: connectorType || null,
    power: power ? power.replace("kWh", "") : null,
    radius: radius ? radiusMap[radius] : null,
    status: status || null,
    evya: evya ? evyaMap[evya] : null,
  };

  dispatch(updateFilters(filters));
  console.log("Applied Filters:", filters);

  if (currentLocation) {
    dispatch(fetchStations({ 
      location: currentLocation,
      filters,
      search: searchQuery || ''
    }))
    .unwrap()
    .then((response) => {
      console.log("Stations after applying filters:", response);
      if (!response || response.length === 0) {
        Alert.alert("No Stations Found", "No charging stations available with these filters.");
      }
    })
    .catch((err) => {
      console.error("Error fetching stations:", err);
      Alert.alert("Error", "Failed to fetch charging stations.");
    });
  }

  setShowFilterBox(false);
};

  const clearFilters = () => {
    setActiveTab('');
    setConnectorType(null);
    setPower(null);
    setRadius(null);
    setStatus(null);
    setEvya(null);
    setExpandedCategory(null);
    setShowFilterBox(false);

    
  };
  
  // Rest of your component code...

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <View style={styles.row}>
        <FlatList
          data={tabs}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.tabsContainer}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.tab,
                activeTab === item ? styles.activeTab : styles.inactiveTab,
                !activeTab && styles.inactiveTab,
              ]}
              onPress={() => setActiveTab(activeTab === item ? '' : item)}>
              <Ionicons
                name="flash"
                size={14}
                color={activeTab === item ? pallette.white : pallette.black}
              />
              <Text
                style={[
                  styles.tabText,
                  activeTab === item
                    ? { color: pallette.white }
                    : { color: pallette.black },
                ]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />

        {/* Filter Icon */}
        <View style={styles.filterActions}>
          {(activeTab ||
            connectorType ||
            power ||
            radius ||
            status ||
            evya) && (
            <TouchableOpacity style={styles.clearIcon} onPress={clearFilters}>
              <Ionicons name="close-circle" size={20} color={pallette.error} />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              styles.filterIcon,
              showFilterBox && styles.filterIconActive,
              (activeTab ||
                connectorType ||
                power ||
                radius ||
                status ||
                evya) &&
                styles.filterIconHasFilters,
            ]}
            onPress={() => setShowFilterBox(!showFilterBox)}>
            <Ionicons
              name="filter"
              size={20}
              color={
                showFilterBox
                  ? pallette.white
                  : activeTab ||
                    connectorType ||
                    power ||
                    radius ||
                    status ||
                    evya
                  ? pallette.primary
                  : pallette.black
              }
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Expanded Filter Box */}
      {showFilterBox && (
        <View style={styles.filterBox}>
          <Text style={styles.filterTitle}>More Filters</Text>

          {/* Connector Type */}
          <TouchableOpacity
            style={styles.categoryHeader}
            onPress={() => toggleCategory('connector')}>
            <Text style={styles.categoryTitle}>Connector Type</Text>
            <Ionicons
              name={expandedCategory === 'connector' ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={pallette.black}
            />
          </TouchableOpacity>
          {expandedCategory === 'connector' && (
            <View style={styles.optionGroup}>
              {['CCS2','Type2', 'CHAdeMO', 'Type1'].map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.filterOption,
                    connectorType === c && styles.activeFilterOption,
                  ]}
                  onPress={() => setConnectorType(connectorType === c ? null : c)}>
                  <Text
                    style={[
                      styles.filterText,
                      connectorType === c && { color: pallette.white },
                    ]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Power */}
          <TouchableOpacity
            style={styles.categoryHeader}
            onPress={() => toggleCategory('power')}>
            <Text style={styles.categoryTitle}>Power</Text>
            <Ionicons
              name={expandedCategory === 'power' ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={pallette.black}
            />
          </TouchableOpacity>
          {expandedCategory === 'power' && (
            <View style={styles.optionGroup}>
              {['60kWh', '120kWh'].map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.filterOption,
                    power === p && styles.activeFilterOption,
                  ]}
                  onPress={() => setPower(power === p ? null : p)}>
                  <Text
                    style={[
                      styles.filterText,
                      power === p && { color: pallette.white },
                    ]}>
                    {p}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Distance / Radius */}
          <TouchableOpacity
            style={styles.categoryHeader}
            onPress={() => toggleCategory('radius')}>
            <Text style={styles.categoryTitle}>Distance / Radius</Text>
            <Ionicons
              name={expandedCategory === 'radius' ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={pallette.black}
            />
          </TouchableOpacity>
          {expandedCategory === 'radius' && (
            <View style={styles.optionGroup}>
              {['5 kms', '10 kms', '30 kms'].map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[
                    styles.filterOption,
                    radius === r && styles.activeFilterOption,
                  ]}
                  onPress={() => setRadius(radius === r ? null : r)}>
                  <Text
                    style={[
                      styles.filterText,
                      radius === r && { color: pallette.white },
                    ]}>
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Status */}
          <TouchableOpacity
            style={styles.categoryHeader}
            onPress={() => toggleCategory('status')}>
            <Text style={styles.categoryTitle}>Status</Text>
            <Ionicons
              name={expandedCategory === 'status' ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={pallette.black}
            />
          </TouchableOpacity>
          {expandedCategory === 'status' && (
            <View style={styles.optionGroup}>
              {['Available', 'In Use'].map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[
                    styles.filterOption,
                    status === s && styles.activeFilterOption,
                  ]}
                  onPress={() => setStatus(status === s ? null : s)}>
                  <Text
                    style={[
                      styles.filterText,
                      status === s && { color: pallette.white },
                    ]}>
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Evya Chargers */}
          <TouchableOpacity
            style={styles.categoryHeader}
            onPress={() => toggleCategory('evya')}>
            <Text style={styles.categoryTitle}>Evya Chargers</Text>
            <Ionicons
              name={expandedCategory === 'evya' ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={pallette.black}
            />
          </TouchableOpacity>
          {expandedCategory === 'evya' && (
            <View style={styles.optionGroup}>
              {['Yes', 'No'].map((e) => (
                <TouchableOpacity
                  key={e}
                  style={[
                    styles.filterOption,
                    evya === e && styles.activeFilterOption,
                  ]}
                  onPress={() => setEvya(evya === e ? null : e)}>
                  <Text
                    style={[
                      styles.filterText,
                      evya === e && { color: pallette.white },
                    ]}>
                    {e}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Buttons */}
          <View style={styles.filterButtons}>
            <TouchableOpacity
              style={[styles.filterButton, styles.cancelButton]}
              onPress={() => setShowFilterBox(false)}>
              <Text style={[styles.filterButtonText, { color: pallette.black }]}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterButton, styles.applyButton]}
              onPress={applyFilters}>
              <Text style={[styles.filterButtonText, { color: pallette.white }]}>
                Apply
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

export default FilterTabs;

const styles = StyleSheet.create({
  container: {
    marginVertical: h * 0.01,
    paddingHorizontal: w * 0.04,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabsContainer: {
    flexGrow: 1,
    paddingRight: 10,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: h * 0.003,
    paddingHorizontal: w * 0.03,
    borderRadius: 20,
    marginRight: w * 0.03,
  },
  activeTab: {
    backgroundColor: pallette.primary,
  },
  inactiveTab: {
    backgroundColor: '#E0E0E0',
  },
  tabText: {
    fontSize: adjust(12),
    fontFamily: semibold,
    marginLeft: 5,
  },
  filterActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterIcon: {
    backgroundColor: '#E0E0E0',
    padding: 8,
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterIconActive: {
    backgroundColor: pallette.primary,
  },
  filterIconHasFilters: {
    backgroundColor: '#E6F4EA',
    borderWidth: 1,
    borderColor: pallette.primary,
  },
  clearIcon: {
    padding: 4,
  },
  filterBox: {
    backgroundColor: pallette.white,
    padding: 16,
    marginTop: 10,
    borderRadius: 12,
    elevation: 5,
    shadowColor: pallette.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  filterTitle: {
    fontFamily: semibold,
    fontSize: adjust(14),
    marginBottom: 12,
    color: pallette.black,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  categoryTitle: {
    fontFamily: semibold,
    fontSize: adjust(13),
    color: pallette.black,
  },
  optionGroup: {
    marginBottom: 10,
    marginLeft: 10,
  },
  filterOption: {
    backgroundColor: '#E0E0E0',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginBottom: 8,
    alignItems: 'center',
  },
  activeFilterOption: {
    backgroundColor: pallette.primary,
  },
  filterText: {
    fontFamily: regular,
    fontSize: adjust(12),
    color: pallette.black,
  },
  filterButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 12,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#E0E0E0',
  },
  applyButton: {
    backgroundColor: pallette.primary,
  },
  filterButtonText: {
    fontFamily: semibold,
    fontSize: adjust(12),
  },
});
