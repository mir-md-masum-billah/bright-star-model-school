# ধাপ ৪ — A4 নথির ভেতরের নতুন লেআউট

- নতুন `components/docKit.js`: রং, তথ্যের ঘর (Fld), সেকশন-শিরোনাম (Sec), ব্যানার, টেবিল-স্টাইল (নীল হেডার, স্ট্রাইপড সারি), গ্রেড-ব্যাজ, মোহর/সিল, স্বাক্ষরের সারি, ছবির ঘর। সব inline style, প্রিন্টে রং ঠিক থাকে।
- নতুন লেআউট: ReceiptView, AdmitCardView (এখন onePage), ResultCardDoc, StudentProfileDoc (profile = onePage), ExamNoticeDoc/AllExamsDoc, RoutineSheet, students/print, print-list, attendance report print, staff print, merit, class-all।
- স্ক্রিন: PrintChooser, StudentListPrint-এর জানালা, PageTablePrint-এর বাটন, BlankCols-এর টুলবার।
- A4Doc.js ও @media print CSS বদলানো হয়নি। তথ্য, হিসাব, লজিক ও L("বাংলা","English") অপরিবর্তিত।
