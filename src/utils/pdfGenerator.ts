import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Warga, Category, Transaction } from '../types';

const formatCurrency = (amount: number | string): string => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `Rp ${num.toLocaleString('id-ID')}`;
};

const formatDate = (date: Date): string => {
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export const pdfGenerator = {
  /**
   * Generate Surat Pengantar PDF
   */
  async generateSuratPengantar(warga: Warga): Promise<void> {
    const today = formatDate(new Date());

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; }
          h1 { text-align: center; margin-bottom: 10px; }
          .divider { border-bottom: 2px solid #000; margin: 20px 0; }
          table { margin: 20px 0; }
          td { padding: 5px 10px 5px 0; vertical-align: top; }
          .label { width: 150px; }
          .signature { text-align: right; margin-top: 50px; }
          .signature-box { display: inline-block; text-align: center; }
        </style>
      </head>
      <body>
        <h1>SURAT PENGANTAR</h1>
        <p style="text-align: center;">Nomor: SP-${Date.now()}</p>
        <div class="divider"></div>
        
        <p>Yang bertanda tangan di bawah ini, Ketua RT menerangkan bahwa:</p>
        
        <table>
          <tr>
            <td class="label">Nama Lengkap</td>
            <td>: ${warga.nama_lengkap}</td>
          </tr>
          <tr>
            <td class="label">NIK</td>
            <td>: ${warga.nik}</td>
          </tr>
          <tr>
            <td class="label">No. KK</td>
            <td>: ${warga.no_kk}</td>
          </tr>
          <tr>
            <td class="label">Tempat/Tgl Lahir</td>
            <td>: ${warga.tempat_lahir}, ${warga.tanggal_lahir}</td>
          </tr>
          <tr>
            <td class="label">Alamat</td>
            <td>: ${warga.alamat}</td>
          </tr>
        </table>
        
        <p>Adalah benar warga kami yang berdomisili di wilayah RT kami.</p>
        <p>Surat pengantar ini dibuat untuk keperluan pengurusan administrasi.</p>
        <p>Demikian surat pengantar ini dibuat untuk dapat dipergunakan sebagaimana mestinya.</p>
        
        <div class="signature">
          <div class="signature-box">
            <p>Jakarta, ${today}</p>
            <p>Ketua RT</p>
            <br/><br/><br/>
            <p>____________________</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Surat Pengantar - ${warga.nama_lengkap}`,
    });
  },

  /**
   * Generate Laporan Keuangan PDF per Category
   */
  async generateLaporanKeuangan(
    category: Category,
    transactions: Transaction[]
  ): Promise<void> {
    const today = formatDate(new Date());
    const month = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

    const totalIn = transactions
      .filter((t) => t.tipe === 'in')
      .reduce((sum, t) => sum + (typeof t.nominal === 'string' ? parseFloat(t.nominal) : t.nominal), 0);
    const totalOut = transactions
      .filter((t) => t.tipe === 'out')
      .reduce((sum, t) => sum + (typeof t.nominal === 'string' ? parseFloat(t.nominal) : t.nominal), 0);
    const balance = totalIn - totalOut;

    const tableRows = transactions
      .map(
        (t, i) => `
        <tr style="background: ${i % 2 === 0 ? '#fff' : '#f9f9f9'}">
          <td style="text-align: center">${i + 1}</td>
          <td>${t.tanggal}</td>
          <td style="color: ${t.tipe === 'in' ? '#10B981' : '#EF4444'}">${
          t.tipe === 'in' ? 'Masuk' : 'Keluar'
        }</td>
          <td>${t.nama_pelaku}</td>
          <td style="text-align: right; color: ${t.tipe === 'in' ? '#10B981' : '#EF4444'}">
            ${t.tipe === 'in' ? '+' : '-'} ${formatCurrency(t.nominal)}
          </td>
        </tr>
      `
      )
      .join('');

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; padding: 30px; }
          h1 { text-align: center; color: #1F2937; }
          h2 { text-align: center; color: #6B7280; font-weight: normal; }
          .divider { border-bottom: 2px solid #6366F1; margin: 20px 0; }
          .summary { display: flex; justify-content: space-around; margin: 30px 0; }
          .summary-item { text-align: center; padding: 20px; background: #F3F4F6; border-radius: 10px; }
          .summary-label { font-size: 12px; color: #6B7280; }
          .summary-value { font-size: 18px; font-weight: bold; margin-top: 5px; }
          .income { color: #10B981; }
          .expense { color: #EF4444; }
          .balance { color: #6366F1; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { background: #6366F1; color: white; padding: 12px; text-align: left; }
          td { padding: 10px; border-bottom: 1px solid #E5E7EB; }
          .footer { margin-top: 30px; font-size: 12px; color: #9CA3AF; text-align: center; }
        </style>
      </head>
      <body>
        <h1>LAPORAN KEUANGAN RT</h1>
        <h2>Kategori: ${category.nama_kategori}</h2>
        <p style="text-align: center; color: #9CA3AF;">Periode: ${month}</p>
        <div class="divider"></div>
        
        <table style="width: 100%; margin: 20px 0;">
          <tr>
            <td style="text-align: center; padding: 15px; background: #ECFDF5; border-radius: 10px;">
              <div style="font-size: 12px; color: #6B7280;">Total Masuk</div>
              <div style="font-size: 18px; font-weight: bold; color: #10B981; margin-top: 5px;">
                ${formatCurrency(totalIn)}
              </div>
            </td>
            <td style="width: 20px;"></td>
            <td style="text-align: center; padding: 15px; background: #FEF2F2; border-radius: 10px;">
              <div style="font-size: 12px; color: #6B7280;">Total Keluar</div>
              <div style="font-size: 18px; font-weight: bold; color: #EF4444; margin-top: 5px;">
                ${formatCurrency(totalOut)}
              </div>
            </td>
            <td style="width: 20px;"></td>
            <td style="text-align: center; padding: 15px; background: #EEF2FF; border-radius: 10px;">
              <div style="font-size: 12px; color: #6B7280;">Saldo</div>
              <div style="font-size: 18px; font-weight: bold; color: #6366F1; margin-top: 5px;">
                ${formatCurrency(balance)}
              </div>
            </td>
          </tr>
        </table>
        
        ${
          transactions.length > 0
            ? `
          <table>
            <thead>
              <tr>
                <th style="width: 40px; text-align: center;">No</th>
                <th style="width: 100px;">Tanggal</th>
                <th style="width: 70px;">Tipe</th>
                <th>Nama</th>
                <th style="width: 120px; text-align: right;">Nominal</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
        `
            : `
          <p style="text-align: center; color: #9CA3AF; padding: 40px;">
            Tidak ada transaksi untuk kategori ini
          </p>
        `
        }
        
        <div class="footer">
          Dicetak pada: ${today} ${new Date().toLocaleTimeString('id-ID')}
        </div>
      </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Laporan - ${category.nama_kategori}`,
    });
  },
};

export default pdfGenerator;
