const ExcelJS = require("exceljs");
const PDFDocument = require("pdfkit");
const { Attendance } = require("../models/Attendance");
const { Subject } = require("../models/Subject");

class ReportService {
  static async getAttendanceData(subjectId = null) {
    const filter = {};

    if (subjectId) {
      filter.subjectId = subjectId;
    }

    return await Attendance.find(filter)
      .populate("userId", "name email deviceId")
      .populate("subjectId", "name subjectCode facultyName className")
      .sort({ createdAt: -1 })
      .lean();
  }

  static async generateExcel(subjectId = null) {
    const attendance = await this.getAttendanceData(subjectId);

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Geolocation Attendance System";
    workbook.created = new Date();

    const sheet = workbook.addWorksheet("Attendance Report");

    // Set column widths
    sheet.columns = [
      { width: 8 },
      { width: 35 },
      { width: 20 },
      { width: 25 },
      { width: 15 },
      { width: 25 },
      { width: 15 },
      { width: 18 },
      { width: 12 },
    ];

    const generatedOn = new Date().toLocaleString();
    let firstSubject = null;

    if (subjectId) {
      firstSubject = await Subject.findById(subjectId).lean();
    } else if (attendance.length > 0) {
      firstSubject = attendance[0].subjectId;
    }

    let currentRow = 1;

    // ========== HEADER SECTION ==========

    // Row 1: Institution Name
    const row1 = sheet.getRow(currentRow);
    row1.getCell(1).value = "Shri S'ad Vidya Mandal Institute of Technology";
    sheet.mergeCells(`A${currentRow}:I${currentRow}`);
    row1.getCell(1).font = { size: 22, bold: true };
    row1.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
    row1.height = 30;
    currentRow++;

    // Row 2: Blank spacing
    currentRow++;

    // Row 3: Department
    const row3 = sheet.getRow(currentRow);
    row3.getCell(1).value = "Department of Computer Science & Engineering";
    sheet.mergeCells(`A${currentRow}:I${currentRow}`);
    row3.getCell(1).font = { size: 17, bold: true };
    row3.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
    row3.height = 25;
    currentRow++;

    // Row 4: Blank spacing
    currentRow++;

    // Row 5: Report Title
    const row5 = sheet.getRow(currentRow);
    row5.getCell(1).value = "Geolocation Attendance Report";
    sheet.mergeCells(`A${currentRow}:I${currentRow}`);
    row5.getCell(1).font = { size: 16, bold: true };
    row5.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
    row5.height = 22;
    currentRow++;

    // Row 6: Blank spacing
    currentRow++;

    // ========== REPORT INFORMATION SECTION ==========

    // Row 7: Report Information
    const row7 = sheet.getRow(currentRow);

    // Subject Row
    row7.getCell(1).value = "Subject :";
    row7.getCell(1).font = { bold: true };
    row7.getCell(2).value = firstSubject?.name || "All Subjects";

    row7.getCell(4).value = "Subject Code :";
    row7.getCell(4).font = { bold: true };
    row7.getCell(5).value = firstSubject?.subjectCode || "-";

    row7.getCell(7).value = "Faculty :";
    row7.getCell(7).font = { bold: true };
    row7.getCell(8).value = firstSubject?.facultyName || "-";

    currentRow++;

    // Row 8: Class and Generated On
    const row8 = sheet.getRow(currentRow);
    row8.getCell(1).value = "Class :";
    row8.getCell(1).font = { bold: true };
    row8.getCell(2).value = firstSubject?.className || "-";

    row8.getCell(7).value = "Generated On :";
    row8.getCell(7).font = { bold: true };
    row8.getCell(8).value = generatedOn;

    currentRow++;

    // Row 9: Blank spacing
    currentRow++;

    // ========== TABLE HEADER ==========

    const headerRow = sheet.getRow(currentRow);
    const headers = [
      "Sr. No.",
      "Student Name",
      "Device ID",
      "Subject",
      "Subject Code",
      "Faculty",
      "Class",
      "Date",
      "Status",
    ];

    headers.forEach((header, index) => {
      const cell = headerRow.getCell(index + 1);
      cell.value = header;
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "2563EB" },
      };
      cell.alignment = { horizontal: "center", vertical: "middle" };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    });
    headerRow.height = 20;
    currentRow++;

    // ========== TABLE DATA ==========

    attendance.forEach((record, index) => {
      const dataRow = sheet.getRow(currentRow);

      // Alternate row shading
      const fillColor =
        index % 2 === 0
          ? { type: "pattern", pattern: "solid", fgColor: { argb: "F2F2F2" } }
          : { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFF" } };

      const rowData = [
        index + 1,
        record.userId?.name || "-",
        record.deviceId || record.userId?.deviceId || "-",
        record.subjectId?.name || "-",
        record.subjectId?.subjectCode || "-",
        record.subjectId?.facultyName || "-",
        record.subjectId?.className || "-",
        record.date,
        record.status,
      ];

      rowData.forEach((value, cellIndex) => {
        const cell = dataRow.getCell(cellIndex + 1);
        cell.value = value;

        // Color code status
        if (cellIndex === 8) {
          if (value.toLowerCase() === "present") {
            cell.font = { bold: true, color: { argb: "00B050" } };
          } else if (value.toLowerCase() === "absent") {
            cell.font = { bold: true, color: { argb: "FF0000" } };
          }
        }

        cell.alignment = { horizontal: "center", vertical: "middle" };
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
        cell.fill = fillColor;
      });

      currentRow++;
    });

    // ========== SUMMARY SECTION ==========

    // Blank row before summary
    currentRow++;

    // Summary header
    const summaryHeaderRow = sheet.getRow(currentRow);
    summaryHeaderRow.getCell(1).value = "SUMMARY";
    summaryHeaderRow.getCell(1).font = { bold: true, size: 12 };
    currentRow++;

    // Calculate summary statistics
    const totalRecords = attendance.length;
    const presentCount = attendance.filter(
      (r) => r.status.toLowerCase() === "present",
    ).length;
    const absentCount = totalRecords - presentCount;
    const attendancePercentage =
      totalRecords > 0 ? ((presentCount / totalRecords) * 100).toFixed(2) : 0;

    // Summary data
    const summaryData = [
      { label: "Total Records", value: totalRecords },
      { label: "Present", value: presentCount },
      { label: "Absent", value: absentCount },
      {
        label: "Attendance Percentage",
        value: `${attendancePercentage}%`,
      },
    ];

    summaryData.forEach((item) => {
      const summaryRow = sheet.getRow(currentRow);
      summaryRow.getCell(1).value = item.label;
      summaryRow.getCell(1).font = { bold: true };
      summaryRow.getCell(2).value = item.value;
      summaryRow.getCell(2).alignment = { horizontal: "center" };
      currentRow++;
    });

    return workbook;
  }

  static async generatePDF(subjectId = null) {
    const attendance = await this.getAttendanceData(subjectId);

    let firstSubject = null;

    if (subjectId) {
      firstSubject = await Subject.findById(subjectId).lean();
    } else if (attendance.length > 0) {
      firstSubject = attendance[0].subjectId;
    }

    const generatedOn = new Date().toLocaleString();

    const doc = new PDFDocument({
      margin: 30,
      size: "A4",
    });

    // Institution Name
    doc
      .fontSize(20)
      .font("Helvetica-Bold")
      .text("Shri S'ad Vidya Mandal Institute of Technology", {
        align: "center",
      });

    doc.moveDown(0.3);

    // Department
    doc.fontSize(15).text("Department of Computer Science & Engineering", {
      align: "center",
    });

    doc.moveDown(0.3);

    // Report Title
    doc.fontSize(16).text("Geolocation Attendance Report", {
      align: "center",
    });

    doc.moveDown();

    // Report Information
    doc.fontSize(11).font("Helvetica-Bold");
    doc.text(`Subject : ${firstSubject?.name || "All Subjects"}`);
    doc.text(`Subject Code : ${firstSubject?.subjectCode || "-"}`);
    doc.text(`Faculty : ${firstSubject?.facultyName || "-"}`);
    doc.text(`Class : ${firstSubject?.className || "-"}`);
    doc.text(`Generated On : ${generatedOn}`);

    doc.moveDown();

    // ================= TABLE =================

    let y = doc.y;

    doc.font("Helvetica-Bold").fontSize(10);

    doc.text("Sr.", 30, y);
    doc.text("Student", 60, y);
    doc.text("Device", 200, y);
    doc.text("Date", 330, y);
    doc.text("Status", 440, y);

    y += 18;

    doc.moveTo(30, y).lineTo(565, y).stroke();

    y += 8;

    doc.font("Helvetica").fontSize(9);

    attendance.forEach((record, index) => {
      if (y > 730) {
        doc.addPage();
        y = 40;

        doc.font("Helvetica-Bold").fontSize(10);
        doc.text("Sr.", 30, y);
        doc.text("Student", 60, y);
        doc.text("Device", 200, y);
        doc.text("Date", 330, y);
        doc.text("Status", 440, y);

        y += 18;
        doc.moveTo(30, y).lineTo(565, y).stroke();
        y += 8;

        doc.font("Helvetica").fontSize(9);
      }

      doc.text(String(index + 1), 30, y);
      doc.text(record.userId?.name || "-", 60, y);
      doc.text(record.deviceId || record.userId?.deviceId || "-", 200, y);
      doc.text(String(record.date || "-"), 330, y);
      doc.text(record.status || "-", 440, y);

      y += 22;
    });

    doc.y = y;

    doc.moveDown(2);

    // Draw a line above the summary
    doc.moveTo(30, doc.y).lineTo(565, doc.y).stroke();

    doc.moveDown();

    // Calculate summary
    const totalRecords = attendance.length;
    const presentCount = attendance.filter(
      (r) => r.status?.toLowerCase() === "present",
    ).length;
    const absentCount = totalRecords - presentCount;
    const attendancePercentage =
      totalRecords > 0
        ? ((presentCount / totalRecords) * 100).toFixed(2)
        : "0.00";

    // Summary Heading
    doc.font("Helvetica-Bold").fontSize(12);
    doc.text("SUMMARY");

    doc.moveDown(0.5);

    // Summary Data
    doc.font("Helvetica").fontSize(10);

    doc.text(`Total Records           : ${totalRecords}`);
    doc.text(`Present                 : ${presentCount}`);
    doc.text(`Absent                  : ${absentCount}`);
    doc.text(`Attendance Percentage   : ${attendancePercentage}%`);

    return doc;
  }
}

module.exports = {
  ReportService,
};
