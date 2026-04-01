package lk.ijse.smart_contract_based_rental_management.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PaymentDTO {
    private Long id;
    private String receiptNo;
    private Long tenantId;
    private Long propertyId;
    private Double rentAmount;
    private Double penalty;
    private Double totalPaid;
    private LocalDate date;
    private String status;
    private String paymentMethod;
    private String reference;
    private TenantDTO tenant;
    private PropertyDTO property;
}
