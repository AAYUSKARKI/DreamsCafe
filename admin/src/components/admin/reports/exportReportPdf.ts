import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { OrderStats } from "../../../types/api";
import {
  REPORT_PERIOD_MAP,
  formatCount,
  formatLongDate,
  formatMoney,
  formatPercent,
  formatReportTimestamp,
  formatShortDate,
  getShare,
  humanizeLabel,
  type ReportModel,
  type ReportPeriod,
} from "./reportsUtils";

type PdfDoc = jsPDF & {
  lastAutoTable?: {
    finalY: number;
  };
};

interface ExportReportPdfOptions {
  period: ReportPeriod;
  stats: OrderStats;
  reportModel: ReportModel;
}

const COLORS = {
  slate900: [15, 23, 42],
  slate700: [51, 65, 85],
  slate500: [100, 116, 139],
  slate300: [203, 213, 225],
  slate100: [241, 245, 249],
  white: [255, 255, 255],
  amber700: [180, 83, 9],
  amber500: [245, 158, 11],
  amber100: [254, 243, 199],
  emerald700: [4, 120, 87],
  emerald100: [209, 250, 229],
  rose700: [190, 24, 93],
  rose100: [255, 228, 230],
  sky700: [3, 105, 161],
  sky100: [224, 242, 254],
} as const;

const PAGE_MARGIN = 16;
const FOOTER_HEIGHT = 10;
const SECTION_GAP = 8;

const setTextColor = (doc: jsPDF, color: readonly number[]) => {
  doc.setTextColor(color[0], color[1], color[2]);
};

const setFillColor = (doc: jsPDF, color: readonly number[]) => {
  doc.setFillColor(color[0], color[1], color[2]);
};

const setDrawColor = (doc: jsPDF, color: readonly number[]) => {
  doc.setDrawColor(color[0], color[1], color[2]);
};

const getPageDimensions = (doc: jsPDF) => ({
  width: doc.internal.pageSize.getWidth(),
  height: doc.internal.pageSize.getHeight(),
});

const addWrappedText = (
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight = 5
) => {
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  doc.text(lines, x, y);
  return y + lines.length * lineHeight;
};

const ensureSpace = (doc: jsPDF, y: number, requiredHeight: number) => {
  const { height } = getPageDimensions(doc);
  if (y + requiredHeight <= height - FOOTER_HEIGHT - 8) {
    return y;
  }

  doc.addPage();
  return 20;
};

