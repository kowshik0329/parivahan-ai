import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

const pdfDir = path.join(__dirname, '../../uploads/pdf');

// Ensure PDF folder exists
if (!fs.existsSync(pdfDir)) {
  fs.mkdirSync(pdfDir, { recursive: true });
}

export const generateLLCertificate = async (
  licenseNo: string,
  name: string,
  dob: string,
  issueDate: string,
  expiryDate: string,
  vehicleClasses: string[]
): Promise<string> => {
  return new Promise((resolve, reject) => {
    try {
      const fileName = `LL-${licenseNo.replace(/\//g, '_')}.pdf`;
      const filePath = path.join(pdfDir, fileName);
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const writeStream = fs.createWriteStream(filePath);

      doc.pipe(writeStream);

      // Border Design
      doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).stroke('#FF9933');
      doc.rect(23, 23, doc.page.width - 46, doc.page.height - 46).stroke('#128807');

      // Title Banner
      doc.fontSize(20).fillColor('#000080').text('e-Seva Parivahan Portal', { align: 'center' });
      doc.fontSize(10).fillColor('#666666').text('Educational Project - Not affiliated with Govt of India', { align: 'center' });
      doc.moveDown(2);

      // Certificate Heading
      doc.fontSize(16).fillColor('#FF9933').text("LEARNER'S LICENSE CERTIFICATE", { align: 'center', underline: true });
      doc.moveDown(2);

      // Details Table
      doc.fontSize(12).fillColor('#333333');
      
      const leftColX = 60;
      const rightColX = 260;
      let currentY = doc.y;

      doc.text('License Number:', leftColX, currentY);
      doc.font('Helvetica-Bold').text(licenseNo, rightColX, currentY);
      doc.font('Helvetica');
      currentY += 25;

      doc.text('Full Name of Holder:', leftColX, currentY);
      doc.text(name, rightColX, currentY);
      currentY += 25;

      doc.text('Date of Birth:', leftColX, currentY);
      doc.text(dob, rightColX, currentY);
      currentY += 25;

      doc.text('Date of Issue:', leftColX, currentY);
      doc.text(issueDate, rightColX, currentY);
      currentY += 25;

      doc.text('Date of Expiry:', leftColX, currentY);
      doc.text(expiryDate, rightColX, currentY);
      currentY += 25;

      doc.text('Vehicle Classes Allowed:', leftColX, currentY);
      doc.text(vehicleClasses.join(', '), rightColX, currentY);
      
      doc.moveDown(4);

      // Mock QR code text area
      doc.fontSize(9).fillColor('#666666');
      doc.rect(420, 100, 100, 100).stroke('#000080');
      doc.text('MOCK QR CODE\nSCAN TO VERIFY\n\nToken:\n' + licenseNo, 425, 120, { width: 90, align: 'center' });

      // Disclaimer footer
      doc.fontSize(8).fillColor('#ff3333').text(
        'Disclaimer: This is a simulated certificate generated as a hackathon project submission. Do not use for official purposes.',
        60,
        720,
        { align: 'center', width: doc.page.width - 120 }
      );

      doc.end();

      writeStream.on('finish', () => {
        const relativePath = `uploads/pdf/${fileName}`;
        resolve(`http://localhost:${process.env.PORT || 5000}/${relativePath}`);
      });
      writeStream.on('error', (err) => reject(err));
    } catch (error) {
      reject(error);
    }
  });
};

