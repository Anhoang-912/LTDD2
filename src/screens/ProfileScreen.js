import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
  StatusBar,
  Platform,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';

// Danh sách sở thích mặc định theo giao diện EventHub
const ALL_INTERESTS = [
  { id: '1', label: 'Games Online', color: '#6B7AED' },
  { id: '2', label: 'Concert', color: '#EE544A' },
  { id: '3', label: 'Music', color: '#FF8D5D' },
  { id: '4', label: 'Art', color: '#7D67EE' },
  { id: '5', label: 'Movie', color: '#29D697' },
  { id: '6', label: 'Others', color: '#39D1F2' },
];

export default function ProfileScreen({ onBack, userName = 'Ashfak Sayem' }) {
  const [displayName, setDisplayName] = useState(userName);
  const [aboutText, setAboutText] = useState(
    'Enjoy your favorite dishe and a lovely your friends and family and have a great time. Food from local food trucks will be available for purchase.'
  );
  const [showFullAbout, setShowFullAbout] = useState(false);

  // Danh sách ID các sở thích đang được chọn
  const [selectedInterests, setSelectedInterests] = useState(['1', '2', '3', '4', '5', '6']);
  const [isEditingInterest, setIsEditingInterest] = useState(false);

  // Trạng thái mở Modal chỉnh sửa thông tin cá nhân
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [tempName, setTempName] = useState(displayName);
  const [tempAbout, setTempAbout] = useState(aboutText);

  // Bật / tắt một sở thích khi đang ở chế độ Change
  const toggleInterest = (id) => {
    if (!isEditingInterest) return;
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Lưu thông tin sau khi chỉnh sửa trong Modal
  const handleSaveProfile = () => {
    if (tempName.trim()) {
      setDisplayName(tempName.trim());
    }
    if (tempAbout.trim()) {
      setAboutText(tempAbout.trim());
    }
    setIsEditModalVisible(false);
  };

  // Mở Modal và nạp dữ liệu hiện tại
  const openEditModal = () => {
    setTempName(displayName);
    setTempAbout(aboutText);
    setIsEditModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* 1. THANH HEADER TRÊN CÙNG */}
      <SafeAreaView style={styles.safeHeader}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color="#120D26" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={styles.headerSpacer} />
        </View>
      </SafeAreaView>

      {/* 2. NỘI DUNG CHÍNH */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
        {/* Ảnh đại diện và tên */}
        <View style={styles.profileTop}>
          <Image
            source={require('../assets/image/ashfak.png')}
            style={styles.avatar}
            resizeMode="cover"
          />
          <Text style={styles.nameText}>{displayName}</Text>

          {/* Thống kê Following & Followers */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>350</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statBox}>
              <Text style={styles.statNumber}>346</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
          </View>

          {/* Nút Edit Profile */}
          <TouchableOpacity style={styles.editBtn} onPress={openEditModal} activeOpacity={0.8}>
            <Feather name="edit" size={18} color="#5669FF" style={{ marginRight: 8 }} />
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Mục About Me */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Me</Text>
          <Text style={styles.aboutText} numberOfLines={showFullAbout ? undefined : 3}>
            {aboutText}
          </Text>
          <TouchableOpacity onPress={() => setShowFullAbout(!showFullAbout)} activeOpacity={0.7}>
            <Text style={styles.readMoreText}>
              {showFullAbout ? 'Read Less' : 'Read More'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Mục Interest */}
        <View style={styles.section}>
          <View style={styles.interestHeader}>
            <Text style={styles.sectionTitle}>Interest</Text>
            <TouchableOpacity
              style={styles.changeBtn}
              onPress={() => setIsEditingInterest(!isEditingInterest)}
              activeOpacity={0.8}
            >
              <Feather
                name={isEditingInterest ? 'check' : 'edit-2'}
                size={12}
                color="#5669FF"
                style={{ marginRight: 5 }}
              />
              <Text style={styles.changeBtnText}>
                {isEditingInterest ? 'DONE' : 'CHANGE'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Danh sách thẻ sở thích */}
          <View style={styles.interestWrap}>
            {ALL_INTERESTS.map((item) => {
              const isSelected = selectedInterests.includes(item.id);
              // Khi không chỉnh sửa, chỉ hiển thị các sở thích đã chọn
              if (!isEditingInterest && !isSelected) return null;

              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={isEditingInterest ? 0.7 : 1}
                  onPress={() => toggleInterest(item.id)}
                  style={[
                    styles.interestChip,
                    { backgroundColor: isSelected ? item.color : '#E9ECF2' },
                  ]}
                >
                  <Text
                    style={[
                      styles.interestText,
                      !isSelected && { color: '#747688' },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* 3. MODAL CHỈNH SỬA THÔNG TIN CÁ NHÂN */}
      <Modal visible={isEditModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Profile</Text>

            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.modalInput}
              value={tempName}
              onChangeText={setTempName}
              placeholder="Nhập tên của bạn"
            />

            <Text style={styles.inputLabel}>About Me</Text>
            <TextInput
              style={[styles.modalInput, styles.modalTextarea]}
              value={tempAbout}
              onChangeText={setTempAbout}
              placeholder="Giới thiệu bản thân"
              multiline
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setIsEditModalVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  safeHeader: {
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 28) + 8 : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#120D26',
  },
  headerSpacer: {
    width: 36,
  },

  scrollBody: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  profileTop: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 28,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#EAEAEA',
    marginBottom: 16,
  },
  nameText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#120D26',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
  },
  statBox: {
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  statNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: '#120D26',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: '#747688',
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#DDDDDD',
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#5669FF',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 22,
  },
  editBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5669FF',
  },

  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#120D26',
    marginBottom: 10,
  },
  aboutText: {
    fontSize: 15,
    lineHeight: 24,
    color: '#3C3E56',
  },
  readMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5669FF',
    marginTop: 6,
  },

  interestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  changeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF0FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  changeBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5669FF',
  },
  interestWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  interestChip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 18,
  },
  interestText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  // Style cho Modal chỉnh sửa
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#120D26',
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#747688',
    marginBottom: 6,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#E4DFDF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#120D26',
    marginBottom: 14,
  },
  modalTextarea: {
    height: 90,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 6,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#F1F2F6',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#747688',
  },
  saveBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#5669FF',
  },
  saveText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
