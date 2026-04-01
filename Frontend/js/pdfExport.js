/**
 * Universal PDF Exporter for SmartRent
 * Uses jsPDF and jsPDF-AutoTable
 */

// Initialize global autoTable from jsPDF window object if using umd CDN
const getPdfDoc = () => {
    const { jsPDF } = window.jspdf;
    return new jsPDF();
};

/**
 * Standard list table export (for Tenants, Properties, Contracts, Payments)
 * @param {string} title - Report title
 * @param {Array<string>} headers - Column names
 * @param {Array<Array<string>>} dataRows - Data matrix
 */
function exportTableToPDF(title, headers, dataRows) {
    if (!window.jspdf) {
        alert("PDF generator disconnected. Please check internet connection.");
        return;
    }

    const doc = getPdfDoc();

    // SmartRent Branding Head
    doc.setFontSize(20);
    doc.setTextColor(59, 130, 246); // Primary blue
    doc.text("SmartRent", 14, 22);

    // Title
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59); // Slate 800
    doc.text(title, 14, 32);

    // Date
    doc.setFontSize(10);
    doc.setTextColor(148, 163, 184); // Slate 400
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 40);

    // Table
    doc.autoTable({
        startY: 45,
        head: [headers],
        body: dataRows,
        theme: 'grid',
        headStyles: { fillColor: [59, 130, 246] },
        styles: { fontSize: 9, cellPadding: 4 }
    });

    // Save
    doc.save(`${title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
}

/**
 * Custom Report Generator (for Reports Suite)
 * @param {string} title 
 * @param {string} description 
 * @param {Array<string>} headers 
 * @param {Array<Array<string>>} dataRows 
 */
function exportCustomReport(title, description, headers, dataRows) {
    if (!window.jspdf) {
        alert("PDF generator disconnected.");
        return;
    }

    const doc = getPdfDoc();
    doc.setFontSize(22);
    doc.setTextColor(30, 64, 175);
    doc.text("SmartRent System Report", 14, 22);

    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42);
    doc.text(title, 14, 34);

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    var splitDesc = doc.splitTextToSize(description, 180);
    doc.text(splitDesc, 14, 42);

    doc.autoTable({
        startY: 45 + (splitDesc.length * 5),
        head: [headers],
        body: dataRows,
        theme: 'striped',
        headStyles: { fillColor: [30, 64, 175] },
        styles: { fontSize: 9, cellPadding: 5 }
    });

    doc.save(`SR_${title.replace(/\s+/g, '_')}.pdf`);
}

/**
 * Individual Invoice / Receipt Generator
 */
function exportInvoice(invoiceId, tenantName, date, items, totalAmount, isRefund = false) {
    if (!window.jspdf) return;
    
    const doc = getPdfDoc();
    
    doc.setFontSize(20);
    doc.text("SmartRent", 14, 22);
    
    doc.setFontSize(12);
    doc.setTextColor(100, 116, 139);
    doc.text(`Invoice #: ${invoiceId}`, 14, 32);
    doc.text(`Date: ${date}`, 14, 38);
    
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.text(`To: ${tenantName}`, 130, 32);

    doc.autoTable({
        startY: 50,
        head: [['Description', 'Amount (LKR)']],
        body: items,
        theme: 'plain',
        styles: { fontSize: 11, borderBottomWidth: 0.1, lineColor: [226, 232, 240] },
        headStyles: { fillColor: [248, 250, 252], textColor: [15, 23, 42], lineWidth: 0.1 }
    });

    const finalY = doc.lastAutoTable.finalY || 60;
    
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text(isRefund ? 'Net Refund:' : 'Total Paid:', 130, finalY + 15);
    doc.text(totalAmount.toLocaleString(), 170, finalY + 15);

    doc.save(`Invoice_${invoiceId}_${tenantName.replace(/\s+/g, '')}.pdf`);
}
