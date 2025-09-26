# SmartGrade 📱📝

A lightweight AI-powered mobile app that helps teachers **scan and grade** multiple-choice and short written answers using their smartphone camera.

> ✨ Inspired by ZipGrade — but with handwriting OCR and smarter AI tools!

---

## ✨ Key Features

### 📸 **Smart Scanning**

- **Camera-based OMR Detection** - Scan bubble sheets directly with your phone camera
- **Real-time Processing** - Instant feedback as you scan
- **Multiple Format Support** - Works with various bubble sheet layouts
- **Error Detection** - Identifies incomplete or unclear responses
- **Handwriting Recognition** - OCR for numbers, symbols, and short written answers

### ✅ **Intelligent Grading**

- **Customizable Answer Keys** - Set up grading criteria for any test
- **Automatic Scoring** - Instant calculation of correct/incorrect answers
- **Partial Credit Support** - Advanced grading options for complex scenarios
- **Batch Processing** - Grade multiple sheets efficiently

### 📊 **Comprehensive Analytics**

- **Individual Student Reports** - Detailed performance breakdowns
- **Class Statistics** - Overall performance metrics and trends
- **Question Analysis** - Identify problematic questions or topics
- **Progress Tracking** - Monitor improvement over time

### 💾 **Data Management**

- **Offline-First Design** - Works without internet connection
- **Local Storage** - Secure data storage on device
- **Export Capabilities** - CSV, Excel, and Google Sheets integration
- **Backup & Sync** - Optional cloud synchronization

### 🔐 **Security & Privacy**

- **Local Processing** - Student data stays on your device
- **Optional Authentication** - Firebase Auth for multi-user environments
- **Data Encryption** - Secure storage of sensitive information
- **Privacy Compliant** - FERPA and GDPR considerations

---

## 🛠️ Technology Stack

| Component                 | Technology Used                         | Purpose                             |
| ------------------------- | --------------------------------------- | ----------------------------------- |
| **Mobile App**            | React Native (via Expo)                 | Cross-platform mobile development   |
| **MCQ Scanning / OMR**    | OpenCV.js                               | Bubble detection and OMR processing |
| **Handwriting Detection** | Tesseract.js + TensorFlow Lite (future) | OCR for written answers             |
| **Local Storage**         | AsyncStorage / SQLite                   | Offline data persistence            |
| **Auth (Optional)**       | Firebase Auth                           | User management and security        |
| **Export**                | CSV Writer, Google Sheets API           | Results sharing and analysis        |
| **UI Components**         | NativeWind / React Native Paper         | Modern, accessible interface        |

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- Expo CLI
- Android Studio / Xcode (for native builds)
- Smartphone with camera

### Installation

```bash
cd SmartGrade
npm install
npx expo start
```

### Quick Setup

1. **Install the app** on your smartphone
2. **Create a new test** with your answer key
3. **Print bubble sheets** or use existing ones
4. **Start scanning** and grading!

---

## 📱 Usage Guide

### Creating a Test

1. Open SmartGrade app
2. Tap "New Test"
3. Enter test details (name, subject, date)
4. Set up answer key by selecting correct answers
5. Save and start scanning

### Scanning Answer Sheets

1. Position the camera over the bubble sheet
2. Ensure good lighting and clear focus
3. Hold steady until processing completes
4. Review results and make corrections if needed
5. Save and continue to next sheet

### Viewing Results

- **Individual Reports**: Tap on student name for detailed breakdown
- **Class Summary**: View overall statistics and trends
- **Export Data**: Share results via email or cloud storage

---

## 🎯 Use Cases

### **K-12 Education**

- Standardized test grading
- Homework assignments with written answers
- Quiz assessments (MCQ + short answers)
- Progress monitoring

### **Higher Education**

- Exam grading (mixed format)
- Research surveys with handwritten responses
- Course evaluations
- Academic assessments

### **Corporate Training**

- Employee assessments
- Certification exams
- Training evaluations with written feedback
- Skills assessments

---

## 🔧 Configuration

### Answer Key Setup

```javascript
// Example answer key configuration
const answerKey = {
  testId: "MATH_101_MIDTERM",
  questions: 25,
  answers: ["A", "B", "C", "D", "A", ...],
  scoring: {
    correct: 4,
    incorrect: 0,
    partial: 2
  }
}
```

### Export Options

- **CSV Format**: Standard spreadsheet compatibility
- **Google Sheets**: Direct integration with Google Workspace
- **PDF Reports**: Professional-grade documentation
- **JSON API**: Developer-friendly data access

---

## 🤝 Contributing

We welcome contributions from the community! Here's how you can help:

### Development Setup

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

### Areas for Contribution

- **UI/UX Improvements** - Better user experience
- **Performance Optimization** - Faster processing
- **New Features** - Additional functionality
- **Documentation** - Better guides and examples
- **Testing** - Bug reports and fixes

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **OpenCV Community** - For computer vision capabilities
- **Expo Team** - For the excellent development platform
- **React Native Community** - For the robust mobile framework
- **Educators Worldwide** - For inspiration and feedback

---

## 📞 Support

- **Documentation**: [docs.smartgrade.app](https://docs.smartgrade.app)
- **Issues**: [GitHub Issues](https://github.com/your-username/smartgrade/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/smartgrade/discussions)
- **Email**: support@smartgrade.app

---

## 🔮 Roadmap

### Version 2.0 (Q2 2024)

- [ ] Advanced AI grading for written responses
- [ ] Multi-language support
- [ ] Advanced analytics dashboard
- [ ] Integration with popular LMS platforms
- [ ] Enhanced handwriting recognition with TensorFlow Lite

### Version 1.5 (Q1 2024)

- [ ] Cloud synchronization
- [ ] Team collaboration features
- [ ] Advanced export options
- [ ] Performance optimizations

### Version 1.0 (Current)

- [x] Basic OMR scanning
- [x] Handwriting recognition with Tesseract OCR
- [x] Answer key configuration
- [x] Local data storage
- [x] CSV export functionality

---

_Built with ❤️ for educators worldwide_
