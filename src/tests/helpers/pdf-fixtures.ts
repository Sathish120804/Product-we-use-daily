import { PDFDocument, PDFName, StandardFonts, rgb } from "@cantoo/pdf-lib";

export async function makeSamplePdf(options?: {
  pageCount?: number;
  withText?: boolean;
  withForm?: boolean;
  withMetadata?: boolean;
  withXmp?: boolean;
  password?: string;
}): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const count = options?.pageCount ?? 3;

  if (options?.withMetadata) {
    doc.setTitle("Sample Report");
    doc.setAuthor("Sathish A");
    doc.setSubject("Testing");
    doc.setCreator("Vitest Suite");
    doc.setProducer("ProductWeUseDaily");
    doc.setKeywords(["pdf", "test"]);
  }

  if (options?.withXmp) {
    const xmp = `<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/"><pdfaid:part>1</pdfaid:part><pdfaid:conformance>B</pdfaid:conformance></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`;
    const stream = doc.context.stream(xmp);
    const ref = doc.context.register(stream);
    doc.catalog.set(PDFName.of("Metadata"), ref);
  }

  for (let i = 0; i < count; i++) {
    const page = doc.addPage([595, 842]); // A4
    if (options?.withText !== false) {
      page.drawText(`Page ${i + 1} Confidential Secret Code 12345`, {
        x: 50,
        y: 760,
        size: 16,
        font,
        color: rgb(0.1, 0.1, 0.1),
      });
      page.drawText(`Body paragraph on page ${i + 1} for inspection.`, {
        x: 50,
        y: 720,
        size: 12,
        font,
      });
    }
  }

  if (options?.withForm) {
    const form = doc.getForm();
    const textField = form.createTextField("full_name");
    textField.setText("Alice");
    textField.addToPage(doc.getPage(0), { x: 50, y: 650, width: 200, height: 24 });
    const checkBox = form.createCheckBox("agree_terms");
    checkBox.check();
    checkBox.addToPage(doc.getPage(0), { x: 50, y: 610, width: 18, height: 18 });
  }

  if (options?.password) {
    doc.encrypt({
      userPassword: options.password,
      ownerPassword: `${options.password}-owner`,
      algorithm: "AES-256",
    });
  }

  return new Uint8Array(await doc.save());
}
