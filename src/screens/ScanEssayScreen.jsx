import React, { useRef, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, TextInput, ScrollView, StatusBar, Alert, ActivityIndicator, Dimensions, Switch } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImageManipulator from "expo-image-manipulator";
import { Colors, Spacing, FontSizes, FontWeights } from "../constants/colors.jsx";
import { Ionicons } from "@expo/vector-icons";
import authService from "../services/authService";
import { extractEssay } from "../services/ocrService";

const { width } = Dimensions.get("window");

export default function ScanEssayScreen({ navigation }) {
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraReady, setCameraReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [previewUri, setPreviewUri] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [testName, setTestName] = useState("");
  const [subject, setSubject] = useState("");

  const ensurePermission = async () => {
    if (!permission || !permission.granted) {
      const res = await requestPermission();
      return res.granted;
    }
    return true;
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
      const res = await extractEssay(dataUrl, "eng");
      if (!res.success) throw new Error(res.message || "OCR failed");
      const list = (res.data?.questions || []).sort((a, b) => (a.number || 0) - (b.number || 0));
      // default lengthType may be present; ensure short/long only
      setQuestions(list.map((q) => ({ ...q, lengthType: q.lengthType === "long" ? "long" : "short" })));
    } catch (e) {
      Alert.alert("OCR Error", e.message || String(e));
    } finally {
      setOcrLoading(false);
      setIsCapturing(false);
    }
  };

  const toggleLength = (idx) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, lengthType: q.lengthType === "long" ? "short" : "long" } : q))
    );
  };

  const onCreateTest = async () => {
    if (!questions.length) {
      Alert.alert("No Questions", "Scan an essay page first");
      return;
    }
    if (!testName || !subject) {
      Alert.alert("Missing Info", "Enter test name and subject");
      return;
    }
    try {
      await authService.initialize();
      const payload = {
        type: "essay",
        name: testName,
        subject,
        questions: questions.map((q, idx) => ({ number: q.number ?? idx + 1, text: q.text, lengthType: q.lengthType }))
      };
      const resp = await authService.apiRequest("/tests", { method: "POST", body: payload });
      if (!resp.success) throw new Error(resp.message || "Create test failed");
      const test = resp.data;
      Alert.alert("Test Created", "Essay test created successfully", [
        { text: "OK", onPress: () => navigation.navigate("Home") },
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
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Scan Essay Paper</Text>
        <View style={{ width: 24 }} />
      </View>

      {!previewUri && (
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
            <Text style={styles.captureText}>{cameraReady ? "Capture & Extract" : "Initializing camera..."}</Text>
          </TouchableOpacity>
        </View>
      )}

      {previewUri && (
        <View style={styles.previewWrap}>
          <Image source={{ uri: previewUri }} style={styles.preview} />
          <View style={styles.previewActions}>
            <TouchableOpacity style={styles.retake} onPress={() => { setPreviewUri(null); setQuestions([]); }}>
              <Ionicons name="refresh" size={18} color={Colors.textSecondary} />
              <Text style={styles.retakeText}>Retake</Text>
            </TouchableOpacity>
            <TouchableOpacity disabled={ocrLoading} style={styles.scanMore} onPress={onCapture}>
              {ocrLoading ? <ActivityIndicator color="#fff" /> : <Ionicons name="camera" size={18} color="#fff" />}
              <Text style={styles.scanMoreText}>Scan Another Page</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.formRow}>
          <TextInput placeholder="Test name" value={testName} onChangeText={setTestName} style={styles.input} />
          <TextInput placeholder="Subject" value={subject} onChangeText={setSubject} style={styles.input} />
        </View>

        {ocrLoading && (
          <View style={styles.center}> 
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.hint}>Extracting essay questions...</Text>
          </View>
        )}

        {questions.length > 0 && (
          <View style={styles.list}> 
            {questions.map((q, idx) => (
              <View key={`${q.number || idx}`} style={styles.card}>
                <Text style={styles.qTitle}>{`Q${q.number || idx + 1}`}</Text>
                <Text style={styles.qText}>{q.text}</Text>
                <View style={styles.rowBetween}>
                  <Text style={styles.lengthLabel}>Long answer</Text>
                  <Switch value={q.lengthType === "long"} onValueChange={() => toggleLength(idx)} />
                </View>
              </View>
            ))}

            <TouchableOpacity style={styles.createBtn} onPress={onCreateTest}>
              <Ionicons name="save" size={18} color="#fff" />
              <Text style={styles.createText}>Create Essay Test</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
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
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 12, borderWidth: 1, borderColor: Colors.border },
  qTitle: { fontSize: 14, color: Colors.textSecondary, marginBottom: 6 },
  qText: { fontSize: 16, color: Colors.textPrimary, marginBottom: 8 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  lengthLabel: { color: Colors.textSecondary },
  createBtn: { marginTop: 8, flexDirection: "row", gap: 8, alignSelf: "flex-end", backgroundColor: Colors.success, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10, alignItems: "center" },
  createText: { color: "#fff", fontWeight: "700" }
});