const drawMetricCard = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  label: string,
  value: string,
  hint: string,
  fill: readonly number[],
  textColor: readonly number[]
) => {
  setFillColor(doc, fill);
  doc.roundedRect(x, y, width, 24, 4, 4, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  setTextColor(doc, textColor);
  doc.text(label.toUpperCase(), x + 4, y + 6);

  doc.setFontSize(16);
  doc.text(value, x + 4, y + 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(hint, x + 4, y + 20);
};

const drawTrendChart = (
  doc: jsPDF,
  trend: ReportModel["chartTrend"],
  startY: number
) => {
  const { width } = getPageDimensions(doc);
  const chartX = PAGE_MARGIN;
  const chartY = startY;
  const chartWidth = width - PAGE_MARGIN * 2;
  const chartHeight = 62;
  const chartBottom = chartY + chartHeight;
  const barAreaHeight = 46;
  const maxRevenue = Math.max(...trend.map((point) => point.revenue), 1);
  const maxOrders = Math.max(...trend.map((point) => point.orders), 1);
  const gap = trend.length > 14 ? 1 : 2;
  const barWidth = Math.max(
    3,
    (chartWidth - gap * Math.max(trend.length - 1, 0)) /
      Math.max(trend.length, 1)
  );
  const labelEvery = trend.length > 14 ? Math.ceil(trend.length / 8) : 1;

  setFillColor(doc, COLORS.slate100);
  doc.roundedRect(chartX, chartY, chartWidth, chartHeight, 5, 5, "F");

  setDrawColor(doc, COLORS.slate300);
  for (let index = 0; index < 4; index += 1) {
    const lineY = chartY + 10 + index * 11;
    doc.line(chartX + 4, lineY, chartX + chartWidth - 4, lineY);
  }

  trend.forEach((point, index) => {
    const barHeight = Math.max((point.revenue / maxRevenue) * barAreaHeight, 2);
    const x = chartX + index * (barWidth + gap) + 3;
    const y = chartBottom - 10 - barHeight;
    const ordersY =
      chartBottom - 10 - (point.orders / maxOrders) * barAreaHeight;

    setFillColor(doc, COLORS.amber500);
    doc.roundedRect(x, y, barWidth, barHeight, 1, 1, "F");

    setFillColor(doc, COLORS.slate900);
    doc.circle(x + barWidth / 2, ordersY, 1.2, "F");

    if (index % labelEvery === 0 || index === trend.length - 1) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      setTextColor(doc, COLORS.slate500);
      doc.text(formatShortDate(point.date), x + barWidth / 2, chartBottom - 3, {
        align: "center",
      });
    }
  });

  return chartBottom + 4;
};

const drawFooter = (doc: jsPDF, periodLabel: string, generatedAt: Date) => {
  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    const { width, height } = getPageDimensions(doc);

    setDrawColor(doc, COLORS.slate300);
    doc.line(
      PAGE_MARGIN,
      height - FOOTER_HEIGHT,
      width - PAGE_MARGIN,
      height - FOOTER_HEIGHT
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    setTextColor(doc, COLORS.slate500);
    doc.text(
      `Dreams Cafe report - ${periodLabel} - Generated ${formatReportTimestamp(generatedAt)}`,
      PAGE_MARGIN,
      height - 4
    );
    doc.text(`Page ${page} of ${pageCount}`, width - PAGE_MARGIN, height - 4, {
      align: "right",
    });
  }
};

const addSectionHeading = (
  doc: jsPDF,
  title: string,
  subtitle: string,
  y: number
) => {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  setTextColor(doc, COLORS.slate900);
  doc.text(title, PAGE_MARGIN, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  setTextColor(doc, COLORS.slate500);
  doc.text(subtitle, PAGE_MARGIN, y + 6);

  return y + 12;
};

const getLastAutoTableY = (doc: PdfDoc, fallbackY: number) =>
  doc.lastAutoTable?.finalY ?? fallbackY;

export const exportReportPdf = ({
  period,
  stats,
  reportModel,
}: ExportReportPdfOptions) => {
  const doc = new jsPDF({ unit: "mm", format: "a4" }) as PdfDoc;
  const periodLabel = REPORT_PERIOD_MAP[period].label;
  const generatedAt = new Date();
  const { width } = getPageDimensions(doc);
  const contentWidth = width - PAGE_MARGIN * 2;
  const selectedPeriodHint = `${REPORT_PERIOD_MAP[period].days}-day reporting window`;
  const unpaidExposure =
    (stats.byPaymentStatus.UNPAID ?? 0) * reportModel.averageOrderValue;
  const digitalPayments =
    (stats.byPaymentMethod.KHALTI ?? 0) +
    (stats.byPaymentMethod.ESEWA ?? 0) +
    (stats.byPaymentMethod.FONEPAY ?? 0);
  const bestItem = stats.topItems[0];
  const consistencyAverage =
    reportModel.chartTrend.reduce((sum, point) => sum + point.revenue, 0) /
    Math.max(reportModel.chartTrend.length, 1);
  const consistencyRange =
    Math.max(...reportModel.chartTrend.map((point) => point.revenue), 0) -
    Math.min(...reportModel.chartTrend.map((point) => point.revenue), 0);
  const consistencyScore =
    consistencyAverage > 0
      ? Math.max(0, 100 - (consistencyRange / consistencyAverage) * 10)
      : 0;

  setFillColor(doc, COLORS.slate900);
  doc.roundedRect(PAGE_MARGIN, 14, contentWidth, 42, 6, 6, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  setTextColor(doc, COLORS.amber100);
  doc.text("Dreams Cafe", PAGE_MARGIN + 6, 24);

  doc.setFontSize(24);
  setTextColor(doc, COLORS.white);
  doc.text("Reports & Analytics", PAGE_MARGIN + 6, 35);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(
    `Prepared for the ${periodLabel.toLowerCase()} review`,
    PAGE_MARGIN + 6,
    43
  );
  doc.text(`Generated ${formatReportTimestamp(generatedAt)}`, PAGE_MARGIN + 6, 49);

  setFillColor(doc, COLORS.amber100);
  doc.roundedRect(width - 64, 21, 42, 12, 4, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  setTextColor(doc, COLORS.amber700);
  doc.text(periodLabel, width - 43, 28.5, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  setTextColor(doc, COLORS.slate500);
  doc.text(selectedPeriodHint, width - 43, 36.5, { align: "center" });

  const metricWidth = (contentWidth - 9) / 4;
  const metricY = 64;
  drawMetricCard(
    doc,
    PAGE_MARGIN,
    metricY,
    metricWidth,
    "Selected Revenue",
    formatMoney(reportModel.selectedRevenue),
    `${formatCount(reportModel.selectedOrders)} orders in window`,
    COLORS.amber100,
    COLORS.amber700
  );
  drawMetricCard(
    doc,
    PAGE_MARGIN + metricWidth + 3,
    metricY,
    metricWidth,
    "Average Order",
    formatMoney(reportModel.averageOrderValue),
    "Average value per order",
    COLORS.sky100,
    COLORS.sky700
  );
  drawMetricCard(
    doc,
    PAGE_MARGIN + (metricWidth + 3) * 2,
    metricY,
    metricWidth,
    "Collection Rate",
    formatPercent(reportModel.collectionRate),
    `${formatCount(stats.byPaymentStatus.PAID ?? 0)} paid orders`,
    COLORS.emerald100,
    COLORS.emerald700
  );
  drawMetricCard(
    doc,
    PAGE_MARGIN + (metricWidth + 3) * 3,
    metricY,
    metricWidth,
    "Open Pipeline",
    formatCount(reportModel.openOrders),
    `${formatPercent(stats.cancellationRate)} cancellation rate`,
    COLORS.rose100,
    COLORS.rose700
  );

  let y = 96;
  y = addSectionHeading(
    doc,
    "Executive summary",
    "A concise readout for revenue, collections, operations, and product performance.",
    y
  );

  const summaryLeftWidth = 98;
  setFillColor(doc, COLORS.slate100);
  doc.roundedRect(PAGE_MARGIN, y, summaryLeftWidth, 53, 5, 5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  setTextColor(doc, COLORS.slate900);
  doc.text("Window snapshot", PAGE_MARGIN + 4, y + 7);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  setTextColor(doc, COLORS.slate700);
  const snapshotRows = [
    ["Revenue today", formatMoney(stats.revenueToday)],
    ["Revenue this week", formatMoney(stats.revenueThisWeek)],
    ["Revenue this month", formatMoney(stats.revenueThisMonth)],
    ["Orders today", formatCount(stats.ordersToday)],
    ["Orders this week", formatCount(stats.ordersThisWeek)],
    ["Orders this month", formatCount(stats.ordersThisMonth)],
    [
      "Best sales day",
      `${formatLongDate(reportModel.bestSalesDay.date)} - ${formatMoney(
        reportModel.bestSalesDay.revenue
      )}`,
    ],
    [
      "Busiest day",
      `${formatLongDate(reportModel.busiestDay.date)} - ${formatCount(
        reportModel.busiestDay.orders
      )} orders`,
    ],
  ] as const;

  let rowY = y + 14;
  snapshotRows.forEach(([label, value]) => {
    doc.setFont("helvetica", "bold");
    setTextColor(doc, COLORS.slate900);
    doc.text(label, PAGE_MARGIN + 4, rowY);
    doc.setFont("helvetica", "normal");
    setTextColor(doc, COLORS.slate700);
    const lines = doc.splitTextToSize(value, summaryLeftWidth - 30) as string[];
    doc.text(lines, PAGE_MARGIN + 31, rowY);
    rowY += Math.max(6, lines.length * 4 + 1);
  });

  const insightX = PAGE_MARGIN + summaryLeftWidth + 4;
  const insightWidth = contentWidth - summaryLeftWidth - 4;
  setFillColor(doc, COLORS.white);
  setDrawColor(doc, COLORS.slate300);
  doc.roundedRect(insightX, y, insightWidth, 53, 5, 5, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  setTextColor(doc, COLORS.slate900);
  doc.text("Management insights", insightX + 4, y + 7);

  let insightY = y + 14;
  reportModel.insights.forEach((insight) => {
    const toneColor =
      insight.tone === "good"
        ? COLORS.emerald700
        : insight.tone === "watch"
          ? COLORS.rose700
          : COLORS.sky700;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    setTextColor(doc, toneColor);
    doc.text(insight.title, insightX + 4, insightY);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.7);
    setTextColor(doc, COLORS.slate700);
    insightY = addWrappedText(
      doc,
      insight.description,
      insightX + 4,
      insightY + 4.5,
      insightWidth - 8,
      4.2
    );
    insightY += 1.5;
  });

  doc.addPage();
  y = 20;
  y = addSectionHeading(
    doc,
    "Revenue timeline",
    "Revenue bars and order markers across the selected reporting window.",
    y
  );
  y = drawTrendChart(doc, reportModel.chartTrend, y);

  autoTable(doc, {
    startY: y + 2,
    head: [["Date", "Revenue", "Orders"]],
    body: reportModel.chartTrend.map((point) => [
      formatLongDate(point.date),
      formatMoney(point.revenue),
      formatCount(point.orders),
    ]),
    margin: { left: PAGE_MARGIN, right: PAGE_MARGIN },
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 3,
      textColor: [...COLORS.slate700],
      lineColor: [...COLORS.slate300],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [...COLORS.slate900],
      textColor: [...COLORS.white],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [...COLORS.slate100],
    },
    columnStyles: {
      0: { cellWidth: 74 },
      1: { halign: "right", cellWidth: 48 },
      2: { halign: "right", cellWidth: 40 },
    },
  });

  y = getLastAutoTableY(doc, y + 2) + SECTION_GAP;

  autoTable(doc, {
    startY: y,
    head: [["Trend highlights", "Value"]],
    body: [
      [
        "Best sales day",
        `${formatLongDate(reportModel.bestSalesDay.date)} - ${formatMoney(
          reportModel.bestSalesDay.revenue
        )}`,
      ],
      [
        "Busiest day",
        `${formatLongDate(reportModel.busiestDay.date)} - ${formatCount(
          reportModel.busiestDay.orders
        )} orders`,
      ],
      ["Sales consistency", formatPercent(consistencyScore)],
      [
        "Chart grouping",
        reportModel.isBucketed
          ? "Grouped into buckets for readability"
          : "Daily level detail",
      ],
    ],
    margin: { left: PAGE_MARGIN, right: PAGE_MARGIN },
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 3,
      textColor: [...COLORS.slate700],
      lineColor: [...COLORS.slate300],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [...COLORS.amber500],
      textColor: [...COLORS.slate900],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [...COLORS.amber100],
    },
  });

  doc.addPage();
  y = 20;
  y = addSectionHeading(
    doc,
    "Collections and operations",
    "Payment behavior, settlement quality, and operational throughput for the current window.",
    y
  );

  const operationsMetricWidth = (contentWidth - 6) / 3;
  drawMetricCard(
    doc,
    PAGE_MARGIN,
    y,
    operationsMetricWidth,
    "Paid Orders",
    formatCount(stats.byPaymentStatus.PAID ?? 0),
    formatPercent(reportModel.collectionRate),
    COLORS.emerald100,
    COLORS.emerald700
  );
  drawMetricCard(
    doc,
    PAGE_MARGIN + operationsMetricWidth + 3,
    y,
    operationsMetricWidth,
    "Unpaid Exposure",
    formatMoney(unpaidExposure),
    `${formatCount(stats.byPaymentStatus.UNPAID ?? 0)} unpaid orders`,
    COLORS.rose100,
    COLORS.rose700
  );
  drawMetricCard(
    doc,
    PAGE_MARGIN + (operationsMetricWidth + 3) * 2,
    y,
    operationsMetricWidth,
    "Digital Payments",
    formatCount(digitalPayments),
    `${formatPercent(
      getShare(digitalPayments, Math.max(stats.totalOrders, 1))
    )} of all orders`,
    COLORS.sky100,
    COLORS.sky700
  );

  y += 31;

  autoTable(doc, {
    startY: y,
    head: [["Payment method", "Orders", "Share"]],
    body: Object.entries(stats.byPaymentMethod).map(([method, count]) => [
      humanizeLabel(method),
      formatCount(count),
      formatPercent(getShare(count, Math.max(stats.totalOrders, 1))),
    ]),
    margin: { left: PAGE_MARGIN, right: PAGE_MARGIN },
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 3,
      textColor: [...COLORS.slate700],
      lineColor: [...COLORS.slate300],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [...COLORS.sky700],
      textColor: [...COLORS.white],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [...COLORS.sky100],
    },
    columnStyles: {
      1: { halign: "right" },
      2: { halign: "right" },
    },
  });

  y = getLastAutoTableY(doc, y) + SECTION_GAP;

  autoTable(doc, {
    startY: y,
    head: [["Payment status", "Orders", "Share"]],
    body: Object.entries(stats.byPaymentStatus).map(([status, count]) => [
      humanizeLabel(status),
      formatCount(count),
      formatPercent(getShare(count, Math.max(stats.totalOrders, 1))),
    ]),
    margin: { left: PAGE_MARGIN, right: PAGE_MARGIN },
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 3,
      textColor: [...COLORS.slate700],
      lineColor: [...COLORS.slate300],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [...COLORS.emerald700],
      textColor: [...COLORS.white],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [...COLORS.emerald100],
    },
    columnStyles: {
      1: { halign: "right" },
      2: { halign: "right" },
    },
  });

  y = getLastAutoTableY(doc, y) + SECTION_GAP;

  autoTable(doc, {
    startY: y,
    head: [["Order status", "Orders", "Share"]],
    body: Object.entries(stats.byStatus).map(([status, count]) => [
      humanizeLabel(status),
      formatCount(count),
      formatPercent(getShare(count, Math.max(stats.totalOrders, 1))),
    ]),
    margin: { left: PAGE_MARGIN, right: PAGE_MARGIN },
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 3,
      textColor: [...COLORS.slate700],
      lineColor: [...COLORS.slate300],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [...COLORS.amber500],
      textColor: [...COLORS.slate900],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [...COLORS.amber100],
    },
    columnStyles: {
      1: { halign: "right" },
      2: { halign: "right" },
    },
  });

  doc.addPage();
  y = 20;
  y = addSectionHeading(
    doc,
    "Product performance and recommendations",
    "Top-selling products and a written management readout based on the selected report window.",
    y
  );

  autoTable(doc, {
    startY: y,
    head: [["Rank", "Product", "Quantity sold", "Revenue", "Revenue share"]],
    body:
      stats.topItems.length > 0
        ? stats.topItems.map((item, index) => [
            String(index + 1),
            item.name,
            formatCount(item.totalQuantity),
            formatMoney(item.totalRevenue),
            formatPercent(
              getShare(
                Number(item.totalRevenue),
                Math.max(reportModel.selectedRevenue, 1)
              )
            ),
          ])
        : [["-", "No product data available", "-", "-", "-"]],
    margin: { left: PAGE_MARGIN, right: PAGE_MARGIN },
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 3,
      textColor: [...COLORS.slate700],
      lineColor: [...COLORS.slate300],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [...COLORS.slate900],
      textColor: [...COLORS.white],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [...COLORS.slate100],
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 18 },
      2: { halign: "right", cellWidth: 28 },
      3: { halign: "right", cellWidth: 34 },
      4: { halign: "right", cellWidth: 28 },
    },
  });

  y = ensureSpace(doc, getLastAutoTableY(doc, y) + SECTION_GAP, 24);

  if (bestItem) {
    setFillColor(doc, COLORS.amber100);
    doc.roundedRect(PAGE_MARGIN, y, contentWidth, 18, 4, 4, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    setTextColor(doc, COLORS.amber700);
    doc.text("Lead product", PAGE_MARGIN + 4, y + 6.5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    setTextColor(doc, COLORS.slate700);
    doc.text(
      `${bestItem.name} generated ${formatMoney(
        bestItem.totalRevenue
      )} from ${formatCount(bestItem.totalQuantity)} sales.`,
      PAGE_MARGIN + 4,
      y + 12.5
    );
    y += 24;
  }

  y = ensureSpace(doc, y, 18);
  y = addSectionHeading(
    doc,
    "Management commentary",
    "Recommendations and caution areas drawn from the report metrics.",
    y
  );

  reportModel.insights.forEach((insight) => {
    const insightLines = doc.splitTextToSize(
      insight.description,
      contentWidth - 8
    ) as string[];
    const boxHeight = 14 + insightLines.length * 4.2;
    y = ensureSpace(doc, y, boxHeight + 4);

    const fillColor =
      insight.tone === "good"
        ? COLORS.emerald100
        : insight.tone === "watch"
          ? COLORS.rose100
          : COLORS.sky100;
    const titleColor =
      insight.tone === "good"
        ? COLORS.emerald700
        : insight.tone === "watch"
          ? COLORS.rose700
          : COLORS.sky700;

    setFillColor(doc, fillColor);
    doc.roundedRect(PAGE_MARGIN, y, contentWidth, boxHeight, 4, 4, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    setTextColor(doc, titleColor);
    doc.text(insight.title, PAGE_MARGIN + 4, y + 6);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    setTextColor(doc, COLORS.slate700);
    y =
      addWrappedText(
        doc,
        insight.description,
        PAGE_MARGIN + 4,
        y + 11,
        contentWidth - 8,
        4.2
      ) + 5;
  });

  drawFooter(doc, periodLabel, generatedAt);

  const fileDate = generatedAt.toISOString().slice(0, 10);
  doc.save(`dreams-cafe-report-${period}-${fileDate}.pdf`);
};
