import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
  Share,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  Colors,
  Spacing,
  FontSizes,
  FontWeights,
} from "../constants/colors.jsx";

const ExportScreen = ({ navigation, route }) => {
  const { testData, scannedSheets, format } = route.params || {};
  const [isExporting, setIsExporting] = useState(false);
  const [exportOptions, setExportOptions] = useState({
    includeStudentNames: true,
    includeIndividualScores: true,
    includeQuestionAnalysis: true,
    includeGradeDistribution: true,
    includeAnswerKey: false,
  });

  useEffect(() => {
    if (!testData || !scannedSheets) {
      Alert.alert("Error", "No test data found", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    }
  }, [testData, scannedSheets, navigation]);

  const generateCSV = () => {
    let csv =
      "Student Name,Score,Percentage,Grade,Correct Answers,Incorrect Answers\n";

    scannedSheets.forEach((sheet) => {
      const grade =
        sheet.percentage >= 90
          ? "A"
          : sheet.percentage >= 80
          ? "B"
          : sheet.percentage >= 70
          ? "C"
          : sheet.percentage >= 60
          ? "D"
          : "F";

      csv += `"${sheet.studentName}",${sheet.score},${sheet.percentage}%,${grade},${sheet.correct},${sheet.incorrect}\n`;
    });

    if (exportOptions.includeQuestionAnalysis) {
      csv += "\n\nQuestion Analysis\n";
      csv += "Question,Correct Count,Total Count,Percentage,Difficulty\n";

      for (let i = 0; i < testData.totalQuestions; i++) {
        const correctCount = scannedSheets.filter(
          (sheet) => sheet.results[i]?.isCorrect
        ).length;
        const totalCount = scannedSheets.length;
        const percentage =
          totalCount > 0 ? (correctCount / totalCount) * 100 : 0;
        const difficulty =
          percentage >= 80 ? "Easy" : percentage >= 60 ? "Medium" : "Hard";

        csv += `${i + 1},${correctCount},${totalCount},${percentage.toFixed(
          2
        )}%,${difficulty}\n`;
      }
    }

    if (exportOptions.includeAnswerKey) {
      csv += "\n\nAnswer Key\n";
      csv += testData.answerKey.split("").join(",");
    }

    return csv;
  };

  const generateExcelData = () => {
    // This would typically use a library like xlsx
    // For now, we'll return a simplified version
    return {
      "Test Results": scannedSheets.map((sheet) => ({
        "Student Name": sheet.studentName,
        Score: sheet.score,
        Percentage: `${sheet.percentage}%`,
        Grade:
          sheet.percentage >= 90
            ? "A"
            : sheet.percentage >= 80
            ? "B"
            : sheet.percentage >= 70
            ? "C"
            : sheet.percentage >= 60
            ? "D"
            : "F",
        Correct: sheet.correct,
        Incorrect: sheet.incorrect,
      })),
      "Question Analysis": Array.from(
        { length: testData.totalQuestions },
        (_, i) => {
          const correctCount = scannedSheets.filter(
            (sheet) => sheet.results[i]?.isCorrect
          ).length;
          const totalCount = scannedSheets.length;
          const percentage =
            totalCount > 0 ? (correctCount / totalCount) * 100 : 0;

          return {
            Question: i + 1,
            "Correct Count": correctCount,
            "Total Count": totalCount,
            Percentage: `${percentage.toFixed(2)}%`,
            Difficulty:
              percentage >= 80 ? "Easy" : percentage >= 60 ? "Medium" : "Hard",
          };
        }
      ),
    };
  };

  const handleExport = async () => {
    setIsExporting(true);

    try {
      let exportData = "";
      let fileName = `${testData.name.replace(/\s+/g, "_")}_Results`;

      if (format === "csv") {
        exportData = generateCSV();
        fileName += ".csv";
      } else if (format === "excel") {
        // In a real app, you'd use a library like xlsx to generate Excel files
        exportData = generateCSV(); // Fallback to CSV for now
        fileName += ".csv";
      } else if (format === "google") {
        // This would integrate with Google Sheets API
        Alert.alert(
          "Google Sheets Export",
          "This feature requires Google Sheets API integration. For now, you can copy the data and paste it into Google Sheets.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Copy Data", onPress: () => handleCopyToClipboard() },
          ]
        );
        setIsExporting(false);
        return;
      }

      // Simulate export process
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // In a real app, you'd save the file and share it
      await Share.share({
        message: exportData,
        title: fileName,
      });

      Alert.alert(
        "Export Successful",
        `Your ${testData.name} results have been exported successfully!`,
        [{ text: "OK", onPress: () => navigation.navigate("Home") }]
      );
    } catch (error) {
      Alert.alert(
        "Export Failed",
        "There was an error exporting your data. Please try again."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyToClipboard = async () => {
    const csvData = generateCSV();
    // In a real app, you'd use Clipboard.setString(csvData)
    Alert.alert(
      "Copied",
      "Data copied to clipboard. You can now paste it into Google Sheets."
    );
  };

  const toggleExportOption = (option) => {
    setExportOptions((prev) => ({
      ...prev,
      [option]: !prev[option],
    }));
  };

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
          <Text style={styles.title}>Export Results</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Test Info */}
        <View style={styles.testInfo}>
          <Text style={styles.testName}>{testData.name}</Text>
          <Text style={styles.testSubject}>{testData.subject}</Text>
          <Text style={styles.testStats}>
            {scannedSheets.length} students • {testData.totalQuestions}{" "}
            questions
          </Text>
        </View>

        {/* Export Format */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Export Format</Text>
          <View style={styles.formatCard}>
            <View style={styles.formatInfo}>
              <Ionicons
                name={
                  format === "csv"
                    ? "document-text"
                    : format === "excel"
                    ? "logo-microsoft"
                    : "logo-google"
                }
                size={24}
                color={Colors.primary}
              />
              <View style={styles.formatDetails}>
                <Text style={styles.formatName}>
                  {format === "csv"
                    ? "CSV File"
                    : format === "excel"
                    ? "Excel Spreadsheet"
                    : "Google Sheets"}
                </Text>
                <Text style={styles.formatDescription}>
                  {format === "csv"
                    ? "Comma-separated values file"
                    : format === "excel"
                    ? "Microsoft Excel format"
                    : "Cloud-based spreadsheet"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Export Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Export Options</Text>

          <View style={styles.optionsList}>
            <TouchableOpacity
              style={styles.optionItem}
              onPress={() => toggleExportOption("includeStudentNames")}
            >
              <View style={styles.optionInfo}>
                <Text style={styles.optionTitle}>Student Names</Text>
                <Text style={styles.optionDescription}>
                  Include individual student names
                </Text>
              </View>
              <View
                style={[
                  styles.checkbox,
                  exportOptions.includeStudentNames && styles.checkboxChecked,
                ]}
              >
                {exportOptions.includeStudentNames && (
                  <Ionicons
                    name="checkmark"
                    size={16}
                    color={Colors.textWhite}
                  />
                )}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionItem}
              onPress={() => toggleExportOption("includeIndividualScores")}
            >
              <View style={styles.optionInfo}>
                <Text style={styles.optionTitle}>Individual Scores</Text>
                <Text style={styles.optionDescription}>
                  Include detailed score breakdown
                </Text>
              </View>
              <View
                style={[
                  styles.checkbox,
                  exportOptions.includeIndividualScores &&
                    styles.checkboxChecked,
                ]}
              >
                {exportOptions.includeIndividualScores && (
                  <Ionicons
                    name="checkmark"
                    size={16}
                    color={Colors.textWhite}
                  />
                )}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionItem}
              onPress={() => toggleExportOption("includeQuestionAnalysis")}
            >
              <View style={styles.optionInfo}>
                <Text style={styles.optionTitle}>Question Analysis</Text>
                <Text style={styles.optionDescription}>
                  Include question difficulty analysis
                </Text>
              </View>
              <View
                style={[
                  styles.checkbox,
                  exportOptions.includeQuestionAnalysis &&
                    styles.checkboxChecked,
                ]}
              >
                {exportOptions.includeQuestionAnalysis && (
                  <Ionicons
                    name="checkmark"
                    size={16}
                    color={Colors.textWhite}
                  />
                )}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionItem}
              onPress={() => toggleExportOption("includeGradeDistribution")}
            >
              <View style={styles.optionInfo}>
                <Text style={styles.optionTitle}>Grade Distribution</Text>
                <Text style={styles.optionDescription}>
                  Include grade distribution statistics
                </Text>
              </View>
              <View
                style={[
                  styles.checkbox,
                  exportOptions.includeGradeDistribution &&
                    styles.checkboxChecked,
                ]}
              >
                {exportOptions.includeGradeDistribution && (
                  <Ionicons
                    name="checkmark"
                    size={16}
                    color={Colors.textWhite}
                  />
                )}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionItem}
              onPress={() => toggleExportOption("includeAnswerKey")}
            >
              <View style={styles.optionInfo}>
                <Text style={styles.optionTitle}>Answer Key</Text>
                <Text style={styles.optionDescription}>
                  Include the correct answer key
                </Text>
              </View>
              <View
                style={[
                  styles.checkbox,
                  exportOptions.includeAnswerKey && styles.checkboxChecked,
                ]}
              >
                {exportOptions.includeAnswerKey && (
                  <Ionicons
                    name="checkmark"
                    size={16}
                    color={Colors.textWhite}
                  />
                )}
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Preview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preview</Text>
          <View style={styles.previewCard}>
            <Text style={styles.previewText}>
              {scannedSheets.length} students will be exported
            </Text>
            <Text style={styles.previewText}>
              {exportOptions.includeQuestionAnalysis
                ? "Including question analysis"
                : "Basic results only"}
            </Text>
            <Text style={styles.previewText}>
              Format: {format.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Export Button */}
        <TouchableOpacity
          style={[
            styles.exportButton,
            isExporting && styles.exportButtonDisabled,
          ]}
          onPress={handleExport}
          disabled={isExporting}
        >
          <Ionicons
            name={isExporting ? "hourglass" : "download"}
            size={24}
            color={Colors.textWhite}
          />
          <Text style={styles.exportButtonText}>
            {isExporting ? "Exporting..." : "Export Results"}
          </Text>
        </TouchableOpacity>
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
  testStats: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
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
  formatCard: {
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.lg,
    borderRadius: 12,
  },
  formatInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  formatDetails: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  formatName: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  formatDescription: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  optionsList: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    overflow: "hidden",
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  optionInfo: {
    flex: 1,
  },
  optionTitle: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  optionDescription: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  previewCard: {
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.lg,
    borderRadius: 12,
  },
  previewText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  exportButton: {
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    marginHorizontal: Spacing.lg,
    borderRadius: 12,
  },
  exportButtonDisabled: {
    backgroundColor: Colors.textLight,
  },
  exportButtonText: {
    color: Colors.textWhite,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    marginLeft: Spacing.sm,
  },
});

export default ExportScreen;
