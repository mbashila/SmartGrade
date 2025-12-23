import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  Colors,
  Spacing,
  FontSizes,
  FontWeights,
} from "../constants/colors.jsx";

const { width } = Dimensions.get("window");

const HomeScreen = ({ navigation }) => {
  const quickActions = [
    {
      icon: "camera-outline",
      title: "Scan Test",
      description: "Scan bubble sheets and handwritten answers",
      color: Colors.primary,
    },
    {
      icon: "document-text-outline",
      title: "Scan MCQ Paper",
      description: "Extract MCQs from question papers",
      color: Colors.info,
    },
    {
      icon: "create-outline",
      title: "Scan Essay Paper",
      description: "Extract essay questions (short/long)",
      color: Colors.warning,
    },
    {
      icon: "chatbox-ellipses-outline",
      title: "Scan Phrase Paper",
      description: "Extract phrases (short/long)",
      color: Colors.success,
    },
    {
      icon: "add-circle-outline",
      title: "New Test",
      description: "Create a new test with answer key",
      color: Colors.success,
    },
    {
      icon: "analytics-outline",
      title: "View Results",
      description: "Check grades and analytics",
      color: Colors.info,
    },
    {
      icon: "cloud-upload-outline",
      title: "Export Data",
      description: "Export grades to CSV or Excel",
      color: Colors.warning,
    },
  ];

  const recentTests = [
    {
      id: 1,
      name: "Math Quiz - Chapter 5",
      date: "2024-01-15",
      students: 25,
      average: 85.2,
    },
    {
      id: 2,
      name: "Science Test - Unit 3",
      date: "2024-01-12",
      students: 30,
      average: 78.5,
    },
    {
      id: 3,
      name: "English Literature Quiz",
      date: "2024-01-10",
      students: 22,
      average: 92.1,
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning!</Text>
            <Text style={styles.userName}>Welcome back to SmartGrade</Text>
          </View>
          <TouchableOpacity style={styles.profileButton}>
            <Ionicons
              name="person-circle-outline"
              size={32}
              color={Colors.primary}
            />
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                style={styles.actionCard}
                onPress={() => {
                  if (action.title === "Scan Test") {
                    navigation.navigate("ScanTest");
                  } else if (action.title === "Scan MCQ Paper") {
                    navigation.navigate("ScanMCQ");
                  } else if (action.title === "Scan Essay Paper") {
                    navigation.navigate("ScanEssay");
                  } else if (action.title === "Scan Phrase Paper") {
                    navigation.navigate("ScanPhrase");
                  } else if (action.title === "New Test") {
                    navigation.navigate("NewTest");
                  } else if (action.title === "View Results") {
                    navigation.navigate("Results");
                  } else if (action.title === "Export Data") {
                    navigation.navigate("ExportScreen");
                  }
                }}
              >
                <View
                  style={[
                    styles.actionIcon,
                    { backgroundColor: action.color + "20" },
                  ]}
                >
                  <Ionicons name={action.icon} size={24} color={action.color} />
                </View>
                <Text style={styles.actionTitle}>{action.title}</Text>
                <Text style={styles.actionDescription}>
                  {action.description}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Tests */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Tests</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {recentTests.map((test) => (
            <TouchableOpacity key={test.id} style={styles.testCard}>
              <View style={styles.testInfo}>
                <Text style={styles.testName}>{test.name}</Text>
                <Text style={styles.testDate}>{test.date}</Text>
                <View style={styles.testStats}>
                  <View style={styles.statItem}>
                    <Ionicons
                      name="people-outline"
                      size={16}
                      color={Colors.textSecondary}
                    />
                    <Text style={styles.statText}>
                      {test.students} students
                    </Text>
                  </View>
                  <View style={styles.statItem}>
                    <Ionicons
                      name="trending-up-outline"
                      size={16}
                      color={Colors.success}
                    />
                    <Text style={[styles.statText, { color: Colors.success }]}>
                      {test.average}% avg
                    </Text>
                  </View>
                </View>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={Colors.textLight}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Statistics Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>This Week's Overview</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>12</Text>
              <Text style={styles.statLabel}>Tests Graded</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>287</Text>
              <Text style={styles.statLabel}>Students</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>84.2%</Text>
              <Text style={styles.statLabel}>Average Score</Text>
            </View>
          </View>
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  greeting: {
    fontSize: FontSizes.lg,
    color: Colors.textSecondary,
  },
  userName: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
  },
  profileButton: {
    padding: Spacing.sm,
  },
  section: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
  },
  viewAllText: {
    fontSize: FontSizes.md,
    color: Colors.primary,
    fontWeight: FontWeights.medium,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionCard: {
    width: (width - Spacing.lg * 2 - Spacing.md) / 2,
    backgroundColor: Colors.background,
    borderRadius: 16,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    alignItems: "center",
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  actionTitle: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
    textAlign: "center",
  },
  actionDescription: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 18,
  },
  testCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  testInfo: {
    flex: 1,
  },
  testName: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  testDate: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  testStats: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  statText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginLeft: Spacing.xs,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: Spacing.lg,
    marginHorizontal: Spacing.xs,
    alignItems: "center",
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: "center",
  },
});

export default HomeScreen;
