import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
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

const TestResultsScreen = ({ navigation, route }) => {
  const { testData, scannedSheets } = route.params || {};
  const [selectedTab, setSelectedTab] = useState("overview"); // overview, students, analytics

  useEffect(() => {
    if (!testData || !scannedSheets) {
      Alert.alert("Error", "No test data found", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    }
  }, [testData, scannedSheets, navigation]);

  const calculateStatistics = () => {
    if (!scannedSheets || scannedSheets.length === 0) return null;

    const totalStudents = scannedSheets.length;
    const totalScore = scannedSheets.reduce(
      (sum, sheet) => sum + sheet.score,
      0
    );
    const averageScore = totalScore / totalStudents;
    const averagePercentage =
      scannedSheets.reduce((sum, sheet) => sum + sheet.percentage, 0) /
      totalStudents;

    const highestScore = Math.max(...scannedSheets.map((sheet) => sheet.score));
    const lowestScore = Math.min(...scannedSheets.map((sheet) => sheet.score));

    const passCount = scannedSheets.filter(
      (sheet) => sheet.percentage >= 60
    ).length;
    const failCount = totalStudents - passCount;

    return {
      totalStudents,
      averageScore: Math.round(averageScore * 100) / 100,
      averagePercentage: Math.round(averagePercentage * 100) / 100,
      highestScore,
      lowestScore,
      passCount,
      failCount,
    };
  };

  const getGradeDistribution = () => {
    if (!scannedSheets) return [];

    const ranges = [
      { min: 90, max: 100, label: "A (90-100%)", color: Colors.success },
      { min: 80, max: 89, label: "B (80-89%)", color: Colors.info },
      { min: 70, max: 79, label: "C (70-79%)", color: Colors.warning },
      { min: 60, max: 69, label: "D (60-69%)", color: Colors.error },
      { min: 0, max: 59, label: "F (0-59%)", color: Colors.textSecondary },
    ];

    return ranges.map((range) => {
      const count = scannedSheets.filter(
        (sheet) =>
          sheet.percentage >= range.min && sheet.percentage <= range.max
      ).length;

      return {
        ...range,
        count,
        percentage:
          scannedSheets.length > 0 ? (count / scannedSheets.length) * 100 : 0,
      };
    });
  };

  const getQuestionAnalysis = () => {
    if (!testData || !scannedSheets) return [];

    const questionStats = [];
    for (let i = 0; i < testData.totalQuestions; i++) {
      const correctCount = scannedSheets.filter(
        (sheet) => sheet.results[i]?.isCorrect
      ).length;

      const totalCount = scannedSheets.length;
      const correctPercentage =
        totalCount > 0 ? (correctCount / totalCount) * 100 : 0;

      questionStats.push({
        question: i + 1,
        correctCount,
        totalCount,
        correctPercentage: Math.round(correctPercentage * 100) / 100,
        difficulty:
          correctPercentage >= 80
            ? "Easy"
            : correctPercentage >= 60
            ? "Medium"
            : "Hard",
      });
    }

    return questionStats;
  };

  const handleExportResults = () => {
    Alert.alert("Export Results", "Choose export format:", [
      { text: "Cancel", style: "cancel" },
      {
        text: "CSV",
        onPress: () =>
          navigation.navigate("ExportScreen", {
            testData,
            scannedSheets,
            format: "csv",
          }),
      },
      {
        text: "Excel",
        onPress: () =>
          navigation.navigate("ExportScreen", {
            testData,
            scannedSheets,
            format: "excel",
          }),
      },
      {
        text: "Google Sheets",
        onPress: () =>
          navigation.navigate("ExportScreen", {
            testData,
            scannedSheets,
            format: "google",
          }),
      },
    ]);
  };

  const stats = calculateStatistics();
  const gradeDistribution = getGradeDistribution();
  const questionAnalysis = getQuestionAnalysis();

  if (!testData || !scannedSheets) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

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
          <Text style={styles.title}>Test Results</Text>
          <TouchableOpacity
            style={styles.exportButton}
            onPress={handleExportResults}
          >
            <Ionicons
              name="download-outline"
              size={24}
              color={Colors.primary}
            />
          </TouchableOpacity>
        </View>

        {/* Test Info */}
        <View style={styles.testInfo}>
          <Text style={styles.testName}>{testData.name}</Text>
          <Text style={styles.testSubject}>{testData.subject}</Text>
          <Text style={styles.testDate}>
            {new Date(testData.date).toLocaleDateString()}
          </Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, selectedTab === "overview" && styles.activeTab]}
            onPress={() => setSelectedTab("overview")}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === "overview" && styles.activeTabText,
              ]}
            >
              Overview
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === "students" && styles.activeTab]}
            onPress={() => setSelectedTab("students")}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === "students" && styles.activeTabText,
              ]}
            >
              Students
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              selectedTab === "analytics" && styles.activeTab,
            ]}
            onPress={() => setSelectedTab("analytics")}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === "analytics" && styles.activeTabText,
              ]}
            >
              Analytics
            </Text>
          </TouchableOpacity>
        </View>

        {/* Overview Tab */}
        {selectedTab === "overview" && stats && (
          <View style={styles.tabContent}>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.totalStudents}</Text>
                <Text style={styles.statLabel}>Students</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>
                  {stats.averagePercentage}%
                </Text>
                <Text style={styles.statLabel}>Average</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.highestScore}</Text>
                <Text style={styles.statLabel}>Highest</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.lowestScore}</Text>
                <Text style={styles.statLabel}>Lowest</Text>
              </View>
            </View>

            <View style={styles.passFailCard}>
              <View style={styles.passFailItem}>
                <Text style={styles.passFailNumber}>{stats.passCount}</Text>
                <Text style={styles.passFailLabel}>Passed</Text>
              </View>
              <View style={styles.passFailItem}>
                <Text style={[styles.passFailNumber, { color: Colors.error }]}>
                  {stats.failCount}
                </Text>
                <Text style={styles.passFailLabel}>Failed</Text>
              </View>
            </View>

            <View style={styles.gradeDistribution}>
              <Text style={styles.sectionTitle}>Grade Distribution</Text>
              {gradeDistribution.map((grade, index) => (
                <View key={index} style={styles.gradeItem}>
                  <Text style={styles.gradeLabel}>{grade.label}</Text>
                  <View style={styles.gradeBarContainer}>
                    <View
                      style={[
                        styles.gradeBar,
                        {
                          width: `${grade.percentage}%`,
                          backgroundColor: grade.color,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.gradeCount}>{grade.count}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Students Tab */}
        {selectedTab === "students" && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Student Results</Text>
            {scannedSheets.map((sheet, index) => (
              <TouchableOpacity key={sheet.id} style={styles.studentCard}>
                <View style={styles.studentInfo}>
                  <Text style={styles.studentName}>{sheet.studentName}</Text>
                  <Text style={styles.studentScore}>
                    {sheet.correct}/{testData.totalQuestions} (
                    {sheet.percentage}%)
                  </Text>
                </View>
                <View style={styles.studentGrade}>
                  <Text
                    style={[
                      styles.gradeText,
                      {
                        color:
                          sheet.percentage >= 60
                            ? Colors.success
                            : Colors.error,
                      },
                    ]}
                  >
                    {sheet.percentage >= 90
                      ? "A"
                      : sheet.percentage >= 80
                      ? "B"
                      : sheet.percentage >= 70
                      ? "C"
                      : sheet.percentage >= 60
                      ? "D"
                      : "F"}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Analytics Tab */}
        {selectedTab === "analytics" && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Question Analysis</Text>
            {questionAnalysis.map((question, index) => (
              <View key={index} style={styles.questionCard}>
                <View style={styles.questionHeader}>
                  <Text style={styles.questionNumber}>
                    Q{question.question}
                  </Text>
                  <Text
                    style={[
                      styles.difficultyBadge,
                      {
                        backgroundColor:
                          question.difficulty === "Easy"
                            ? Colors.success + "20"
                            : question.difficulty === "Medium"
                            ? Colors.warning + "20"
                            : Colors.error + "20",
                        color:
                          question.difficulty === "Easy"
                            ? Colors.success
                            : question.difficulty === "Medium"
                            ? Colors.warning
                            : Colors.error,
                      },
                    ]}
                  >
                    {question.difficulty}
                  </Text>
                </View>
                <View style={styles.questionStats}>
                  <Text style={styles.questionStat}>
                    {question.correctCount}/{question.totalCount} correct
                  </Text>
                  <Text style={styles.questionPercentage}>
                    {question.correctPercentage}%
                  </Text>
                </View>
                <View style={styles.questionBarContainer}>
                  <View
                    style={[
                      styles.questionBar,
                      {
                        width: `${question.correctPercentage}%`,
                        backgroundColor:
                          question.correctPercentage >= 80
                            ? Colors.success
                            : question.correctPercentage >= 60
                            ? Colors.warning
                            : Colors.error,
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        )}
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
  exportButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
  },
  testInfo: {
    backgroundColor: Colors.backgroundSecondary,
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: 12,
    marginBottom: Spacing.lg,
  },
  testName: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  testSubject: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  testDate: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  tabContainer: {
    flexDirection: "row",
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    padding: Spacing.xs,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: "center",
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    color: Colors.textSecondary,
  },
  activeTabText: {
    color: Colors.textWhite,
  },
  tabContent: {
    paddingHorizontal: Spacing.lg,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  statCard: {
    width: (width - Spacing.lg * 2 - Spacing.sm) / 2,
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.lg,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: Spacing.sm,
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
  },
  passFailCard: {
    flexDirection: "row",
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  passFailItem: {
    flex: 1,
    alignItems: "center",
  },
  passFailNumber: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    color: Colors.success,
    marginBottom: Spacing.xs,
  },
  passFailLabel: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  gradeDistribution: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  gradeItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  gradeLabel: {
    width: 100,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  gradeBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    marginHorizontal: Spacing.sm,
  },
  gradeBar: {
    height: "100%",
    borderRadius: 4,
  },
  gradeCount: {
    width: 30,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: "right",
  },
  studentCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.lg,
    borderRadius: 12,
    marginBottom: Spacing.sm,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  studentScore: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  studentGrade: {
    alignItems: "center",
  },
  gradeText: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
  },
  questionCard: {
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.lg,
    borderRadius: 12,
    marginBottom: Spacing.sm,
  },
  questionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  questionNumber: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
  },
  difficultyBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.medium,
  },
  questionStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  questionStat: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  questionPercentage: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
  },
  questionBarContainer: {
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 3,
  },
  questionBar: {
    height: "100%",
    borderRadius: 3,
  },
});

export default TestResultsScreen;
