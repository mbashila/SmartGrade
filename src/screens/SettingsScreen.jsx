import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
  Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  Colors,
  Spacing,
  FontSizes,
  FontWeights,
} from "../constants/colors.jsx";
import { useApp } from "../context/AppContext.js";

const SettingsScreen = ({ navigation }) => {
  const { user, signOut } = useApp();
  const [settings, setSettings] = useState({
    notifications: true,
    autoSave: true,
    darkMode: false,
    soundEffects: true,
    hapticFeedback: true,
    analytics: true,
  });

  const [userInfo, setUserInfo] = useState({
    name: user?.displayName || "User",
    email: user?.email || "user@example.com",
    school: "Example High School",
  });

  const toggleSetting = (setting) => {
    setSettings((prev) => ({
      ...prev,
      [setting]: !prev[setting],
    }));
  };

  const handleEditProfile = () => {
    Alert.alert("Edit Profile", "Profile editing functionality coming soon!");
  };

  const handleChangePassword = () => {
    Alert.alert(
      "Change Password",
      "Password change functionality coming soon!"
    );
  };

  const handleExportData = () => {
    Alert.alert("Export Data", "Data export functionality coming soon!");
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "Are you sure you want to delete your account? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () =>
            Alert.alert("Account Deleted", "Your account has been deleted."),
        },
      ]
    );
  };

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        onPress: async () => {
          const result = await signOut();
          if (!result.success) {
            Alert.alert("Error", result.error);
          }
          // Navigation will be handled automatically by AppNavigator
        },
      },
    ]);
  };

  const SettingItem = ({
    icon,
    title,
    description,
    onPress,
    rightComponent,
  }) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
      <View style={styles.settingLeft}>
        <View style={styles.settingIcon}>
          <Ionicons name={icon} size={20} color={Colors.primary} />
        </View>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>{title}</Text>
          {description && (
            <Text style={styles.settingDescription}>{description}</Text>
          )}
        </View>
      </View>
      {rightComponent}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Settings</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile</Text>
          <View style={styles.profileCard}>
            <View style={styles.profileInfo}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={32} color={Colors.textWhite} />
              </View>
              <View style={styles.profileDetails}>
                <Text style={styles.profileName}>{userInfo.name}</Text>
                <Text style={styles.profileEmail}>{userInfo.email}</Text>
                <Text style={styles.profileSchool}>{userInfo.school}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.editButton}
              onPress={handleEditProfile}
            >
              <Ionicons
                name="create-outline"
                size={20}
                color={Colors.primary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.settingsGroup}>
            <SettingItem
              icon="key-outline"
              title="Change Password"
              description="Update your account password"
              onPress={handleChangePassword}
              rightComponent={
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={Colors.textLight}
                />
              }
            />
            <SettingItem
              icon="download-outline"
              title="Export Data"
              description="Download your test data"
              onPress={handleExportData}
              rightComponent={
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={Colors.textLight}
                />
              }
            />
            <SettingItem
              icon="trash-outline"
              title="Delete Account"
              description="Permanently delete your account"
              onPress={handleDeleteAccount}
              rightComponent={
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={Colors.error}
                />
              }
            />
          </View>
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Settings</Text>
          <View style={styles.settingsGroup}>
            <SettingItem
              icon="notifications-outline"
              title="Notifications"
              description="Receive test reminders and updates"
              rightComponent={
                <Switch
                  value={settings.notifications}
                  onValueChange={() => toggleSetting("notifications")}
                  trackColor={{ false: Colors.border, true: Colors.primary }}
                  thumbColor={
                    settings.notifications ? Colors.textWhite : Colors.textLight
                  }
                />
              }
            />
            <SettingItem
              icon="save-outline"
              title="Auto Save"
              description="Automatically save test progress"
              rightComponent={
                <Switch
                  value={settings.autoSave}
                  onValueChange={() => toggleSetting("autoSave")}
                  trackColor={{ false: Colors.border, true: Colors.primary }}
                  thumbColor={
                    settings.autoSave ? Colors.textWhite : Colors.textLight
                  }
                />
              }
            />
            <SettingItem
              icon="moon-outline"
              title="Dark Mode"
              description="Use dark theme"
              rightComponent={
                <Switch
                  value={settings.darkMode}
                  onValueChange={() => toggleSetting("darkMode")}
                  trackColor={{ false: Colors.border, true: Colors.primary }}
                  thumbColor={
                    settings.darkMode ? Colors.textWhite : Colors.textLight
                  }
                />
              }
            />
            <SettingItem
              icon="volume-high-outline"
              title="Sound Effects"
              description="Play sounds for actions"
              rightComponent={
                <Switch
                  value={settings.soundEffects}
                  onValueChange={() => toggleSetting("soundEffects")}
                  trackColor={{ false: Colors.border, true: Colors.primary }}
                  thumbColor={
                    settings.soundEffects ? Colors.textWhite : Colors.textLight
                  }
                />
              }
            />
            <SettingItem
              icon="phone-portrait-outline"
              title="Haptic Feedback"
              description="Vibrate on touch"
              rightComponent={
                <Switch
                  value={settings.hapticFeedback}
                  onValueChange={() => toggleSetting("hapticFeedback")}
                  trackColor={{ false: Colors.border, true: Colors.primary }}
                  thumbColor={
                    settings.hapticFeedback
                      ? Colors.textWhite
                      : Colors.textLight
                  }
                />
              }
            />
          </View>
        </View>

        {/* Privacy & Data */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy & Data</Text>
          <View style={styles.settingsGroup}>
            <SettingItem
              icon="analytics-outline"
              title="Analytics"
              description="Help improve the app with usage data"
              rightComponent={
                <Switch
                  value={settings.analytics}
                  onValueChange={() => toggleSetting("analytics")}
                  trackColor={{ false: Colors.border, true: Colors.primary }}
                  thumbColor={
                    settings.analytics ? Colors.textWhite : Colors.textLight
                  }
                />
              }
            />
            <SettingItem
              icon="shield-checkmark-outline"
              title="Privacy Policy"
              description="Read our privacy policy"
              onPress={() =>
                Alert.alert("Privacy Policy", "Privacy policy coming soon!")
              }
              rightComponent={
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={Colors.textLight}
                />
              }
            />
            <SettingItem
              icon="document-text-outline"
              title="Terms of Service"
              description="Read our terms of service"
              onPress={() =>
                Alert.alert("Terms of Service", "Terms of service coming soon!")
              }
              rightComponent={
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={Colors.textLight}
                />
              }
            />
          </View>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.settingsGroup}>
            <SettingItem
              icon="information-circle-outline"
              title="App Version"
              description="1.0.0"
              rightComponent={<Text style={styles.versionText}>1.0.0</Text>}
            />
            <SettingItem
              icon="help-circle-outline"
              title="Help & Support"
              description="Get help and contact support"
              onPress={() =>
                Alert.alert("Help & Support", "Support coming soon!")
              }
              rightComponent={
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={Colors.textLight}
                />
              }
            />
            <SettingItem
              icon="star-outline"
              title="Rate App"
              description="Rate us on the App Store"
              onPress={() =>
                Alert.alert("Rate App", "Rating functionality coming soon!")
              }
              rightComponent={
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={Colors.textLight}
                />
              }
            />
          </View>
        </View>

        {/* Sign Out */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.signOutButton}
            onPress={handleSignOut}
          >
            <Ionicons name="log-out-outline" size={20} color={Colors.error} />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: Spacing.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
  },
  placeholder: {
    width: 40,
  },
  section: {
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  profileCard: {
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.lg,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  profileInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  profileDetails: {
    flex: 1,
  },
  profileName: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  profileEmail: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  profileSchool: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
  },
  settingsGroup: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    overflow: "hidden",
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  settingDescription: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  versionText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  signOutButton: {
    backgroundColor: Colors.backgroundSecondary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderRadius: 12,
  },
  signOutText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.error,
    marginLeft: Spacing.sm,
  },
});

export default SettingsScreen;
