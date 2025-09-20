import { jsPDF } from "jspdf";
import { Waybill, CompanySettings, Site } from "@/types/asset";

interface PDFGenerationOptions {
  waybill: Waybill;
  companySettings: CompanySettings;
  sites: Site[];
  type: 'waybill' | 'return';
}

export const generateProfessionalPDF = ({ waybill, companySettings, sites, type }: PDFGenerationOptions) => {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  
  // Colors
  const primaryColor = '#2563eb';
  const textColor = '#374151';
  const lightGray = '#f3f4f6';
  
  // Company Logo placeholder (if available)
  if (companySettings.logo) {
    try {
      // Add logo - you would need to load the actual image
      pdf.addImage(companySettings.logo, 'PNG', 20, 15, 30, 30);
    } catch (error) {
      console.warn('Could not load company logo:', error);
    }
  }
  
  // Company Header
  pdf.setFontSize(20);
  pdf.setTextColor(primaryColor);
  pdf.setFont('helvetica', 'bold');
  pdf.text(companySettings.companyName, 60, 25);
  
  pdf.setFontSize(10);
  pdf.setTextColor(textColor);
  pdf.setFont('helvetica', 'normal');
  pdf.text(companySettings.address, 60, 32);
  pdf.text(`Phone: ${companySettings.phone} | Email: ${companySettings.email}`, 60, 38);
  
  // Document Title
  pdf.setFontSize(24);
  pdf.setTextColor(textColor);
  pdf.setFont('helvetica', 'bold');
  const title = type === 'return' ? 'RETURN' : 'WAYBILL';
  const titleWidth = pdf.getTextWidth(title);
  pdf.text(title, (pageWidth - titleWidth) / 2, 60);
  
  // Document Information
  const site = sites.find(s => s.id === waybill.siteId);
  
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  
  let yPos = 80;
  
  // Date
  pdf.text(`Date: ${waybill.issueDate.toLocaleDateString('en-GB')}`, 20, yPos);
  yPos += 8;
  
  // Driver's Name
  pdf.text(`Driver's Name: ${waybill.driverName}`, 20, yPos);
  yPos += 8;
  
  // Vehicle
  if (waybill.vehicle) {
    pdf.text(`Vehicle: ${waybill.vehicle}`, 20, yPos);
    yPos += 8;
  }
  
  // Purpose/Description
  yPos += 5;
  const purposeText = type === 'return' 
    ? `Materials return for ${waybill.service} materials from ${site?.name || 'Unknown Site'} to ${companySettings.companyName} Warehouse`
    : `Materials issued for ${waybill.service} from ${companySettings.companyName} Warehouse to ${site?.name || 'Unknown Site'}`;
  
  pdf.setFont('helvetica', 'normal');
  const splitPurpose = pdf.splitTextToSize(purposeText, pageWidth - 40);
  pdf.text(splitPurpose, 20, yPos);
  yPos += splitPurpose.length * 6 + 10;
  
  // Items List
  waybill.items.forEach((item, index) => {
    const itemText = `${index + 1}. ${item.assetName} (${item.quantity})`;
    pdf.text(itemText, 20, yPos);
    yPos += 8;
  });
  
  // Signature area
  yPos = pageHeight - 80;
  
  // Signature box
  pdf.setDrawColor(200, 200, 200);
  pdf.circle(50, yPos - 10, 25); // Circular signature area
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Signed', 45, yPos + 20);
  
  // Footer
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text(`${companySettings.companyName}.`, 20, pageHeight - 20);
  
  // Save the PDF
  const fileName = type === 'return' 
    ? `Return_waybill_for_${site?.name?.replace(/\s+/g, '_') || 'Unknown_Site'}.pdf`
    : `Waybill_for_${site?.name?.replace(/\s+/g, '_') || 'Unknown_Site'}.pdf`;
  
  pdf.save(fileName);
};