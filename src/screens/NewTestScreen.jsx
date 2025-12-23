import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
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
import authService from "../services/authService";
import { API_ENDPOINTS } from "../config/api";

const NewTestScreen = ({ navigation }) => {
  const [testName, setTestName] = useState("");
  const [subject, setSubject] = useState("");
  const [date, setDate] = useState("");
  const [totalQuestions, setTotalQuestions] = useState("");
  const [answerKey, setAnswerKey] = useState("");
  const [scoringMethod, setScoringMethod] = useState("standard"); // standard, partial, custom
  const [correctPoints, setCorrectPoints] = useState("1");
  const [incorrectPoints, setIncorrectPoints] = useState("0");
  const [partialPoints, setPartialPoints] = useState("0.5");
  const [allowPartialCredit, setAllowPartialCredit] = useState(false);

  const handleCreateTest = async () => {
    if (!testName || !subject || !totalQuestions || !answerKey) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    if (answerKey.length !== parseInt(totalQuestions)) {
      Alert.alert("Error", "Answer key length must match number of questions");
      return;
    }

    const validAnswers = ["A", "B", "C", "D", "E"];
    const invalidAnswers = answerKey
      .split("")
      .filter((answer) => !validAnswers.includes(answer.toUpperCase()));

    if (invalidAnswers.length > 0) {
      Alert.alert("Error", "Answer key can only contain A, B, C, D, or E");
      return;
    }

    try {
      await authService.initialize();
      const payload = {
        type: "mcq",
        name: testName,
        subject,
        date: date || new Date().toISOString().split("T")[0],
        totalQuestions: parseInt(totalQuestions),
        answerKey: answerKey.toUpperCase(),
        scoring: {
          method: scoringMethod,
          correct: parseFloat(correctPoints),
          incorrect: parseFloat(incorrectPoints),
          partial: parseFloat(partialPoints),
          allowPartial: allowPartialCredit,
        },
      };

      const resp = await authService.apiRequest(API_ENDPOINTS.TESTS.CREATE, {
        method: "POST",
        body: payload,
      });

      if (!resp.success) {
        throw new Error(resp.message || "Failed to create test");
      }

      const test = resp.data;

      Alert.alert(
        "Test Created!",
        `"${test.name}" has been created successfully. You can now start scanning answer sheets.`,
        [
          {
            text: "Start Scanning",
            onPress: () =>
              navigation.navigate("ScanTest", {
                testData: {
                  testId: test._id,
                  id: test._id,
                  name: test.name,
                  subject: test.subject,
                  date: test.date,
                  totalQuestions: test.totalQuestions,
                  answerKey: test.answerKey,
                  scoring: test.scoring,
                },
              }),
          },
          {
            text: "View Tests",
            onPress: () => navigation.navigate("Home"),
          },
        ]
      );
    } catch (e) {
      Alert.alert("Create Test Error", e.message || String(e));
    }
  };

  const generateAnswerKey = () => {
    const questions = parseInt(totalQuestions) || 0;
    if (questions <= 0) {
      Alert.alert("Error", "Please enter number of questions first");
      return;
    }

    const answers = ["A", "B", "C", "D", "E"];
    const generatedKey = Array.from(
      { length: questions },
      () => answers[Math.floor(Math.random() * answers.length)]
    ).join("");

    setAnswerKey(generatedKey);
  };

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
          <Text style={styles.title}>Create New Test</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Basic Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Test Name *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g., Math Quiz - Chapter 5"
                value={testName}
                onChangeText={setTestName}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Subject *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g., Mathematics, Science, English"
                value={subject}
                onChangeText={setSubject}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Date</Text>
              <TextInput
                style={styles.textInput}
                placeholder="YYYY-MM-DD (optional)"
                value={date}
                onChangeText={setDate}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Number of Questions *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g., 25"
                value={totalQuestions}
                onChangeText={setTotalQuestions}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Answer Key */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Answer Key *</Text>
              <TouchableOpacity
                style={styles.generateButton}
                onPress={generateAnswerKey}
              >
                <Ionicons name="shuffle" size={16} color={Colors.primary} />
                <Text style={styles.generateButtonText}>Generate</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.helpText}>
              Enter the correct answers (A, B, C, D, or E) for each question
            </Text>

            <TextInput
              style={[styles.textInput, styles.answerKeyInput]}
              placeholder="ABCDABCDABCD..."
              value={answerKey}
              onChangeText={(text) => setAnswerKey(text.toUpperCase())}
              maxLength={parseInt(totalQuestions) || 50}
            />

            <Text style={styles.characterCount}>
              {answerKey.length} / {totalQuestions || 0} questions
            </Text>
          </View>

          {/* Scoring Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Scoring Settings</Text>

            <View style={styles.scoringRow}>
              <Text style={styles.label}>Correct Answer</Text>
              <TextInput
                style={[styles.textInput, styles.pointsInput]}
                value={correctPoints}
                onChangeText={setCorrectPoints}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.scoringRow}>
              <Text style={styles.label}>Incorrect Answer</Text>
              <TextInput
                style={[styles.textInput, styles.pointsInput]}
                value={incorrectPoints}
                onChangeText={setIncorrectPoints}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.label}>Allow Partial Credit</Text>
              <Switch
                value={allowPartialCredit}
                onValueChange={setAllowPartialCredit}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={
                  allowPartialCredit ? Colors.textWhite : Colors.textLight
                }
              />
            </View>

            {allowPartialCredit && (
              <View style={styles.scoringRow}>
                <Text style={styles.label}>Partial Credit</Text>
                <TextInput
                  style={[styles.textInput, styles.pointsInput]}
                  value={partialPoints}
                  onChangeText={setPartialPoints}
                  keyboardType="numeric"
                />
              </View>
            )}
          </View>

          {/* Create Button */}
          <TouchableOpacity
            style={styles.createButton}
            onPress={handleCreateTest}
          >
            <Text style={styles.createButtonText}>Create Test</Text>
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
  form: {
    paddingHorizontal: Spacing.lg,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  inputContainer: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  textInput: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },
  answerKeyInput: {
    fontFamily: "monospace",
    fontSize: FontSizes.lg,
    textAlign: "center",
    letterSpacing: 2,
  },
  helpText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  characterCount: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: "right",
    marginTop: Spacing.xs,
  },
  generateButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.backgroundSecondary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 8,
  },
  generateButtonText: {
    fontSize: FontSizes.sm,
    color: Colors.primary,
    fontWeight: FontWeights.medium,
    marginLeft: Spacing.xs,
  },
  scoringRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  pointsInput: {
    width: 80,
    textAlign: "center",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  createButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: 12,
    alignItems: "center",
    marginTop: Spacing.lg,
  },
  createButtonText: {
    color: Colors.textWhite,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
  },
});

export default NewTestScreen;
