import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  ScrollView,
  Platform,
  Alert,
  StatusBar,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';

// Danh sách sự kiện mẫu có tọa độ thực tế tại TP.HCM
const EVENTS_DATA = [
  {
    id: '1',
    category: 'Food',
    title: "Jo Malone London's Mother's Day Presents",
    time: 'Wed, Apr 28 · 5:30 PM',
    location: 'Radius Gallery - Quận 1, TP.HCM',
    color: '#29D697',
    lat: 10.7769,
    lng: 106.7009,
    image: require('../assets/image/home-2.png'),
  },
  {
    id: '2',
    category: 'Music',
    title: 'International Band Music Concert',
    time: 'Tue, Dec 14 · 4:00 PM',
    location: 'Nhà hát Thành phố - Quận 1, TP.HCM',
    color: '#5669FF',
    lat: 10.7766,
    lng: 106.7032,
    image: require('../assets/image/event-detail-1.png'),
  },
  {
    id: '3',
    category: 'Sports',
    title: 'Saigon City Marathon & Sports Fair',
    time: 'Sun, May 02 · 6:00 AM',
    location: 'Công viên 23/9 - Quận 1, TP.HCM',
    color: '#EE684A',
    lat: 10.7695,
    lng: 106.6936,
    image: require('../assets/image/event-card-2.png'),
  },
  {
    id: '4',
    category: 'Art',
    title: 'Contemporary Art & Design Exhibition',
    time: 'Sat, May 15 · 2:00 PM',
    location: 'Bảo tàng Mỹ thuật - Quận 1, TP.HCM',
    color: '#00CCD6',
    lat: 10.7699,
    lng: 106.6991,
    image: require('../assets/image/home-2.png'),
  },
];

const CATEGORIES = [
  { id: 'All', label: 'All', color: '#5669FF', icon: 'apps-outline' },
  { id: 'Sports', label: 'Sports', color: '#EE684A', icon: 'basketball-outline' },
  { id: 'Music', label: 'Music', color: '#5669FF', icon: 'musical-note' },
  { id: 'Food', label: 'Food', color: '#29D697', icon: 'restaurant-outline' },
  { id: 'Art', label: 'Art', color: '#46CDFB', icon: 'color-palette-outline' },
];

