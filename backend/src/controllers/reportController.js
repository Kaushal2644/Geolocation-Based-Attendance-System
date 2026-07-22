const { ReportService } = require("../services/reportService");

class ReportController {
  static async exportExcel(req, res) {
    try {
      const { subjectId } = req.query;

      const workbook = await ReportService.generateExcel(subjectId);

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );

      res.setHeader(
        "Content-Disposition",
        'attachment; filename="attendance-report.xlsx"'
      );

      await workbook.xlsx.write(res);

      res.end();
    } catch (error) {
      console.error("Excel Export Error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to generate Excel report",
      });
    }
  }

  static async exportPDF(req, res) {
    try {
      const { subjectId } = req.query;

      const pdf = await ReportService.generatePDF(subjectId);

      res.setHeader("Content-Type", "application/pdf");

      res.setHeader(
        "Content-Disposition",
        'attachment; filename="attendance-report.pdf"'
      );

      pdf.pipe(res);
      pdf.end();
    } catch (error) {
      console.error("PDF Export Error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to generate PDF report",
      });
    }
  }
}

module.exports = {
  ReportController,
};