export const generateDLCertificate = async (
  licenseNo: string,
  name: string,
  dob: string,
  issueDate: string,
  expiryDate: string,
  vehicleClasses: string[],
  photoPath?: string,
  signaturePath?: string,
  blockHash?: string
): Promise<string> => {
  return new Promise((resolve, reject) => {
    try {
      const fileName = `DL-${licenseNo.replace(/\//g, '_')}.pdf`;
      const filePath = path.join(pdfDir, fileName);
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const writeStream = fs.createWriteStream(filePath);

      doc.pipe(writeStream);

      // Outer Border
      doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(2).stroke('#000080');
      doc.rect(24, 24, doc.page.width - 48, doc.page.height - 48).lineWidth(1).stroke('#FF9933');

      // Top Banner
      doc.fontSize(22).fillColor('#000080').font('Helvetica-Bold').text('e-Seva Parivahan Portal', { align: 'center' });
      doc.font('Helvetica');
      doc.fontSize(10).fillColor('#666666').text('Educational Project - Hackathon 2026 Submission', { align: 'center' });
      doc.moveDown(1.5);

      // Main Title
      doc.fontSize(18).fillColor('#128807').text('DRIVING LICENSE', { align: 'center', underline: true });
      doc.moveDown(2);

      // Citizen Data Fields
      doc.fontSize(11).fillColor('#222222');
      let currentY = doc.y;
      const labelX = 60;
      const valX = 220;

      doc.text('License Number:', labelX, currentY);
      doc.font('Helvetica-Bold').text(licenseNo, valX, currentY);
      doc.font('Helvetica');
      currentY += 22;

      doc.text('Holder Name:', labelX, currentY);
      doc.text(name, valX, currentY);
      currentY += 22;

      doc.text('Date of Birth:', labelX, currentY);
      doc.text(dob, valX, currentY);
      currentY += 22;

      doc.text('Date of Issue:', labelX, currentY);
      doc.text(issueDate, valX, currentY);
      currentY += 22;

      doc.text('Date of Expiry:', labelX, currentY);
      doc.text(expiryDate, valX, currentY);
      currentY += 22;

      doc.text('Authorized Vehicles:', labelX, currentY);
      doc.text(vehicleClasses.join(', '), valX, currentY);
      currentY += 22;

      if (blockHash) {
        doc.fontSize(8).fillColor('#666666').text('Tamper-proof Ledger Hash:', labelX, currentY);
        doc.fontSize(7).text(blockHash, valX, currentY, { width: 300 });
      }

      // Add Photo if available
      try {
        if (photoPath && fs.existsSync(photoPath)) {
          doc.image(photoPath, 420, 100, { width: 90, height: 100 });
          doc.rect(420, 100, 90, 100).stroke('#333333');
        } else {
          doc.rect(420, 100, 90, 100).stroke('#cccccc');
          doc.fontSize(8).text('Photo Placeholder', 430, 140);
        }
      } catch (e) {
        console.error('Error drawing photo in PDF:', e);
      }

      // Add Signature if available
      try {
        if (signaturePath && fs.existsSync(signaturePath)) {
          doc.image(signaturePath, 420, 220, { width: 90, height: 40 });
          doc.rect(420, 220, 90, 40).stroke('#aaaaaa');
          doc.fontSize(8).text('Holder Signature', 432, 265);
        }
      } catch (e) {
        console.error('Error drawing signature in PDF:', e);
      }

      // QR Code box
      doc.rect(420, 310, 90, 90).stroke('#000080');
      doc.fontSize(8).fillColor('#666666').text('VERIFY QR\n\n' + licenseNo, 425, 340, { align: 'center', width: 80 });

      // Disclaimer
      doc.fontSize(8).fillColor('#ee2222').text(
        'Disclaimer: This license is cryptographically signed and stored in a mock blockchain ledger for demonstration purposes. Not an official document.',
        60,
        715,
        { align: 'center', width: doc.page.width - 120 }
      );

      doc.end();

      writeStream.on('finish', () => {
        const relativePath = `uploads/pdf/${fileName}`;
        resolve(`http://localhost:${process.env.PORT || 5000}/${relativePath}`);
      });
      writeStream.on('error', (err) => reject(err));
    } catch (error) {
      reject(error);
    }
  });
};

export const generatePaymentReceipt = async (
  txnId: string,
  amount: number,
  purpose: string,
  name: string,
  date: string
): Promise<string> => {
  return new Promise((resolve, reject) => {
    try {
      const fileName = `Receipt-${txnId}.pdf`;
      const filePath = path.join(pdfDir, fileName);
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const writeStream = fs.createWriteStream(filePath);

      doc.pipe(writeStream);

      // Border
      doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).stroke('#000080');

      doc.fontSize(20).fillColor('#000080').text('e-Seva Parivahan Receipt', { align: 'center' });
      doc.fontSize(9).fillColor('#666666').text('Educational Payment Simulation', { align: 'center' });
      doc.moveDown(2);

      doc.fontSize(14).text('PAYMENT RECEIPT (TEST MODE)', { align: 'center', underline: true });
      doc.moveDown(2);

      doc.fontSize(12).fillColor('#333333');
      let currentY = doc.y;
      
      doc.text('Transaction ID:', 80, currentY);
      doc.font('Helvetica-Bold').text(txnId, 240, currentY);
      doc.font('Helvetica');
      currentY += 25;

      doc.text('Applicant Name:', 80, currentY);
      doc.text(name, 240, currentY);
      currentY += 25;

      doc.text('Fee Purpose:', 80, currentY);
      doc.text(purpose, 240, currentY);
      currentY += 25;

      doc.text('Amount Paid:', 80, currentY);
      doc.font('Helvetica-Bold').text(`INR ${amount}.00`, 240, currentY);
      doc.font('Helvetica');
      currentY += 25;

      doc.text('Payment Date:', 80, currentY);
      doc.text(date, 240, currentY);
      currentY += 25;

      doc.text('Gateway Status:', 80, currentY);
      doc.fillColor('#128807').text('SUCCESS (MOCK MODE)', 240, currentY);
      doc.fillColor('#333333');

      doc.moveDown(3);
      doc.fontSize(8).fillColor('#999999').text(
        'Note: This is an automatically generated receipt confirming a mock fee payment. No real currency was exchanged.',
        80,
        doc.y,
        { width: doc.page.width - 160, align: 'center' }
      );

      doc.end();

      writeStream.on('finish', () => {
        const relativePath = `uploads/pdf/${fileName}`;
        resolve(`http://localhost:${process.env.PORT || 5000}/${relativePath}`);
      });
      writeStream.on('error', (err) => reject(err));
    } catch (error) {
      reject(error);
    }
  });
};