// Nhúng Google Maps Tile (Đường phố, Vệ tinh, Địa hình) qua Leaflet để chạy ngay trên Expo Go không cần API Key
const GOOGLE_MAP_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      background: #E5E3DF;
    }
    .leaflet-control-attribution { display: none !important; }
    .custom-pin {
      display: flex;
      flex-direction: column;
      align-items: center;
      transition: transform 0.2s ease;
    }
    .custom-pin.active {
      transform: scale(1.18);
    }
    .pin-box {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
      border: 2px solid #FFFFFF;
    }
    .pin-arrow {
      width: 0;
      height: 0;
      border-left: 6px solid transparent;
      border-right: 6px solid transparent;
      border-top-width: 7px;
      border-top-style: solid;
      margin-top: -1px;
    }
    .user-dot {
      width: 16px;
      height: 16px;
      background: #4285F4;
      border: 3px solid #FFFFFF;
      border-radius: 50%;
      box-shadow: 0 0 12px rgba(66, 133, 244, 0.8);
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var map = L.map('map', { zoomControl: false }).setView([10.774, 106.6985], 15);

    // Sử dụng trực tiếp lớp bản đồ Google Maps (m: Đường phố chuẩn, y: Vệ tinh + tên đường, p: Địa hình)
    var layers = {
      roadmap: L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&hl=vi&x={x}&y={y}&z={z}', {
        subdomains: ['0', '1', '2', '3'],
        maxZoom: 20
      }),
      hybrid: L.tileLayer('https://mt{s}.google.com/vt/lyrs=y&hl=vi&x={x}&y={y}&z={z}', {
        subdomains: ['0', '1', '2', '3'],
        maxZoom: 20
      }),
      terrain: L.tileLayer('https://mt{s}.google.com/vt/lyrs=p&hl=vi&x={x}&y={y}&z={z}', {
        subdomains: ['0', '1', '2', '3'],
        maxZoom: 20
      })
    };

    var currentLayer = layers.roadmap.addTo(map);
    var markersGroup = L.layerGroup().addTo(map);
    var userMarker = null;

    function getSvgIcon(category) {
      if (category === 'Food') {
        return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>';
      }
      if (category === 'Music') {
        return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
      }
      if (category === 'Sports') {
        return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M4.93 4.93l14.14 14.14"/><path d="M19.07 4.93L4.93 19.07"/></svg>';
      }
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>';
    }

    window.updateMarkers = function(eventsJson, selectedId) {
      markersGroup.clearLayers();
      eventsJson.forEach(function(ev) {
        var activeClass = ev.id === selectedId ? 'active' : '';
        var iconHtml = '<div class="custom-pin ' + activeClass + '">' +
          '<div class="pin-box" style="background:' + ev.color + '">' + getSvgIcon(ev.category) + '</div>' +
          '<div class="pin-arrow" style="border-top-color:' + ev.color + '"></div>' +
        '</div>';

        var customIcon = L.divIcon({
          html: iconHtml,
          className: '',
          iconSize: [38, 46],
          iconAnchor: [19, 46]
        });

        var marker = L.marker([ev.lat, ev.lng], { icon: customIcon }).addTo(markersGroup);
        marker.on('click', function() {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'SELECT_EVENT', id: ev.id }));
        });
      });
    };

    window.flyToLocation = function(lat, lng) {
      map.flyTo([lat, lng], 16, { duration: 0.6 });
    };

    window.setMapLayer = function(layerKey) {
      map.removeLayer(currentLayer);
      currentLayer = layers[layerKey] || layers.roadmap;
      currentLayer.addTo(map);
    };

    window.showUserLocation = function(lat, lng) {
      if (userMarker) map.removeLayer(userMarker);
      var dotIcon = L.divIcon({
        html: '<div class="user-dot"></div>',
        className: '',
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      userMarker = L.marker([lat, lng], { icon: dotIcon }).addTo(map);
      map.flyTo([lat, lng], 16, { duration: 0.6 });
    };
  </script>
</body>
</html>
`;

export default function MapViewScreen({ onBack, onEventPress }) {
  const webViewRef = useRef(null);

  const [isMapReady, setIsMapReady] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchText, setSearchText] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(EVENTS_DATA[0]);
  const [bookmarkedIds, setBookmarkedIds] = useState(['1']);
  const [layerIndex, setLayerIndex] = useState(0); // 0: Google Maps chuẩn, 1: Vệ tinh, 2: Địa hình

  const layerKeys = ['roadmap', 'hybrid', 'terrain'];

  // Lọc danh sách sự kiện theo danh mục & từ khóa tìm kiếm
  const filteredEvents = EVENTS_DATA.filter((item) => {
    const matchCategory = activeCategory === 'All' || item.category === activeCategory;
    const keyword = searchText.trim().toLowerCase();
    const matchSearch =
      !keyword ||
      item.title.toLowerCase().includes(keyword) ||
      item.location.toLowerCase().includes(keyword);
    return matchCategory && matchSearch;
  });

  // Đồng bộ các ghim trên Google Map mỗi khi lọc hoặc đổi sự kiện chọn
  useEffect(() => {
    if (!isMapReady || !webViewRef.current) return;
    const payload = JSON.stringify(
      filteredEvents.map(({ id, category, color, lat, lng }) => ({ id, category, color, lat, lng }))
    );
    const selectedId = selectedEvent?.id || '';
    webViewRef.current.injectJavaScript(
      `window.updateMarkers(${payload}, "${selectedId}"); true;`
    );
  }, [isMapReady, activeCategory, searchText, selectedEvent]);

  // Nhận sự kiện bấm ghim từ WebView gửi ra
  const handleWebViewMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'SELECT_EVENT') {
        const found = EVENTS_DATA.find((item) => item.id === data.id);
        if (found) {
          setSelectedEvent(found);
          webViewRef.current?.injectJavaScript(
            `window.flyToLocation(${found.lat}, ${found.lng}); true;`
          );
        }
      }
    } catch (e) {
      // Bỏ qua nếu message không đúng định dạng JSON
    }
  };

  // Xử lý chọn danh mục
  const handleSelectCategory = (catId) => {
    setActiveCategory(catId);
    const firstMatch =
      catId === 'All'
        ? EVENTS_DATA[0]
        : EVENTS_DATA.find((item) => item.category === catId);

    if (firstMatch) {
      setSelectedEvent(firstMatch);
      webViewRef.current?.injectJavaScript(
        `window.flyToLocation(${firstMatch.lat}, ${firstMatch.lng}); true;`
      );
    }
  };

  // Xử lý nút GPS: lấy vị trí thực của thiết bị qua expo-location
  const handleLocateUser = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Thiếu quyền vị trí', 'Vui lòng cấp quyền GPS để xem vị trí của bạn trên bản đồ.');
        return;
      }

      const currentPos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = currentPos.coords;
      webViewRef.current?.injectJavaScript(
        `window.showUserLocation(${latitude}, ${longitude}); true;`
      );
    } catch (error) {
      Alert.alert('Lỗi GPS', 'Không thể lấy vị trí hiện tại. Hãy bật GPS trên thiết bị.');
    }
  };

  // Đổi lớp Google Maps: Đường phố -> Vệ tinh -> Địa hình
  const handleToggleMapType = () => {
    const nextIndex = (layerIndex + 1) % layerKeys.length;
    setLayerIndex(nextIndex);
    webViewRef.current?.injectJavaScript(
      `window.setMapLayer("${layerKeys[nextIndex]}"); true;`
    );
  };

  const handleToggleBookmark = (eventId) => {
    setBookmarkedIds((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  };

  const isSelectedBookmarked = selectedEvent && bookmarkedIds.includes(selectedEvent.id);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* 1. BẢN ĐỒ GOOGLE MAPS CHẠY TRONG WEBVIEW */}
      <WebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html: GOOGLE_MAP_HTML }}
        style={styles.map}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        mixedContentMode="always"
        onLoadEnd={() => setIsMapReady(true)}
        onMessage={handleWebViewMessage}
      />

      {/* 2. THANH TÌM KIẾM & BỘ LỌC DANH MỤC NỔI PHÍA TRÊN */}
      <SafeAreaView style={styles.topOverlay} pointerEvents="box-none">
        <View style={styles.topBar}>
          <View style={styles.searchBar}>
            <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.7}>
              <Ionicons name="chevron-back" size={22} color="#120D26" />
            </TouchableOpacity>
            <TextInput
              placeholder="Find for food or restaurant..."
              placeholderTextColor="#9B9B9B"
              style={styles.searchInput}
              value={searchText}
              onChangeText={setSearchText}
              returnKeyType="search"
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={() => setSearchText('')} style={styles.clearBtn}>
                <Ionicons name="close-circle" size={18} color="#9B9B9B" />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity style={styles.gpsBtn} onPress={handleLocateUser} activeOpacity={0.8}>
            <Ionicons name="locate" size={22} color="#5669FF" />
          </TouchableOpacity>
        </View>

        <View style={styles.categoryContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
                  onPress={() => handleSelectCategory(cat.id)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={cat.icon}
                    size={17}
                    color={isSelected ? '#FFFFFF' : cat.color}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[styles.categoryLabel, isSelected && styles.categoryLabelActive]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </SafeAreaView>

      {/* 3. NÚT ĐỔI LỚP GOOGLE MAPS */}
      <TouchableOpacity style={styles.layerFab} onPress={handleToggleMapType} activeOpacity={0.85}>
        <View style={styles.layerInnerCircle}>
          <Ionicons name="layers" size={18} color="#FFFFFF" />
        </View>
      </TouchableOpacity>

      {/* 4. THẺ SỰ KIỆN NỔI Ở ĐÁY MÀN HÌNH */}
      {selectedEvent && (
        <View style={styles.bottomCardWrapper}>
          <TouchableOpacity
            style={styles.bottomCard}
            activeOpacity={0.9}
            onPress={() => onEventPress?.(selectedEvent)}
          >
            <Image source={selectedEvent.image} style={styles.cardThumb} resizeMode="cover" />

            <View style={styles.cardBody}>
              <Text style={styles.cardTime}>{selectedEvent.time}</Text>
              <Text style={styles.cardTitle} numberOfLines={2}>
                {selectedEvent.title}
              </Text>
              <View style={styles.cardLocRow}>
                <Ionicons name="location-sharp" size={13} color="#747688" />
                <Text style={styles.cardLocText} numberOfLines={1}>
                  {selectedEvent.location}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.bookmarkBox}
              onPress={() => handleToggleBookmark(selectedEvent.id)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isSelectedBookmarked ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color="#EB5757"
              />
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E5E3DF',
  },
  map: {
    flex: 1,
  },

  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 28) + 8 : 8,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 12,
  },
  searchBar: {
    flex: 1,
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  backBtn: {
    paddingRight: 6,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 13,
    color: '#120D26',
  },
  clearBtn: {
    paddingLeft: 6,
  },
  gpsBtn: {
    width: 48,
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },

  categoryContainer: {
    marginTop: 14,
  },
  categoryScroll: {
    paddingHorizontal: 20,
    gap: 10,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 22,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  categoryChipActive: {
    backgroundColor: '#5669FF',
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#747688',
  },
  categoryLabelActive: {
    color: '#FFFFFF',
  },

  layerFab: {
    position: 'absolute',
    bottom: 124,
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  layerInnerCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#5669FF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  bottomCardWrapper: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
  },
  bottomCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  cardThumb: {
    width: 76,
    height: 76,
    borderRadius: 14,
  },
  cardBody: {
    flex: 1,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  cardTime: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5669FF',
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#120D26',
    lineHeight: 18,
    marginBottom: 6,
  },
  cardLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardLocText: {
    fontSize: 11,
    color: '#747688',
    marginLeft: 4,
    flex: 1,
  },
  bookmarkBox: {
    alignSelf: 'flex-start',
    padding: 4,
  },
});
