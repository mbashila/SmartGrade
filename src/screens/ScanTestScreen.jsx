import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
  Image,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  Colors,
  Spacing,
  FontSizes,
  FontWeights,
} from "../constants/colors.jsx";
import authService from "../services/authService";
import { API_ENDPOINTS } from "../config/api";

const { width, height } = Dimensions.get("window");

const ScanTestScreen = ({ navigation, route }) => {
  const { testData } = route.params || {};
  const [isScanning, setIsScanning] = useState(false);
  const [scannedSheets, setScannedSheets] = useState([]);
  const [currentSheet, setCurrentSheet] = useState(null);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (!testData) {
      Alert.alert("Error", "No test data found", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    }
  }, [testData, navigation]);

  const handleStartScanning = () => {
    setIsScanning(true);
    // Simulate camera opening
    setTimeout(() => {
      Alert.alert(
        "Camera Ready",
        "Position the answer sheet within the frame and tap to capture",
        [
          { text: "Cancel", onPress: () => setIsScanning(false) },
          { text: "Capture", onPress: handleCaptureSheet },
        ]
      );
    }, 1000);
  };

  const handleCaptureSheet = () => {
    // Simulate sheet processing
    const mockSheet = {
      id: Date.now(),
      studentName: `Student ${scannedSheets.length + 1}`,
      answers: generateMockAnswers(),
      score: 0,
      percentage: 0,
      timestamp: new Date().toISOString(),
    };

    // Simulate processing time
    setTimeout(async () => {
      const processedSheet = await processAnswerSheet(mockSheet);
      setScannedSheets((prev) => [...prev, processedSheet]);
      setCurrentSheet(processedSheet);
      setIsScanning(false);
      setShowResults(true);
    }, 2000);
  };

  const generateMockAnswers = () => {
    const answers = ["A", "B", "C", "D", "E"];
    return Array.from(
      { length: testData.totalQuestions },
      () => answers[Math.floor(Math.random() * answers.length)]
    );
  };

  const processAnswerSheet = async (sheet) => {
    let correct = 0;
    const results = [];

    for (let i = 0; i < testData.totalQuestions; i++) {
      const studentAnswer = sheet.answers[i];
      const correctAnswer = testData.answerKey[i];
      const isCorrect = studentAnswer === correctAnswer;

      if (isCorrect) correct++;

      results.push({
        question: i + 1,
        studentAnswer,
        correctAnswer,
        isCorrect,
      });
    }

    const score = correct * testData.scoring.correct;
    const percentage = (correct / testData.totalQuestions) * 100;

    try {
      await authService.initialize();
      await authService.apiRequest(API_ENDPOINTS.RESULTS.CREATE, {
        method: "POST",
        body: {
          test: testData.testId || testData.id,
          studentName: sheet.studentName,
          answers: sheet.answers,
        },
      });
    } catch (e) {
      // swallow network errors here; UI still shows local computation
    }

    return {
      ...sheet,
      score: Math.round(score * 100) / 100,
      percentage: Math.round(percentage * 100) / 100,
      correct,
      incorrect: testData.totalQuestions - correct,
      results,
    };
  };

  const handleContinueScanning = () => {
    setShowResults(false);
    setCurrentSheet(null);
  };

  const handleFinishScanning = () => {
    Alert.alert(
      "Scanning Complete",
      `Successfully scanned ${scannedSheets.length} answer sheets. Would you like to view the results?`,
      [
        { text: "Scan More", onPress: () => setShowResults(false) },
        {
          text: "View Results",
          onPress: () =>
            navigation.navigate("TestResults", {
              testData,
              scannedSheets,
            }),
        },
      ]
    );
  };

  const handleRetakePhoto = () => {
    setShowResults(false);
    setCurrentSheet(null);
  };

  if (!testData) {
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
          <Text style={styles.title}>Scan Test</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Test Info */}
        <View style={styles.testInfo}>
          <Text style={styles.testName}>{testData.name}</Text>
          <Text style={styles.testSubject}>{testData.subject}</Text>
          <Text style={styles.testQuestions}>
            {testData.totalQuestions} Questions
          </Text>
        </View>

        {!isScanning && !showResults && (
          <View style={styles.scanSection}>
            <View style={styles.cameraPlaceholder}>
              <Ionicons
                name="camera-outline"
                size={80}
                color={Colors.textLight}
              />
              <Text style={styles.cameraText}>Position answer sheet here</Text>
            </View>

            <TouchableOpacity
              style={styles.scanButton}
              onPress={handleStartScanning}
            >
              <Ionicons name="camera" size={24} color={Colors.textWhite} />
              <Text style={styles.scanButtonText}>Start Scanning</Text>
            </TouchableOpacity>

            <View style={styles.instructions}>
              <Text style={styles.instructionsTitle}>
                Scanning Instructions:
              </Text>
              <Text style={styles.instructionText}>• Ensure good lighting</Text>
              <Text style={styles.instructionText}>
                • Keep the sheet flat and straight
              </Text>
              <Text style={styles.instructionText}>
                • Position all bubbles within the frame
              </Text>
              <Text style={styles.instructionText}>
                • Hold steady while capturing
              </Text>
            </View>
          </View>
        )}

        {isScanning && (
          <View style={styles.scanningSection}>
            <View style={styles.scanningIndicator}>
              <Ionicons name="scan" size={60} color={Colors.primary} />
              <Text style={styles.scanningText}>Processing...</Text>
            </View>
          </View>
        )}

        {showResults && currentSheet && (
          <View style={styles.resultsSection}>
            <Text style={styles.resultsTitle}>Scan Results</Text>

            <View style={styles.studentInfo}>
              <Text style={styles.studentName}>{currentSheet.studentName}</Text>
              <Text style={styles.scoreText}>
                {currentSheet.correct}/{testData.totalQuestions} correct
              </Text>
              <Text style={styles.percentageText}>
                {currentSheet.percentage}%
              </Text>
            </View>

            <View style={styles.answerGrid}>
              {currentSheet.results.map((result, index) => (
                <View
                  key={index}
                  style={[
                    styles.answerItem,
                    {
                      backgroundColor: result.isCorrect
                        ? Colors.success + "20"
                        : Colors.error + "20",
                    },
                  ]}
                >
                  <Text style={styles.questionNumber}>{result.question}</Text>
                  <Text
                    style={[
                      styles.answerLetter,
                      {
                        color: result.isCorrect ? Colors.success : Colors.error,
                      },
                    ]}
                  >
                    {result.studentAnswer}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.resultActions}>
              <TouchableOpacity
                style={styles.retakeButton}
                onPress={handleRetakePhoto}
              >
                <Ionicons
                  name="refresh"
                  size={20}
                  color={Colors.textSecondary}
                />
                <Text style={styles.retakeButtonText}>Retake</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.continueButton}
                onPress={handleContinueScanning}
              >
                <Ionicons name="add" size={20} color={Colors.textWhite} />
                <Text style={styles.continueButtonText}>Continue Scanning</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {scannedSheets.length > 0 && !showResults && (
          <View style={styles.summarySection}>
            <Text style={styles.summaryTitle}>Scanning Summary</Text>
            <Text style={styles.summaryText}>
              {scannedSheets.length} sheet
              {scannedSheets.length !== 1 ? "s" : ""} scanned
            </Text>

            <TouchableOpacity
              style={styles.finishButton}
              onPress={handleFinishScanning}
            >
              <Text style={styles.finishButtonText}>Finish & View Results</Text>
            </TouchableOpacity>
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
  testQuestions: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  scanSection: {
    paddingHorizontal: Spacing.lg,
  },
  cameraPlaceholder: {
    height: height * 0.4,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  cameraText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },
  scanButton: {
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderRadius: 12,
    marginBottom: Spacing.lg,
  },
  scanButtonText: {
    color: Colors.textWhite,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    marginLeft: Spacing.sm,
  },
  instructions: {
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.lg,
    borderRadius: 12,
  },
  instructionsTitle: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  instructionText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  scanningSection: {
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
  },
  scanningIndicator: {
    alignItems: "center",
    paddingVertical: Spacing.xxl,
  },
  scanningText: {
    fontSize: FontSizes.lg,
    color: Colors.primary,
    marginTop: Spacing.md,
  },
  resultsSection: {
    paddingHorizontal: Spacing.lg,
  },
  resultsTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  studentInfo: {
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.lg,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  studentName: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  scoreText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  percentageText: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    color: Colors.primary,
  },
  answerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  answerItem: {
    width: (width - Spacing.lg * 2 - Spacing.sm * 4) / 5,
    aspectRatio: 1,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  questionNumber: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
  },
  answerLetter: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
  },
  resultActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  retakeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.backgroundSecondary,
    paddingVertical: Spacing.md,
    borderRadius: 12,
    marginRight: Spacing.sm,
  },
  retakeButtonText: {
    color: Colors.textSecondary,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    marginLeft: Spacing.xs,
  },
  continueButton: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: 12,
    marginLeft: Spacing.sm,
  },
  continueButtonText: {
    color: Colors.textWhite,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    marginLeft: Spacing.xs,
  },
  summarySection: {
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
  },
  summaryTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  summaryText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  finishButton: {
    backgroundColor: Colors.success,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: 12,
  },
  finishButtonText: {
    color: Colors.textWhite,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
  },
});

export default ScanTestScreen;
