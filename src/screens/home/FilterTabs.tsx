import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useDispatch } from 'react-redux';
import { Alert } from "react-native";
import { pallette } from '../../utils/pallette';
import { h, w } from '../../constants/dimensions';
import { adjust } from '../../helpers/common-functions';
import { regular, semibold } from '../../utils/fonts';
import { fetchStations, updateFilters } from '../../redux/stationsSlice';
import { useLocation } from '../../contexts/LocationContext';

interface FilterTabsProps {
  onFiltersApplied?: (filters: any) => void;
  searchQuery?: string;
}

// Define filter option types - FIXED: Changed chargerFilter to charger
interface FilterState {
  connectorType: string | null;
  power: string | null;
  radius: string | null;
  status: string | null;
  charger: string | null; // FIXED: Changed from chargerFilter to charger
}

const FilterTabs = ({ onFiltersApplied, searchQuery }: FilterTabsProps) => {
  const dispatch = useDispatch();
  const { currentLocation } = useLocation();
  
  // UI state
  const [activeTab, setActiveTab] = useState<string>('');
  const [showFilterBox, setShowFilterBox] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  // Filter state - FIXED: Changed chargerFilter to charger
  const [filters, setFilters] = useState<FilterState>({
    connectorType: null,
    power: null,
    radius: null,
    status: null,
    charger: null, // FIXED: Changed from chargerFilter to charger
  });

  // Constants for filter options
  const TABS = ['AC', 'DC', 'DC Fast'];
  
  const CHARGER_MAP: Record<string, string> = {
    "HPCL CHARGERS": "hpcl",
    "BPCL CHARGERS": "bpcl", 
    "IOCL CHARGERS": "iocl",
    "EVYA CHARGERS": "evya"
  };

  const RADIUS_MAP: Record<string, number> = {
    "5 kms": 5000,
    "10 kms": 10000,
    "30 kms": 30000,
  };

  const FILTER_CATEGORIES = {
    connector: ['CCS2', 'Type2', 'CHAdeMO', 'Type1'],
    power: ['60kWh', '120kWh'],
    radius: ['5 kms', '10 kms', '30 kms'],
    status: ['Available', 'In Use'],
    charger: ['HPCL CHARGERS', 'BPCL CHARGERS', 'IOCL CHARGERS', 'EVYA CHARGERS'],
  };

  /**
   * Applies filters when active tab changes
   */
  useEffect(() => {
    applyFilters();
  }, [activeTab]);

  /**
   * Toggles expansion of filter categories
   */
  const toggleCategory = (category: string) => {
    setExpandedCategory(expandedCategory === category ? null : category);
  };

  /**
   * Updates individual filter state
   */
  const updateFilterState = (filterType: keyof FilterState, value: string | null) => {
    // console.log(`🔍 updateFilterState: ${filterType} = ${value}`);
    setFilters(prev => ({
      ...prev,
      [filterType]: prev[filterType] === value ? null : value
    }));
  };

  // FIXED: Apply filters automatically when any filter changes
  useEffect(() => {
    if ((filters.connectorType || filters.power || filters.radius || filters.status || filters.charger) && !showFilterBox) {
      // console.log("🔄 Auto-applying filters due to filter change");
      applyFilters();
    }
  }, [filters.connectorType, filters.power, filters.radius, filters.status, filters.charger, showFilterBox]);

  const applyFilters = () => {
    // Build filter payload for API - FIXED: Use filters.charger instead of filters.chargerFilter
    const filterPayload = {
      chargerType: activeTab || null,
      connectorType: filters.connectorType || null,
      power: filters.power ? filters.power.replace("kWh", "") : null,
      radius: filters.radius ? RADIUS_MAP[filters.radius] : null,
      status: filters.status || null,
      nameFilter: filters.charger ? CHARGER_MAP[filters.charger] : null, // FIXED: Use charger instead of chargerFilter
    };

    // console.log("🔍 ===== DEBUG FILTER PAYLOAD =====");
    // console.log("🔍 filters.charger:", filters.charger);
    // console.log("🔍 CHARGER_MAP[filters.charger]:", filters.charger ? CHARGER_MAP[filters.charger] : "null");
    // console.log("🔍 nameFilter value in payload:", filterPayload.nameFilter);
    // console.log("🔍 Full filterPayload:", JSON.stringify(filterPayload, null, 2));
    // console.log("🔍 Current filters state:", JSON.stringify(filters, null, 2));
    // console.log("🔍 ===== END DEBUG =====");

    // Update Redux store with current filters
    dispatch(updateFilters(filterPayload));

    // Fetch stations with applied filters
    if (currentLocation) {
      dispatch(fetchStations({ 
        location: currentLocation,
        filters: filterPayload,
        search: searchQuery || ''
      }))
      .unwrap()
      .then((response) => {
        // console.log("✅ API Response received, stations count:", response?.length);
        if (!response || response.length === 0) {
          Alert.alert(
            "No Stations Found", 
            "No charging stations available with these filters. Try different filters or a wider search area."
          );
        }
      })
      .catch((error) => {
        // console.error("❌ API Error:", error);
        Alert.alert("Error", "Failed to fetch charging stations. Please try again.");
      });
    } else {
      // Alert.alert("Location Required", "Please enable location services to filter stations.");
    }

    setShowFilterBox(false);
  };

  /**
   * Clears all active filters and resets state - FIXED: Changed chargerFilter to charger
   */
  const clearFilters = () => {
    setActiveTab('');
    setFilters({
      connectorType: null,
      power: null,
      radius: null,
      status: null,
      charger: null, // FIXED: Changed from chargerFilter to charger
    });
    setExpandedCategory(null);
    setShowFilterBox(false);

    // Clear filters in Redux and refetch stations
    const emptyFilters = {
      chargerType: null,
      connectorType: null,
      power: null,
      radius: null,
      status: null,
      nameFilter: null,
    };
    
    dispatch(updateFilters(emptyFilters));

    if (currentLocation) {
      dispatch(fetchStations({ 
        location: currentLocation,
        filters: emptyFilters,
        search: searchQuery || ''
      }));
    }
  };

  /**
   * Checks if any filters are currently active
   */
  const hasActiveFilters = activeTab || 
    Object.values(filters).some(filter => filter !== null);

  /**
   * Renders individual filter option button
   */
  const renderFilterOption = (
    category: keyof FilterState, 
    value: string, 
    label: string
  ) => (
    <TouchableOpacity
      key={value}
      style={[
        styles.filterOption,
        filters[category] === value && styles.activeFilterOption,
      ]}
      onPress={() => updateFilterState(category, value)}>
      <Text
        style={[
          styles.filterText,
          filters[category] === value && styles.activeFilterText,
        ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  /**
   * Renders expandable filter category section
   */
  const renderFilterCategory = (category: string, title: string, options: string[]) => (
    <View key={category}>
      <TouchableOpacity
        style={styles.categoryHeader}
        onPress={() => toggleCategory(category)}>
        <Text style={styles.categoryTitle}>{title}</Text>
        <Ionicons
          name={expandedCategory === category ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={pallette.black}
        />
      </TouchableOpacity>
      {expandedCategory === category && (
        <View style={styles.optionGroup}>
          {options.map(option => 
            renderFilterOption(
              category as keyof FilterState, 
              option, 
              option
            )
          )}
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Main Tabs Row */}
      <View style={styles.row}>
        <FlatList
          data={TABS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.tabsContainer}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.tab,
                activeTab === item ? styles.activeTab : styles.inactiveTab,
              ]}
              onPress={() => setActiveTab(activeTab === item ? '' : item)}>
              <Ionicons
                name="flash"
                size={14}
                color={activeTab === item ? pallette.white : pallette.black}
              />
              <Text style={[
                styles.tabText,
                activeTab === item ? styles.activeTabText : styles.inactiveTabText,
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />

        {/* Filter Actions */}
        <View style={styles.filterActions}>
          {hasActiveFilters && (
            <TouchableOpacity style={styles.clearIcon} onPress={clearFilters}>
              <Ionicons name="close-circle" size={20} color={pallette.error} />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              styles.filterIcon,
              showFilterBox && styles.filterIconActive,
              hasActiveFilters && styles.filterIconHasFilters,
            ]}
            onPress={() => setShowFilterBox(!showFilterBox)}>
            <Ionicons
              name="filter"
              size={20}
              color={
                showFilterBox
                  ? pallette.white
                  : hasActiveFilters
                  ? pallette.primary
                  : pallette.black
              }
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Expanded Filter Options */}
      {showFilterBox && (
        <View style={styles.filterBox}>
          <Text style={styles.filterTitle}>More Filters</Text>

          {renderFilterCategory('connector', 'Connector Type', FILTER_CATEGORIES.connector)}
          {renderFilterCategory('power', 'Power', FILTER_CATEGORIES.power)}
          {renderFilterCategory('radius', 'Distance / Radius', FILTER_CATEGORIES.radius)}
          {renderFilterCategory('status', 'Status', FILTER_CATEGORIES.status)}
          {renderFilterCategory('charger', 'Charger Types', FILTER_CATEGORIES.charger)}

          {/* Filter Action Buttons */}
          <View style={styles.filterButtons}>
            <TouchableOpacity
              style={[styles.filterButton, styles.cancelButton]}
              onPress={() => setShowFilterBox(false)}>
              <Text style={[styles.filterButtonText, styles.cancelButtonText]}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterButton, styles.applyButton]}
              onPress={applyFilters}>
              <Text style={[styles.filterButtonText, styles.applyButtonText]}>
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
    paddingRight: w * 0.025,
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
    backgroundColor: pallette.lightgrey,
  },
  tabText: {
    fontSize: adjust(12),
    fontFamily: semibold,
    marginLeft: w * 0.01,
  },
  activeTabText: {
    color: pallette.white,
  },
  inactiveTabText: {
    color: pallette.black,
  },
  filterActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: w * 0.02,
  },
  filterIcon: {
    backgroundColor: pallette.lightgrey,
    padding: w * 0.02,
    borderRadius: 20,
    width: w * 0.09,
    height: w * 0.09,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterIconActive: {
    backgroundColor: pallette.primary,
  },
  filterIconHasFilters: {
    backgroundColor: pallette.lightgrey,
    borderWidth: 1,
    borderColor: pallette.primary,
  },
  clearIcon: {
    padding: w * 0.01,
  },
  filterBox: {
    backgroundColor: pallette.white,
    padding: w * 0.04,
    marginTop: h * 0.01,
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
    marginBottom: h * 0.01,
    color: pallette.black,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: h * 0.01,
  },
  categoryTitle: {
    fontFamily: semibold,
    fontSize: adjust(13),
    color: pallette.black,
  },
  optionGroup: {
    marginBottom: h * 0.01,
    marginLeft: w * 0.02,
  },
  filterOption: {
    backgroundColor: pallette.lightgrey,
    paddingVertical: h * 0.01,
    paddingHorizontal: w * 0.04,
    borderRadius: 20,
    marginBottom: h * 0.005,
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
  activeFilterText: {
    color: pallette.white,
  },
  filterButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: h * 0.02,
    gap: w * 0.03,
  },
  filterButton: {
    flex: 1,
    paddingVertical: h * 0.012,
    borderRadius: 20,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: pallette.lightgrey,
  },
  applyButton: {
    backgroundColor: pallette.primary,
  },
  filterButtonText: {
    fontFamily: semibold,
    fontSize: adjust(12),
  },
  cancelButtonText: {
    color: pallette.black,
  },
  applyButtonText: {
    color: pallette.white,
  },
});