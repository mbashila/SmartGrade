import React, { useRef, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, TextInput, ScrollView, StatusBar, Alert, ActivityIndicator, Dimensions, Platform, KeyboardAvoidingView } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { Colors, Spacing, FontSizes, FontWeights } from "../constants/colors.jsx";
import { Ionicons } from "@expo/vector-icons";
import authService from "../services/authService";
import { extractMCQs, extractMCQAnswers } from "../services/ocrService";

const { width } = Dimensions.get("window");

export default function ScanMCQScreen({ navigation }) {
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [previewUri, setPreviewUri] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [selected, setSelected] = useState({});
  const [testName, setTestName] = useState("");
  const [subject, setSubject] = useState("");
  const [captureMode, setCaptureMode] = useState("questions");
  const [pageCount, setPageCount] = useState(0);
  const [pageSizes, setPageSizes] = useState([]);
  const [rawTexts, setRawTexts] = useState([]);
  const [viewMode, setViewMode] = useState("both");
  const [answerKeyInput, setAnswerKeyInput] = useState("");
  const [grading, setGrading] = useState(null);
  const [detected, setDetected] = useState({});

  function renderPaperText(text) {
    const lines = (text || "").split(/\r?\n/);
    return lines.map((raw, idx) => {
      const line = raw || "";
      const trimmed = line.trim();
      let type = "text";
      let label = null;
      let content = trimmed;
      let indent = 0;

      const mSpaces = line.match(/^\s+/);
      if (mSpaces) {
        const n = Math.min(40, Math.floor(mSpaces[0].length / 2) * 8);
        indent = n;
      }

      if (trimmed && trimmed === trimmed.toUpperCase() && /[A-Z]/.test(trimmed) && trimmed.length <= 50) {
        type = "heading";
      } else {
        let m;
        m = trimmed.match(/^(\d{1,3})\s*[\).:\-]\s*(.*)$/);
        if (m) {
          type = "question";
          label = m[1];
          content = m[2];
        } else if ((m = trimmed.match(/^\(?([A-Ea-e])\)?[\).:\-]?\s+(.*)$/))) {
          type = "option";
          label = m[1].toUpperCase();
          content = m[2];
        } else if (/[.:]$/.test(trimmed) && trimmed.length < 80) {
          type = "sub";
        }
      }

      if (!trimmed) return <Text key={`l_${idx}`} style={styles.paperText}>{" "}</Text>;
      if (type === "heading") return <Text key={`l_${idx}`} style={styles.paperHeading}>{trimmed}</Text>;
      if (type === "sub") return <Text key={`l_${idx}`} style={styles.paperSub}>{trimmed}</Text>;
      if (type === "question") {
        return (
          <View key={`l_${idx}`} style={[styles.paperLine, { marginLeft: indent }]}> 
            <Text style={styles.paperQNum}>{label}.</Text>
            <Text style={styles.paperText}>{content}</Text>
          </View>
        );
      }
      if (type === "option") {
        return (
          <View key={`l_${idx}`} style={[styles.paperLine, { marginLeft: indent + 16 }]}> 
            <Text style={styles.paperOptionLabel}>{label}.</Text>
            <Text style={styles.paperText}>{content}</Text>
          </View>
        );
      }
      return <Text key={`l_${idx}`} style={[styles.paperText, { marginLeft: indent }]}>{trimmed}</Text>;
    });
  }

  const ensurePermission = async () => {
    if (!permission || !permission.granted) {
      const res = await requestPermission();
      return res.granted;
    }
    return true;
  };

  const buildKeyArray = () => {
    const raw = String(answerKeyInput || "").toUpperCase().replace(/[^A-E]/g, "");
    if (raw && questions.length && raw.length === questions.length) {
      return raw.split("");
    }
    const derived = questions.map((_, i) => String(selected[i] || "").toUpperCase());
    if (
      derived.length &&
      derived.length === questions.length &&
      derived.every((l) => /^[A-E]$/.test(l))
    ) {
      return derived;
    }
    return null;
  };

  const pickFromGallery = async () => {
    try {
      setIsImporting(true);
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permission required", "Allow photo library access to import images.");
        return;
      }
      await authService.initialize();
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 1,
        base64: false,
      });
      if (result.canceled) return;
      const assets = result.assets || [];
      if (!assets.length) return;
      setOcrLoading(true);
      for (const asset of assets) {
        const resized = await ImageManipulator.manipulateAsync(
          asset.uri,
          [{ resize: { width: 1600 } }],
          { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
        );
        setPreviewUri(resized.uri);
        const dataUrl = `data:image/jpeg;base64,${resized.base64}`;
        if (captureMode === "answers") {
          if (!questions.length) {
            Alert.alert("Scan the questions page first");
            break;
          }
          const keyArr = buildKeyArray();
          const res = await extractMCQAnswers(dataUrl, "eng", keyArr || undefined);
          if (!res.success) throw new Error(res.message || "OCR failed");
          const answers = res.data?.answers || [];
          const map = {};
          questions.forEach((q, idx) => {
            const num = q.number || idx + 1;
            const letter = (answers[num - 1] || "").toUpperCase();
            if (/[A-E]/.test(letter)) {
              map[idx] = letter;
            }
          });
          setDetected(map);
          setGrading(res.data?.grading || null);
          setCaptureMode("questions");
        } else {
          const res = await extractMCQs(dataUrl, "eng");
          if (!res.success) throw new Error(res.message || "OCR failed");
          const list = res.data?.questions || [];
          setQuestions((prev) => [...prev, ...list]);
          setPageCount((p) => p + 1);
          setPageSizes((prev) => [...prev, list.length]);
          const raw = res.data?.rawText || "";
          setRawTexts((prev) => [...prev, raw]);
        }
      }
    } catch (e) {
      Alert.alert("Import Error", e.message || String(e));
    } finally {
      setOcrLoading(false);
      setIsImporting(false);
    }
  };

  const onCapture = async () => {
    const granted = await ensurePermission();
    if (!granted) return;
    if (!cameraReady) {
      Alert.alert("Camera not ready", "Please wait a moment and try again.");
      return;
    }
    try {
      setIsCapturing(true);
      const photo = await cameraRef.current?.takePictureAsync({ base64: true, quality: 0.7 });
      if (!photo) return;
      const resized = await ImageManipulator.manipulateAsync(photo.uri, [{ resize: { width: 1600 } }], { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true });
      setPreviewUri(resized.uri);
      setOcrLoading(true);
      await authService.initialize();
      const dataUrl = `data:image/jpeg;base64,${resized.base64}`;
      if (captureMode === "answers") {
        if (!questions.length) {
          throw new Error("Scan the questions page first");
        }
        const keyArr = buildKeyArray();
        const res = await extractMCQAnswers(dataUrl, "eng", keyArr || undefined);
        if (!res.success) throw new Error(res.message || "OCR failed");
        const answers = res.data?.answers || [];
        const map = {};
        questions.forEach((q, idx) => {
          const num = q.number || idx + 1;
          const letter = (answers[num - 1] || "").toUpperCase();
          if (/[A-E]/.test(letter)) {
            map[idx] = letter;
          }
        });
        setDetected(map);
        setGrading(res.data?.grading || null);
        setCaptureMode("questions");
      } else {
        const res = await extractMCQs(dataUrl, "eng");
        if (!res.success) throw new Error(res.message || "OCR failed");
        const list = res.data?.questions || [];
        setQuestions((prev) => [...prev, ...list]);
        setPageCount((p) => p + 1);
        setPageSizes((prev) => [...prev, list.length]);
        const raw = res.data?.rawText || "";
        setRawTexts((prev) => [...prev, raw]);
      }
    } catch (e) {
      Alert.alert("OCR Error", e.message || String(e));
    } finally {
      setOcrLoading(false);
      setIsCapturing(false);
    }
  };

  const chooseAnswer = (idx, letter) => {
    setSelected((prev) => ({ ...prev, [idx]: letter }));
  };

  const onCreateTest = async () => {
    if (!questions.length) {
      Alert.alert("No Questions", "Scan an MCQ page first");
      return;
    }
    if (!testName || !subject) {
      Alert.alert("Missing Info", "Enter test name and subject");
      return;
    }
    const letters = questions.map((q, i) => (selected[i] || "").toUpperCase());
    if (letters.some((l) => !/[A-E]/.test(l))) {
      Alert.alert("Select Answers", "Please select the correct option for every question");
      return;
    }
    try {
      await authService.initialize();
      const payload = {
        name: testName,
        subject,
        totalQuestions: letters.length,
        answerKey: letters.join("")
      };
      const resp = await authService.apiRequest("/tests", { method: "POST", body: payload });
      if (!resp.success) throw new Error(resp.message || "Create test failed");
      const test = resp.data;
      Alert.alert("Test Created", "Proceed to scan answer sheets?", [
        { text: "Cancel", style: "cancel" },
        { text: "Scan Sheets", onPress: () => navigation.navigate("ScanTest", { testData: {
          testId: test._id,
          id: test._id,
          name: test.name,
          subject: test.subject,
          totalQuestions: test.totalQuestions,
          answerKey: test.answerKey,
          scoring: test.scoring || { method: "standard", correct: 1, incorrect: 0, partial: 0.5, allowPartial: false }
        } }) }
      ]);
    } catch (e) {
      Alert.alert("Create Test Error", e.message || String(e));
    }
  };

  if (!permission) {
    return (
      <View style={styles.center}><ActivityIndicator /></View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.select({ ios: 64, android: 0 })}>
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.header}>
          <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Scan MCQs</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Spacing.xxl }]} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
          {!previewUri ? (
            <View style={styles.cameraWrap}>
              <CameraView
                ref={cameraRef}
                style={styles.camera}
                facing="back"
                mode="picture"
                onCameraReady={() => setCameraReady(true)}
                onMountError={(e) => {
                  setCameraReady(false);
                  Alert.alert("Camera Error", e?.nativeEvent?.message || "Failed to initialize camera");
                }}
              />
              <TouchableOpacity disabled={isCapturing || !cameraReady} style={styles.captureBtn} onPress={onCapture}>
                {isCapturing ? <ActivityIndicator color="#fff" /> : <Ionicons name="camera" size={22} color="#fff" />}
                <Text style={styles.captureText}>{cameraReady ? (captureMode === "answers" ? "Capture Answers" : "Capture & Extract") : "Initializing camera..."}</Text>
              </TouchableOpacity>
              <TouchableOpacity disabled={isImporting || ocrLoading} style={[styles.captureBtn, { marginTop: 8 }]} onPress={pickFromGallery}>
                {isImporting ? <ActivityIndicator color="#fff" /> : <Ionicons name="image" size={22} color="#fff" />}
                <Text style={styles.captureText}>Import from Gallery</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.previewWrap}>
              <Image source={{ uri: previewUri }} style={styles.preview} />
              <View style={styles.previewActions}>
                <TouchableOpacity style={styles.retake} onPress={() => { setPreviewUri(null); setQuestions([]); setSelected({}); setDetected({}); setPageCount(0); setPageSizes([]); setRawTexts([]); setGrading(null); }}>
                  <Ionicons name="refresh" size={18} color={Colors.textSecondary} />
                  <Text style={styles.retakeText}>Retake</Text>
                </TouchableOpacity>
                <TouchableOpacity disabled={ocrLoading} style={styles.scanMore} onPress={() => { setCaptureMode("questions"); setPreviewUri(null); }}>
                  {ocrLoading ? <ActivityIndicator color="#fff" /> : <Ionicons name="camera" size={18} color="#fff" />}
                  <Text style={styles.scanMoreText}>Scan Questions Page</Text>
                </TouchableOpacity>
                <TouchableOpacity disabled={ocrLoading} style={styles.scanMore} onPress={() => { setCaptureMode("answers"); setPreviewUri(null); }}>
                  {ocrLoading ? <ActivityIndicator color="#fff" /> : <Ionicons name="camera" size={18} color="#fff" />}
                  <Text style={styles.scanMoreText}>Scan Answers Page</Text>
                </TouchableOpacity>
                <TouchableOpacity disabled={ocrLoading || isImporting} style={styles.scanMore} onPress={pickFromGallery}>
                  {isImporting ? <ActivityIndicator color="#fff" /> : <Ionicons name="image" size={18} color="#fff" />}
                  <Text style={styles.scanMoreText}>Import Page</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View style={styles.formRow}>
            <TextInput placeholder="Test name" value={testName} onChangeText={setTestName} style={styles.input} />
            <TextInput placeholder="Subject" value={subject} onChangeText={setSubject} style={styles.input} />
          </View>

          <View style={{ marginBottom: 12 }}>
            <TextInput
              placeholder="Answer Key (e.g., ABCDE...)"
              value={answerKeyInput}
              onChangeText={setAnswerKeyInput}
              style={styles.input}
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.summary}>
            <Text style={styles.summaryText}>Pages: {pageCount}</Text>
            <Text style={styles.summaryText}>Questions: {questions.length}</Text>
          </View>

          <View style={styles.viewToggle}>
            <TouchableOpacity style={[styles.viewTab, viewMode === "paper" && styles.viewTabActive]} onPress={() => setViewMode("paper")}>
              <Text style={[styles.viewTabText, viewMode === "paper" && styles.viewTabTextActive]}>Paper</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.viewTab, viewMode === "mcq" && styles.viewTabActive]} onPress={() => setViewMode("mcq")}>
              <Text style={[styles.viewTabText, viewMode === "mcq" && styles.viewTabTextActive]}>MCQs</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.viewTab, viewMode === "both" && styles.viewTabActive]} onPress={() => setViewMode("both")}>
              <Text style={[styles.viewTabText, viewMode === "both" && styles.viewTabTextActive]}>Both</Text>
            </TouchableOpacity>
          </View>

          {grading && (
            <View style={[styles.card, { marginBottom: 12 }] }>
              <Text style={styles.sectionTitle}>Grading</Text>
              <View style={styles.summary}>
                <Text style={styles.summaryText}>Score: {grading.score} / {grading.total}</Text>
                <Text style={styles.summaryText}>Correct: {grading.correct?.length || 0}</Text>
                <Text style={styles.summaryText}>Wrong: {grading.wrong?.length || 0}</Text>
                <Text style={styles.summaryText}>Unanswered: {grading.unanswered?.length || 0}</Text>
              </View>
            </View>
          )}

          {ocrLoading && (
            <View style={styles.center}> 
              <ActivityIndicator size="large" color={Colors.primary} />
              <Text style={styles.hint}>Extracting MCQs...</Text>
            </View>
          )}

          {rawTexts.length > 0 && (viewMode === "paper" || viewMode === "both") && (
            <View style={styles.paperSection}>
              <Text style={styles.paperTitle}>📄 Scanned Question Paper</Text>
              {rawTexts.map((t, i) => (
                <View key={`paper_${i}`} style={styles.paperBlock}>
                  <View style={styles.paperHeader}>
                    <Text style={styles.paperHeaderText}>{`Page ${i + 1}`}</Text>
                  </View>
                  <View style={styles.paperBody}>
                    {t ? renderPaperText(t) : <Text style={styles.paperText}>(no text detected)</Text>}
                  </View>
                </View>
              ))}
              <View style={styles.paperActions}>
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => {
                    if (!pageSizes.length) return;
                    const lastSize = pageSizes[pageSizes.length - 1] || 0;
                    const newLen = Math.max(questions.length - lastSize, 0);
                    setQuestions((prev) => prev.slice(0, newLen));
                    setSelected((prev) => {
                      const next = { ...prev };
                      Object.keys(next).forEach((k) => {
                        const idx = Number(k);
                        if (idx >= newLen) delete next[k];
                      });
                      return next;
                    });
                    setPageSizes((prev) => prev.slice(0, -1));
                    setRawTexts((prev) => prev.slice(0, -1));
                    setPageCount((p) => Math.max(p - 1, 0));
                  }}
                >
                  <Text style={styles.removeText}>Remove last page</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {questions.length > 0 && (viewMode === "mcq" || viewMode === "both") && (
            <View style={styles.list}>
              <Text style={styles.sectionTitle}>✅ Detected MCQ Questions ({questions.length})</Text>
              <Text style={styles.sectionHint}>Select the correct answer for each question</Text>
              {questions.map((q, idx) => (
                <View key={`q_${idx}`} style={styles.card}>
                  <Text style={styles.qTitle}>{`Q${idx + 1}`}</Text>
                  <Text style={styles.qText}>{q.text}</Text>
                  <View style={styles.options}>
                    {Object.entries(q.options).map(([k, v]) => (
                      <TouchableOpacity key={k} style={[styles.option, selected[idx] === k && styles.optionSelected]} onPress={() => chooseAnswer(idx, k)}>
                        <Text style={[styles.optionLetter, selected[idx] === k && { color: Colors.textWhite }]}>{k}.</Text>
                        <Text style={[styles.optionText, selected[idx] === k && { color: Colors.textWhite }]}>{v}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              ))}

              <TouchableOpacity style={styles.createBtn} onPress={onCreateTest}>
                <Ionicons name="save" size={18} color="#fff" />
                <Text style={styles.createText}>Create Test</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  back: { padding: 4 },
  title: { fontSize: FontSizes.xl, fontWeight: FontWeights.bold, color: Colors.textPrimary },
  cameraWrap: { width: "100%", alignItems: "center" },
  camera: { width: width - 32, height: (width - 32) * 1.2, borderRadius: 12, overflow: "hidden" },
  captureBtn: { marginTop: 12, flexDirection: "row", gap: 8, backgroundColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 8, alignItems: "center" },
  captureText: { color: "#fff", fontWeight: "600" },
  previewWrap: { paddingHorizontal: Spacing.lg },
  preview: { width: "100%", height: (width - 32) * 1.2, borderRadius: 12 },
  previewActions: { marginTop: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  retake: { flexDirection: "row", alignItems: "center", gap: 6, padding: 10 },
  retakeText: { color: Colors.textSecondary },
  scanMore: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: Colors.primary, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8 },
  scanMoreText: { color: "#fff", fontWeight: "600" },
  content: { padding: Spacing.lg },
  formRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  input: { flex: 1, backgroundColor: "#fff", borderWidth: 1, borderColor: Colors.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10 },
  center: { alignItems: "center", justifyContent: "center", padding: 16 },
  hint: { marginTop: 8, color: Colors.textSecondary },
  list: { gap: 12 },
  summary: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  summaryText: { color: Colors.textSecondary },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 12, borderWidth: 1, borderColor: Colors.border },
  qTitle: { fontSize: 14, color: Colors.textSecondary, marginBottom: 6 },
  qText: { fontSize: 16, color: Colors.textPrimary, marginBottom: 8 },
  options: { gap: 8 },
  option: { flexDirection: "row", gap: 8, alignItems: "center", borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: 10 },
  optionSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  optionLetter: { width: 22, fontWeight: "700", color: Colors.textPrimary },
  optionText: { flex: 1, color: Colors.textPrimary },
  createBtn: { marginTop: 8, flexDirection: "row", gap: 8, alignSelf: "flex-end", backgroundColor: Colors.success, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10, alignItems: "center" },
  createText: { color: "#fff", fontWeight: "700" },
  paperSection: { marginBottom: 20 },
  paperTitle: { fontSize: 18, fontWeight: "700", color: Colors.textPrimary, marginBottom: 12 },
  paperBlock: { backgroundColor: "#fff", borderWidth: 1, borderColor: Colors.border, borderRadius: 12, marginBottom: 12, overflow: "hidden" },
  paperHeader: { backgroundColor: Colors.primary, paddingVertical: 8, paddingHorizontal: 12 },
  paperHeaderText: { color: "#fff", fontWeight: "600", fontSize: 14 },
  paperBody: { padding: 16 },
  paperLine: { flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", marginBottom: 6 },
  paperQNum: { width: 28, fontWeight: "700", color: Colors.textPrimary },
  paperOptionLabel: { width: 24, fontWeight: "600", color: Colors.textPrimary },
  paperHeading: { textAlign: "center", fontSize: 16, fontWeight: "700", letterSpacing: 0.5, marginVertical: 8, textTransform: "uppercase", color: Colors.textPrimary },
  paperSub: { fontSize: 14, fontWeight: "600", marginTop: 8, color: Colors.textPrimary },
  paperText: { fontSize: 15, color: Colors.textPrimary, lineHeight: 22, fontFamily: "monospace" },
  paperActions: { flexDirection: "row", justifyContent: "flex-end", marginTop: 4 },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: Colors.textPrimary, marginBottom: 4 },
  sectionHint: { fontSize: 13, color: Colors.textSecondary, marginBottom: 12 }
});
