package com.smartpizza.service;

import com.smartpizza.entity.Order;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;

@Service
@Slf4j
public class InvoiceService {

    public String generateInvoice(Order order) {
        // In a real application, you would save the PDF to S3 or a local directory
        // and return the URL. Here we just return a placeholder URL.
        return "/api/payments/invoice/" + order.getId();
    }

    public byte[] generateInvoicePdfBytes(Order order) {
        try (PDDocument document = new PDDocument()) {
            PDPage page = new PDPage();
            document.addPage(page);

            try (PDPageContentStream contentStream = new PDPageContentStream(document, page)) {
                contentStream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD), 20);
                contentStream.beginText();
                contentStream.newLineAtOffset(50, 700);
                contentStream.showText("SmartPizza AI - Tax Invoice");
                contentStream.endText();

                contentStream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                contentStream.beginText();
                contentStream.newLineAtOffset(50, 650);
                contentStream.showText("Order ID: #" + order.getId());
                contentStream.newLineAtOffset(0, -20);
                contentStream.showText("Date: " + order.getCreatedAt().toString());
                contentStream.newLineAtOffset(0, -20);
                contentStream.showText("Customer: " + order.getUser().getName());
                contentStream.newLineAtOffset(0, -20);
                contentStream.showText("Address: " + order.getDeliveryAddress());
                contentStream.endText();

                int y = 550;
                contentStream.beginText();
                contentStream.newLineAtOffset(50, y);
                contentStream.showText("Items:");
                contentStream.endText();
                y -= 20;

                for (var item : order.getItems()) {
                    contentStream.beginText();
                    contentStream.newLineAtOffset(70, y);
                    contentStream.showText(item.getMenuItem().getName() + " x" + item.getQuantity() + " = Rs. " + item.getTotalPrice());
                    contentStream.endText();
                    y -= 20;
                }

                y -= 20;
                contentStream.beginText();
                contentStream.newLineAtOffset(50, y);
                contentStream.showText("Subtotal: Rs. " + order.getSubtotal());
                contentStream.newLineAtOffset(0, -20);
                contentStream.showText("Discount: - Rs. " + order.getDiscount());
                contentStream.newLineAtOffset(0, -20);
                contentStream.showText("GST (18%): Rs. " + order.getTax());
                contentStream.newLineAtOffset(0, -20);
                contentStream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD), 14);
                contentStream.showText("Total: Rs. " + order.getTotal());
                contentStream.endText();
            }

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            document.save(baos);
            return baos.toByteArray();
        } catch (IOException e) {
            log.error("Failed to generate PDF", e);
            return new byte[0];
        }
    }
}
